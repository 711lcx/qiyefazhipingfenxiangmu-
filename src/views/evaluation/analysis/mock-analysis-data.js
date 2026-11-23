import indicatorData from '../assessment/indicator-data.json'

function hashText(value) {
  return Array.from(String(value)).reduce((hash, char) => ((hash * 31) + char.charCodeAt(0)) >>> 0, 7)
}

function mockScore(seed, weight, offset) {
  return 62 + ((seed + Math.round(weight * 100000) + offset * 97) % 37)
}

export function buildMockAnalysisData(params = {}) {
  const industry = indicatorData[params.industry] ? params.industry : 'manufacturing'
  const industryConfig = indicatorData[industry]
  const companyName = params.companyName || '示例科技有限公司'
  const evaluationDate = params.evaluationDate || '2026-10-15'
  const seed = hashText(`${companyName}-${industry}-${evaluationDate}`)

  const primaryScores = industryConfig.primaries.map((primary, primaryIndex) => {
    const secondaryScores = primary.secondaries.map((secondary, secondaryIndex) => {
      const indicatorScores = secondary.items.map((item, itemIndex) => ({
        name: item.name,
        score: mockScore(seed, item.weight, primaryIndex * 100 + secondaryIndex * 10 + itemIndex)
      }))
      const score = indicatorScores.reduce((total, item, itemIndex) => {
        return total + item.score * (secondary.items[itemIndex].weight / secondary.weight)
      }, 0)
      return { name: secondary.name, score, indicatorScores }
    })
    const score = secondaryScores.reduce((total, secondary, secondaryIndex) => {
      return total + secondary.score * (primary.secondaries[secondaryIndex].weight / primary.weight)
    }, 0)
    return { name: primary.name, score, secondaryScores }
  })

  const totalScore = primaryScores.reduce((total, primary, primaryIndex) => {
    return total + primary.score * industryConfig.primaries[primaryIndex].weight
  }, 0)
  const grade = totalScore >= 90 ? '优秀' : totalScore >= 80 ? '达标' : totalScore >= 60 ? '基本达标' : '不达标'
  const conclusion = {
    '优秀': '企业社会责任法治评价表现优秀，建议持续保持并总结经验。',
    '达标': '企业社会责任法治评价达到要求，建议针对较低维度持续改进。',
    '基本达标': '企业社会责任法治评价基本达标，建议制定专项提升计划。',
    '不达标': '企业社会责任法治评价未达标，建议尽快开展问题整改。'
  }[grade]

  return {
    companyName,
    industry,
    industryName: industryConfig.name,
    evaluationDate,
    totalScore,
    grade,
    conclusion,
    primaryScores
  }
}
