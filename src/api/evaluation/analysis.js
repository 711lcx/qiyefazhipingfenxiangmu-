import request from '@/utils/request'

// 查询参数：companyName、industry、evaluationDate(可选)
// 响应 data 包含 totalScore、grade、conclusion、primaryScores
export function getEvaluationAnalysis(query) {
  return request({
    url: '/evaluation/analysis/detail',
    method: 'get',
    params: query
  })
}
