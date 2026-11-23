import request from '@/utils/request'

export function getEvaluationAnalysis(query) {
  return request({
    url: '/evaluation/analysis/detail',
    method: 'get',
    params: query
  })
}
