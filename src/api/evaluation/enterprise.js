import request from '@/utils/request'

// 列表响应：rows: [{ enterpriseId, enterpriseName, socialCreditCode }]
export function listEnterprise(query) {
  return request({
    url: '/evaluation/enterprise/list',
    method: 'get',
    params: query
  })
}

export function getEnterprise(enterpriseId) {
  return request({
    url: '/evaluation/enterprise/' + enterpriseId,
    method: 'get'
  })
}

// 新增企业请求：{ enterpriseName, socialCreditCode }
export function addEnterprise(data) {
  return request({
    url: '/evaluation/enterprise',
    method: 'post',
    data
  })
}

export function updateEnterprise(data) {
  return request({
    url: '/evaluation/enterprise',
    method: 'put',
    data
  })
}
