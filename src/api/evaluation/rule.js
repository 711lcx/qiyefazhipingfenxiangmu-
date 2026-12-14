import request from '@/utils/request'

// 响应 data：{ ruleVersion, gradeRules }
export function getCurrentRule(industryCode) {
  return request({
    url: '/evaluation/rule/current',
    method: 'get',
    params: { industryCode }
  })
}
