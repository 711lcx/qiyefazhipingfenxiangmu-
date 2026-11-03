const primaryIndicators = [
  ['污染防治', 0.1, '污染防治管理', ['污染防治责任制度', '污染物排放达标情况']],
  ['生态保护', 0.1, '生态保护管理', ['生态保护制度落实', '资源节约利用情况']],
  ['绿色低碳', 0.2, '绿色低碳发展', ['节能降耗措施落实', '绿色低碳项目成效']],
  ['劳资权益', 0.1, '员工权益保障', ['劳动合同与薪酬保障', '职业健康与安全保障']],
  ['供应链管理', 0.1, '供应链责任管理', ['供应商合规管理', '产品与服务质量保障']],
  ['慈善责任', 0.1, '社会公益责任', ['公益慈善参与情况', '社区共建参与情况']],
  ['治理结构', 0.1, '企业治理机制', ['社会责任治理机制', '管理层责任落实情况']],
  ['信息披露', 0.1, '社会责任披露', ['社会责任信息披露', '披露内容完整性与真实性']],
  ['风险管理', 0.1, '合规风险管理', ['合规风险识别机制', '风险处置与内部监督']]
]

const industryAdjustments = {
  finance: {
    name: '金融业',
    labels: { '绿色低碳': ['绿色金融产品发展', '投融资环境风险管理'], '风险管理': ['金融合规风险识别', '金融消费者权益保护'] }
  },
  energy: {
    name: '能源化工业',
    labels: { '污染防治': ['污染防治责任制度', '污染物排放达标情况'], '绿色低碳': ['清洁能源利用情况', '碳排放管控情况'], '生态保护': ['生态修复责任落实', '资源节约利用情况'] }
  },
  logistics: {
    name: '物流业',
    labels: { '绿色低碳': ['绿色运输措施落实', '包装循环利用情况'], '供应链管理': ['承运商合规管理', '运输服务质量保障'] }
  }
}

export function getIndustryIndicators(industry) {
  const adjustment = industryAdjustments[industry]
  if (!adjustment) return []

  return primaryIndicators.map(([name, weight, secondaryName, defaultItems], index) => {
    const items = adjustment.labels[name] || defaultItems
    return {
      id: `primary-${index + 1}`,
      name,
      weight,
      children: [{
        id: `secondary-${index + 1}`,
        name: secondaryName,
        weight: 1,
        children: items.map((item, itemIndex) => ({
          id: `${industry}-${index + 1}-${itemIndex + 1}`,
          name: item,
          weight: 1 / items.length
        }))
      }]
    }
  })
}

export const industries = Object.entries(industryAdjustments).map(([value, item]) => ({ value, label: item.name }))
