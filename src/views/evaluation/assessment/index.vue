<template>
  <div class="app-container">
    <el-card shadow="never" class="mb16">
      <template #header><span>企业社会责任法治评价</span></template>
      <el-form ref="assessmentRef" :model="form" :rules="rules" label-width="90px" :inline="true">
        <el-form-item label="企业名称" prop="companyName"><el-input v-model="form.companyName" placeholder="请输入企业名称" style="width: 260px" /></el-form-item>
        <el-form-item label="所属行业" prop="industry"><el-select v-model="form.industry" placeholder="请选择行业" style="width: 200px" @change="loadIndicators"><el-option v-for="industry in industries" :key="industry.value" :label="industry.label" :value="industry.value" /></el-select></el-form-item>
        <el-form-item label="评价日期"><el-date-picker v-model="form.evaluationDate" type="date" value-format="YYYY-MM-DD" style="width: 180px" /></el-form-item>
      </el-form>
      <el-alert title="初版说明：每个行业预置 9 个一级指标及示范三级指标。评分范围为 0 至 100，系统按三级到一级逐层加权计算。" type="info" :closable="false" show-icon />
    </el-card>

    <el-empty v-if="!form.industry" description="请先选择所属行业，加载对应指标体系" />
    <template v-else>
      <el-row :gutter="16" class="mb16">
        <el-col v-for="summary in primaryScores" :key="summary.id" :xs="24" :sm="12" :md="8">
          <el-card shadow="hover" class="score-card"><div class="score-name">{{ summary.name }}</div><div class="score-value">{{ summary.score.toFixed(2) }} <small>/ 100</small></div><div class="score-weight">一级权重 {{ percent(summary.weight) }}</div></el-card>
        </el-col>
      </el-row>

      <el-card shadow="never">
        <template #header><div class="card-header"><span>三级指标评分</span><span>总分 {{ result.total.toFixed(2) }} / 100，评级：<el-tag :type="result.tagType">{{ result.grade }}</el-tag></span></div></template>
        <el-collapse v-model="openPanels">
          <el-collapse-item v-for="primary in indicatorTree" :key="primary.id" :name="primary.id">
            <template #title><strong>{{ primary.name }}</strong><span class="title-meta">一级权重 {{ percent(primary.weight) }}，当前得分 {{ scorePrimary(primary).toFixed(2) }}</span></template>
            <el-table :data="flattenLeaves(primary)" border>
              <el-table-column label="二级指标" prop="secondaryName" min-width="150" />
              <el-table-column label="三级指标" prop="name" min-width="240" />
              <el-table-column label="三级权重" width="120" align="center"><template #default="scope">{{ percent(scope.row.weight) }}</template></el-table-column>
              <el-table-column label="单项得分" width="180" align="center"><template #default="scope"><el-input-number v-model="scores[scope.row.id]" :min="0" :max="100" :precision="1" controls-position="right" /></template></el-table-column>
            </el-table>
          </el-collapse-item>
        </el-collapse>
      </el-card>

      <el-card shadow="never" class="result-card">
        <template #header><span>评价结果</span></template>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="企业名称">{{ form.companyName || '未填写' }}</el-descriptions-item>
          <el-descriptions-item label="所属行业">{{ currentIndustryName }}</el-descriptions-item>
          <el-descriptions-item label="综合总分">{{ result.total.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="最终等级"><el-tag :type="result.tagType">{{ result.grade }}</el-tag></el-descriptions-item>
          <el-descriptions-item label="评价结论" :span="2">{{ result.conclusion }}</el-descriptions-item>
        </el-descriptions>
        <div class="actions"><el-button type="primary" icon="DocumentChecked" @click="saveResult">保存评价结果</el-button><el-button icon="Download" @click="exportReport">导出评价报告</el-button><el-button icon="Refresh" @click="resetAssessment">重新评分</el-button></div>
      </el-card>
    </template>
  </div>
</template>

<script setup name="EvaluationAssessment">
import { addEvaluationRecord } from '@/api/evaluation/record'
import { getIndustryIndicators, industries } from './indicator-config'

const { proxy } = getCurrentInstance()
const form = reactive({ companyName: '', industry: '', evaluationDate: new Date().toISOString().slice(0, 10) })
const rules = { companyName: [{ required: true, message: '请输入企业名称', trigger: 'blur' }], industry: [{ required: true, message: '请选择所属行业', trigger: 'change' }] }
const indicatorTree = ref([])
const scores = reactive({})
const openPanels = ref([])
const currentIndustryName = computed(() => industries.find(item => item.value === form.industry)?.label || '未选择')

function loadIndicators() {
  indicatorTree.value = getIndustryIndicators(form.industry)
  Object.keys(scores).forEach(key => delete scores[key])
  indicatorTree.value.forEach(primary => primary.children.forEach(secondary => secondary.children.forEach(leaf => { scores[leaf.id] = 0 })))
  openPanels.value = indicatorTree.value.map(item => item.id)
}

function flattenLeaves(primary) {
  return primary.children.flatMap(secondary => secondary.children.map(leaf => ({ ...leaf, secondaryName: secondary.name })))
}

function scoreSecondary(secondary) {
  return secondary.children.reduce((total, leaf) => total + Number(scores[leaf.id] || 0) * leaf.weight, 0)
}

function scorePrimary(primary) {
  return primary.children.reduce((total, secondary) => total + scoreSecondary(secondary) * secondary.weight, 0)
}

const primaryScores = computed(() => indicatorTree.value.map(primary => ({ ...primary, score: scorePrimary(primary) })))
const result = computed(() => {
  const total = primaryScores.value.reduce((sum, primary) => sum + primary.score * primary.weight, 0)
  if (total >= 90) return { total, grade: '优秀', conclusion: '企业社会责任法治评价表现优秀，建议持续保持并总结经验。', tagType: 'success' }
  if (total >= 75) return { total, grade: '达标', conclusion: '企业社会责任法治评价达到要求，建议针对较低维度持续改进。', tagType: 'primary' }
  if (total >= 60) return { total, grade: '基本达标', conclusion: '企业社会责任法治评价基本达标，建议制定专项提升计划。', tagType: 'warning' }
  return { total, grade: '不达标', conclusion: '企业社会责任法治评价未达标，建议尽快开展问题整改。', tagType: 'danger' }
})

function percent(value) { return `${(value * 100).toFixed(0)}%` }

function saveResult() {
  proxy.$refs.assessmentRef.validate(valid => {
    if (!valid) return
    addEvaluationRecord({ companyName: form.companyName, evaluationType: '企业社会责任法治评价', evaluationPeriod: form.evaluationDate.slice(0, 4) + '年度', evaluationDate: form.evaluationDate, score: Number(result.value.total.toFixed(2)), grade: result.value.grade, status: '1', remark: result.value.conclusion }).then(() => proxy.$modal.msgSuccess('评价结果已保存'))
  })
}

function exportReport() {
  proxy.$refs.assessmentRef.validate(valid => {
    if (!valid) return
    const details = primaryScores.value.map(item => `<tr><td>${item.name}</td><td>${percent(item.weight)}</td><td>${item.score.toFixed(2)}</td></tr>`).join('')
    const content = `<!doctype html><html><head><meta charset="utf-8"><title>企业社会责任法治评价报告</title><style>body{font-family:SimSun,serif;padding:36px;color:#222}h1{text-align:center}table{width:100%;border-collapse:collapse;margin-top:18px}th,td{border:1px solid #999;padding:8px;text-align:left}th{background:#f2f2f2}</style></head><body><h1>企业社会责任法治评价报告</h1><p>企业名称：${form.companyName}</p><p>所属行业：${currentIndustryName.value}</p><p>评价日期：${form.evaluationDate}</p><p>企业综合总分：${result.value.total.toFixed(2)}</p><p>最终达标等级：${result.value.grade}</p><p>评价结论：${result.value.conclusion}</p><table><thead><tr><th>一级指标</th><th>权重</th><th>得分</th></tr></thead><tbody>${details}</tbody></table></body></html>`
    const url = URL.createObjectURL(new Blob([content], { type: 'application/msword;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${form.companyName}-企业社会责任法治评价报告.doc`
    link.click()
    URL.revokeObjectURL(url)
  })
}

function resetAssessment() {
  Object.keys(scores).forEach(key => { scores[key] = 0 })
}
</script>

<style scoped>
.mb16 { margin-bottom: 16px; }
.score-card { min-height: 116px; margin-bottom: 16px; }
.score-name { color: #606266; font-size: 14px; }
.score-value { margin-top: 10px; color: #303133; font-size: 26px; font-weight: 600; }
.score-value small, .score-weight, .title-meta { color: #909399; font-size: 13px; font-weight: normal; }
.card-header { display: flex; align-items: center; justify-content: space-between; }
.title-meta { margin-left: 18px; }
.result-card { margin-top: 16px; }
.actions { margin-top: 18px; text-align: right; }
</style>
