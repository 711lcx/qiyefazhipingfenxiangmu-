import request from '@/utils/request'

// 响应 data：{ nodes: [...] }
// nodes 层级为一级 -> 二级 -> 三级，包含 id、name、weight、children
export function getIndicatorTree(industryCode, ruleVersion) {
  return request({
    url: '/evaluation/indicator/tree',
    method: 'get',
    params: { industryCode, ruleVersion }
  })
}
