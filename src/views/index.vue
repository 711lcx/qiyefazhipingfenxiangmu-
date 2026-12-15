<template>
  <div class="app-container home-dashboard">
    <section class="intro-band">
      <div class="intro-copy">
        <span class="eyebrow">企业社会责任 · 法治评价</span>
        <h1>“双碳”目标下企业社会责任的法治评价系统</h1>
        <p>统一管理行业指标、逐级加权评分和评价记录，覆盖制造业、建筑业、物流业、科技服务业、能源化工业与金融业。</p>
      </div>
      <div class="intro-actions">
        <el-button type="primary" icon="Plus" v-if="canAssess" @click="goAssessment">开展评价</el-button>
        <el-button icon="Document" @click="goRecord">查看评分记录</el-button>
      </div>
    </section>

    <el-row :gutter="16" class="metric-row">
      <el-col v-for="metric in metrics" :key="metric.label" :xs="24" :sm="12" :lg="6">
        <el-card shadow="never" class="metric-card">
          <div class="metric-icon" :class="metric.tone">
            <el-icon :size="20"><component :is="metric.icon" /></el-icon>
          </div>
          <div class="metric-copy">
            <span>{{ metric.label }}</span>
            <strong>{{ metric.value }}</strong>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <el-col :xs="24" :lg="16">
        <el-card shadow="never" class="content-card">
          <template #header>
            <div class="card-header">
              <div>
                <h2>最近评价记录</h2>
                <p>查看企业最新评价进度与综合得分</p>
              </div>
              <el-button link type="primary" @click="goRecord">全部记录</el-button>
            </div>
          </template>
          <el-table v-loading="loading" :data="recentRecords" :show-header="true">
            <el-table-column prop="enterpriseName" label="企业名称" min-width="150" />
            <el-table-column prop="industryName" label="行业" width="130" />
            <el-table-column label="综合得分" width="100" align="center">
              <template #default="scope">
                <span class="score-value">{{ scope.row.totalScore ?? '—' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="gradeName" label="等级" width="110" align="center">
              <template #default="scope">
                <span>{{ scope.row.gradeName || '—' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="evaluationDate" label="评价日期" width="170" align="center">
              <template #default="scope">
                <span>{{ scope.row.evaluationDate || '—' }}</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="8">
        <el-card shadow="never" class="content-card shortcut-card">
          <template #header>
            <div class="card-header">
              <div>
                <h2>常用入口</h2>
                <p>快速进入核心工作</p>
              </div>
            </div>
          </template>
          <button class="shortcut-item" type="button" v-if="canAssess" @click="goAssessment">
            <span class="shortcut-mark purple"><el-icon><Edit /></el-icon></span>
            <span><strong>开展企业评价</strong><small>选择行业并录入指标得分</small></span>
            <el-icon class="shortcut-arrow"><ArrowRight /></el-icon>
          </button>
          <button class="shortcut-item" type="button" @click="goRecord">
            <span class="shortcut-mark green"><el-icon><List /></el-icon></span>
            <span><strong>评分记录</strong><small>查询、修改和导出评价结果</small></span>
            <el-icon class="shortcut-arrow"><ArrowRight /></el-icon>
          </button>
          <button v-if="isAdmin" class="shortcut-item" type="button" @click="goUsers">
            <span class="shortcut-mark orange"><el-icon><User /></el-icon></span>
            <span><strong>用户与权限</strong><small>维护企业用户、专家和管理员</small></span>
            <el-icon class="shortcut-arrow"><ArrowRight /></el-icon>
          </button>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="Index">
import { listEvaluationRecord } from '@/api/evaluation/record'
import { getDashboardStatistics } from '@/api/evaluation/dashboard'
import useUserStore from '@/store/modules/user'

const router = useRouter()
const userStore = useUserStore()
const isAdmin = computed(() => userStore.isAdmin)
const canAssess = computed(() => import.meta.env.VITE_APP_MOCK === 'true' || !isAdmin.value)
const loading = ref(true)
const recordList = ref([])
const dashboardData = ref(null)

const completedCount = computed(() => dashboardData.value?.completedCount ?? recordList.value.filter(item => item.status === '1').length)
const pendingCount = computed(() => dashboardData.value?.pendingCount ?? recordList.value.filter(item => item.status !== '1').length)
const enterpriseCount = computed(() => dashboardData.value?.enterpriseCount ?? new Set(recordList.value.map(item => item.companyName)).size)
const averageScore = computed(() => {
  if (dashboardData.value?.averageScore !== undefined) return dashboardData.value.averageScore
  const scores = recordList.value.map(item => Number(item.score)).filter(score => !Number.isNaN(score) && score > 0)
  if (!scores.length) return '—'
  return (scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1)
})

const metrics = computed(() => [
  { label: '评价企业', value: enterpriseCount.value, icon: 'OfficeBuilding', tone: 'teal' },
  { label: '已完成评价', value: completedCount.value, icon: 'CircleCheck', tone: 'green' },
  { label: '待完成评价', value: pendingCount.value, icon: 'Clock', tone: 'orange' },
  { label: '平均综合得分', value: averageScore.value, icon: 'TrendCharts', tone: 'blue' }
])

const recentRecords = computed(() => dashboardData.value?.recentRecords || recordList.value.slice(0, 5))

function goAssessment() {
  router.push('/evaluation/assessment')
}

function goRecord() {
  router.push('/evaluation/record')
}

function goUsers() {
  router.push('/system/user')
}

function getList() {
  return listEvaluationRecord({ pageNum: 1, pageSize: 10 }).then(response => {
    recordList.value = response.rows || []
  })
}

function getDashboardData() {
  return getDashboardStatistics().then(response => {
    dashboardData.value = response.data || null
  }).catch(() => {
    dashboardData.value = null
  })
}

onMounted(() => {
  loading.value = true
  Promise.allSettled([getDashboardData(), getList()]).finally(() => {
    loading.value = false
  })
})
</script>

<style lang="scss" scoped>
.home-dashboard {
  padding-top: 18px;
  background: #f5f7f8;
}

.intro-band {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 32px;
  padding: 30px 32px;
  border-radius: 8px;
  background:
    linear-gradient(120deg, rgba(66, 111, 143, 0.08), transparent 45%),
    linear-gradient(135deg, #fffdf9, #eef3f6);
  border: 1px solid #e3e9ee;
}

.eyebrow {
  display: block;
  margin-bottom: 10px;
  color: #9a7156;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1px;
}

.intro-copy h1 {
  margin: 0;
  color: #2e3e47;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: 0;
}

.intro-copy p {
  max-width: 760px;
  margin: 10px 0 0;
  color: #74818a;
  font-size: 14px;
  line-height: 1.7;
}

.intro-actions {
  display: flex;
  flex: none;
  gap: 10px;
}

.metric-row {
  margin-top: 16px;
}

.metric-card {
  display: flex;
  align-items: center;
  min-height: 104px;
  margin-bottom: 16px;
  border-color: #e4eaee;
  border-radius: 8px;
}

.metric-card :deep(.el-card__body) {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 14px;
  padding: 20px;
}

.metric-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  flex: none;
  border-radius: 8px;
}

.metric-icon.teal {
  background: #eaf0f5;
  color: #426f8f;
}

.metric-icon.green {
  background: #ebf5f0;
  color: #4c8a6d;
}

.metric-icon.orange {
  background: #fbf2e8;
  color: #b07d47;
}

.metric-icon.blue {
  background: #edf1f4;
  color: #557085;
}

.metric-copy {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.metric-copy span {
  color: #7b878f;
  font-size: 13px;
}

.metric-copy strong {
  color: #2e3e47;
  font-size: 28px;
  font-weight: 700;
  line-height: 1;
}

.content-card {
  min-height: 370px;
  border-color: #e4eaee;
  border-radius: 8px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.card-header h2 {
  margin: 0;
  color: #2e3e47;
  font-size: 16px;
}

.card-header p {
  margin: 5px 0 0;
  color: #8a949b;
  font-size: 12px;
}

.score-value {
  color: #2e3e47;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.shortcut-card :deep(.el-card__body) {
  padding-top: 8px;
}

.shortcut-item {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 12px;
  padding: 14px 8px;
  border: 0;
  border-bottom: 1px solid #eef1f3;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.shortcut-item:last-child {
  border-bottom: 0;
}

.shortcut-item:hover {
  background: #f8fafb;
}

.shortcut-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: 8px;
}

.shortcut-mark.purple {
  background: #eaf0f5;
  color: #426f8f;
}

.shortcut-mark.green {
  background: #ebf5f0;
  color: #4c8a6d;
}

.shortcut-mark.orange {
  background: #fbf2e8;
  color: #b07d47;
}

.shortcut-item > span:nth-child(2) {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.shortcut-item strong {
  color: #2e3e47;
  font-size: 14px;
  font-weight: 600;
}

.shortcut-item small {
  color: #8a949b;
  font-size: 12px;
}

.shortcut-arrow {
  color: #a3adb4;
}

@media (max-width: 1200px) {
  .intro-band {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
