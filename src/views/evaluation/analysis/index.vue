<template>
  <div class="app-container analysis-page">
    <section class="analysis-toolbar">
      <el-form :model="form" class="analysis-form">
        <el-form-item label="企业名称">
          <el-select v-model="form.enterpriseId" placeholder="请选择企业" clearable>
            <el-option v-for="item in enterpriseOptions" :key="item.enterpriseId" :label="item.enterpriseName" :value="item.enterpriseId">
              <span>{{ item.enterpriseName }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="所属行业">
          <el-select v-model="form.industryCode" placeholder="请选择行业" clearable @change="clearAnalysis">
            <el-option v-for="item in industryOptions" :key="item.industryCode" :label="item.label" :value="item.industryCode" />
          </el-select>
        </el-form-item>
        <el-form-item label="评价日期">
          <el-date-picker
            v-model="form.evaluationDate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="选择日期"
          />
        </el-form-item>
        <el-form-item class="analysis-actions">
          <el-button type="primary" :loading="loading" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </section>

    <div v-loading="loading" class="analysis-content">
      <section v-if="!hasAnalysisData" class="analysis-empty" aria-live="polite">
        <span class="empty-icon"><el-icon :size="30"><TrendCharts /></el-icon></span>
        <h3>请选择分析对象</h3>
        <p>选择企业和行业后查询，这里将展示评分分析结果</p>
      </section>

      <template v-else>
        <section class="analysis-summary">
          <div class="company-summary">
            <div class="summary-heading">
              <span class="summary-label">分析对象</span>
            </div>
            <h2>{{ analysisData.companyName }}</h2>
            <p>{{ analysisData.industryName }} · {{ analysisData.evaluationDate }}</p>
          </div>
          <div class="total-summary">
            <span>综合得分</span>
            <strong>{{ Number(analysisData.totalScore).toFixed(2) }}</strong>
            <el-tag :type="gradeTagType(analysisData.grade)">{{ analysisData.grade }}</el-tag>
          </div>
          <p class="conclusion">{{ analysisData.conclusion }}</p>
        </section>

        <el-row :gutter="16" class="analysis-grid">
          <el-col :xs="24" :lg="14">
            <el-card shadow="never" class="analysis-panel chart-card">
              <template #header>
                <div class="card-header">
                  <div>
                    <h2>一级指标雷达图</h2>
                    <p>每个维度满分 100 分</p>
                  </div>
                </div>
              </template>
              <ScoreRadarChart :scores="primaryScores" :company-name="analysisData.companyName" />
            </el-card>
          </el-col>
          <el-col :xs="24" :lg="10">
            <el-card shadow="never" class="analysis-panel score-list-card">
              <template #header>
                <div class="card-header">
                  <div>
                    <h2>一级指标得分</h2>
                    <p>按得分从高到低排列</p>
                  </div>
                </div>
              </template>
              <div class="primary-score-list">
                <div v-for="primary in sortedPrimaryScores" :key="primary.name" class="primary-score-item">
                  <div class="primary-score-head">
                    <span>{{ primary.name }}</span>
                    <strong :class="scoreTone(primary.score)">{{ Number(primary.score).toFixed(2) }}</strong>
                  </div>
                  <el-progress
                    :percentage="Math.min(Number(primary.score), 100)"
                    :show-text="false"
                    :stroke-width="5"
                    color="#426f8f"
                  />
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-card shadow="never" class="analysis-panel detail-card">
          <template #header>
            <div class="card-header">
              <div>
                <h2>各项得分明细</h2>
                <p>一级、二级指标按层级合并展示</p>
              </div>
              <span class="detail-count">共 {{ scoreRows.length }} 项三级指标</span>
            </div>
          </template>
          <el-table :data="scoreRows" border max-height="640" :span-method="mergeScoreRows">
            <el-table-column label="一级指标" width="150">
              <template #default="scope">
                <div class="group-cell">
                  <strong>{{ scope.row.primaryName }}</strong>
                  <span>{{ Number(scope.row.primaryScore).toFixed(2) }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="二级指标" width="180">
              <template #default="scope">
                <div class="group-cell secondary">
                  <strong>{{ scope.row.secondaryName }}</strong>
                  <span>{{ Number(scope.row.secondaryScore).toFixed(2) }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="序号" prop="indicatorIndex" width="70" align="center" />
            <el-table-column label="三级指标" prop="indicatorName" min-width="320" />
            <el-table-column label="得分" width="110" align="center">
              <template #default="scope">
                <span class="score-number" :class="scoreTone(scope.row.indicatorScore)">
                  {{ Number(scope.row.indicatorScore).toFixed(2) }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </template>
    </div>
  </div>
</template>

<script setup name="EvaluationAnalysis">
import { getEvaluationAnalysis } from '@/api/evaluation/analysis'
import { listEnterprise } from '@/api/evaluation/enterprise'
import { listIndustry } from '@/api/evaluation/industry'
import ScoreRadarChart from './ScoreRadarChart.vue'
import useUserStore from '@/store/modules/user'

const { proxy } = getCurrentInstance()
const userStore = useUserStore()
const isEnterprise = computed(() => userStore.isEnterprise)

const form = reactive({
  enterpriseId: userStore.companyId || '',
  industryCode: '',
  evaluationDate: ''
})
const enterpriseOptions = ref([])
const industryOptions = ref([])
const currentEnterprise = computed(() => enterpriseOptions.value.find(item => String(item.enterpriseId) === String(form.enterpriseId)))
const loading = ref(false)
const analysisData = ref(null)

function normalizeEnterpriseList(list) {
  return (list || []).map(item => ({
    enterpriseId: item.enterpriseId ?? item.companyId ?? item.id,
    enterpriseName: item.enterpriseName ?? item.companyName ?? item.name,
    socialCreditCode: item.socialCreditCode || ''
  })).filter(item => item.enterpriseId);
}

function loadEnterprises() {
  return listEnterprise({ pageNum: 1, pageSize: 100 }).then(response => {
    const list = normalizeEnterpriseList(response.rows || response.data);
    enterpriseOptions.value = list;
    const preferredId = userStore.companyId || form.enterpriseId;
    const selected = list.find(item => String(item.enterpriseId) === String(preferredId)) || list[0];
    if (selected && !form.enterpriseId) {
      form.enterpriseId = selected.enterpriseId;
    }
  });
}

function loadIndustryOptions() {
  return listIndustry().then(response => {
    const list = (response.data || response.rows || []).map(item => ({
      industryCode: String(item.industryCode || '').toUpperCase(),
      label: item.industryName || ''
    })).filter(item => item.industryCode && item.label);
    if (list.length) industryOptions.value = list;
  });
}

const hasAnalysisData = computed(() => Boolean(analysisData.value?.primaryScores?.length))
const primaryScores = computed(() => analysisData.value?.primaryScores || [])
const sortedPrimaryScores = computed(() => [...primaryScores.value].sort((a, b) => Number(b.score) - Number(a.score)))
const scoreRows = computed(() => {
  const rows = []
  primaryScores.value.forEach(primary => {
    const primaryRowSpan = primary.secondaryScores.reduce((total, secondary) => total + secondary.indicatorScores.length, 0)
    let firstPrimaryRow = true
    primary.secondaryScores.forEach(secondary => {
      secondary.indicatorScores.forEach((indicator, index) => {
        rows.push({
          rowKey: `${primary.name}-${secondary.name}-${indicator.name}-${index}`,
          primaryName: primary.name,
          primaryScore: primary.score,
          primaryRowSpan: firstPrimaryRow ? primaryRowSpan : 0,
          secondaryName: secondary.name,
          secondaryScore: secondary.score,
          secondaryRowSpan: index === 0 ? secondary.indicatorScores.length : 0,
          indicatorIndex: index + 1,
          indicatorName: indicator.name,
          indicatorScore: indicator.score
        })
        firstPrimaryRow = false
      })
    })
  })
  return rows
})

function handleSearch() {
  const companyName = currentEnterprise.value?.enterpriseName || ''
  if (!companyName) {
    proxy.$modal.msgWarning('请选择企业')
    return
  }
  if (!form.industryCode) {
    proxy.$modal.msgWarning('请选择所属行业')
    return
  }

  loading.value = true
  getEvaluationAnalysis({
    companyName,
    industryCode: form.industryCode,
    evaluationDate: form.evaluationDate || undefined
  }).then(response => {
    analysisData.value = response.data || null
    if (!analysisData.value) {
      proxy.$modal.msgWarning('未找到对应的评价数据')
    }
  }).catch(() => {
    analysisData.value = null
  }).finally(() => {
    loading.value = false
  })
}

function handleReset() {
  form.enterpriseId = userStore.companyId || ''
  form.industryCode = ''
  form.evaluationDate = ''
  clearAnalysis()
}

function clearAnalysis() {
  analysisData.value = null
}

function gradeTagType(grade) {
  return grade ? 'primary' : 'info'
}

function scoreTone(score) {
  const value = Number(score)
  if (value >= 90) return 'excellent'
  if (value >= 80) return 'qualified'
  if (value >= 60) return 'basic'
  return 'poor'
}

function mergeScoreRows({ row, columnIndex }) {
  if (columnIndex === 0) {
    return { rowspan: row.primaryRowSpan, colspan: row.primaryRowSpan ? 1 : 0 }
  }
  if (columnIndex === 1) {
    return { rowspan: row.secondaryRowSpan, colspan: row.secondaryRowSpan ? 1 : 0 }
  }
}

onMounted(() => {
  Promise.allSettled([loadEnterprises(), loadIndustryOptions()])
})
</script>

<style lang="scss" scoped>
.enterprise-option-code {
  margin-left: 12px;
  color: #8a949b;
  font-size: 12px;
}
.analysis-page {
  min-height: 100%;
  background: #f5f7f8;
}

.analysis-toolbar {
  padding: 16px 20px;
  border: 1px solid #e4eaee;
  border-radius: 8px;
  background: #fffefa;
}

.analysis-form {
  display: grid;
  grid-template-columns: minmax(190px, 1.4fr) minmax(160px, 1fr) minmax(160px, 1fr) auto;
  align-items: center;
  gap: 16px;
  width: 100%;
}

.analysis-form :deep(.el-form-item) {
  display: flex;
  min-width: 0;
  margin-bottom: 0;
  margin-right: 0;
}

.analysis-form :deep(.el-form-item__label) {
  flex: none;
  padding-right: 8px;
  font-weight: 500;
  white-space: nowrap;
}

.analysis-form :deep(.el-form-item__content) {
  min-width: 0;
}

.analysis-form :deep(.el-input),
.analysis-form :deep(.el-select),
.analysis-form :deep(.el-date-editor) {
  width: 100%;
}

.analysis-actions {
  margin-right: 0 !important;
}

.analysis-actions :deep(.el-form-item__content) {
  justify-content: flex-end;
  flex-wrap: nowrap;
}

.analysis-content {
  margin-top: 16px;
  min-height: 420px;
}

.analysis-empty {
  display: flex;
  min-height: 440px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  border: 1px dashed #d6e0e6;
  border-radius: 12px;
  background: #fff;
}

.empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 84px;
  height: 84px;
  border-radius: 50%;
  background: #f0f5f8;
  color: #426f8f;
}

.analysis-empty h3 {
  margin: 22px 0 0;
  color: #33454e;
  font-size: 20px;
  font-weight: 600;
}

.analysis-empty p {
  margin: 10px 0 0;
  color: #8a949b;
  font-size: 14px;
}

.analysis-summary {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px 32px;
  padding: 20px 24px;
  border: 1px solid #e4eaee;
  border-radius: 8px;
  background:
    linear-gradient(120deg, rgba(66, 111, 143, 0.07), transparent 50%),
    #fffefa;
}

.summary-label {
  color: #9b7b56;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
}

.summary-heading {
  display: flex;
  align-items: center;
  gap: 10px;
}

.company-summary h2 {
  margin: 6px 0 0;
  color: #2e3e47;
  font-size: 23px;
  font-weight: 700;
}

.company-summary p {
  margin: 5px 0 0;
  color: #7d8a93;
  font-size: 13px;
}

.total-summary {
  display: flex;
  align-items: baseline;
  gap: 9px;
  color: #7d8a93;
  font-size: 12px;
}

.total-summary strong {
  color: #426f8f;
  font-size: 36px;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.conclusion {
  grid-column: 1 / -1;
  margin: 2px 0 0;
  color: #5e6c75;
  font-size: 13px;
}

.analysis-grid {
  margin-top: 16px;
}

.chart-card,
.score-list-card {
  height: 100%;
}

.analysis-panel {
  height: 100%;
}

.analysis-panel :deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #edf1f3;
}

.analysis-panel :deep(.el-card__body) {
  padding: 18px 20px;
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

.primary-score-list {
  display: flex;
  max-height: 420px;
  flex-direction: column;
  gap: 15px;
  overflow-y: auto;
  padding-right: 4px;
}

.primary-score-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 7px;
  color: #53636b;
  font-size: 13px;
}

.primary-score-head strong {
  font-variant-numeric: tabular-nums;
}

.detail-card {
  margin-top: 16px;
  height: auto;
}

.detail-count {
  color: #8a949b;
  font-size: 12px;
}

.group-cell {
  display: flex;
  flex-direction: column;
  gap: 5px;
  text-align: center;
}

.group-cell strong {
  color: #2e3e47;
  font-size: 13px;
}

.group-cell span {
  color: #426f8f;
  font-size: 12px;
  font-weight: 600;
}

.group-cell.secondary strong {
  font-weight: 500;
}

.score-number {
  font-size: 13px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.excellent { color: #34775a; }
.qualified { color: #426f8f; }
.basic { color: #a4773d; }
.poor { color: #b04f4f; }

.detail-card :deep(.el-table__header th) {
  background: #f4f7f9 !important;
}

.detail-card :deep(.el-table) {
  --el-table-row-hover-bg-color: transparent;
}

.detail-card :deep(.el-table__body td:first-child),
.detail-card :deep(.el-table__body td:nth-child(2)) {
  background: #f8fafb;
}
</style>
