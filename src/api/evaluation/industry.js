import request from '@/utils/request'

// 行业列表：前端会映射为 { value, label }
export function listIndustry() {
  return request({
    url: '/evaluation/industry/list',
    method: 'get'
  })
}
