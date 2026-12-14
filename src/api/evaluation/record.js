import request from '@/utils/request'

/**
 * 评分记录
 * 列表参数：pageNum、pageSize、companyName、industry、enterpriseId、grade、日期范围、排序
 * 新增请求示例：
 * {
 *   companyId, ruleVersion, clientRequestId, grade, remark,
 *   indicatorScores: [{ indicatorId, score }]
 * }
 */

// 查询评分记录列表
export function listEvaluationRecord(query) {
  return request({
    url: '/evaluation/record/list',
    method: 'get',
    params: query
  })
}

// 查询评分记录详情
export function getEvaluationRecord(recordId) {
  return request({
    url: '/evaluation/record/' + recordId,
    method: 'get'
  })
}

// 新增评分记录
export function addEvaluationRecord(data) {
  return request({
    url: '/evaluation/record',
    method: 'post',
    data
  })
}

// 修改评分记录
export function updateEvaluationRecord(data) {
  return request({
    url: '/evaluation/record',
    method: 'put',
    data
  })
}

// 删除评分记录
export function delEvaluationRecord(recordId) {
  return request({
    url: '/evaluation/record/' + recordId,
    method: 'delete'
  })
}
