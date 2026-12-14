import request from '@/utils/request'

// 首页统计接口，路径和字段待后端确认
// 预期 data: { enterpriseCount, completedCount, pendingCount, averageScore, recentRecords }
export function getDashboardStatistics() {
  return request({
    url: '/evaluation/home/statistics',
    method: 'get'
  })
}
