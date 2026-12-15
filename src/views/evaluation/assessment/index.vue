<template>
  <div class="app-container">
    <el-card shadow="never" class="mb16">
      <template #header><span>企业社会责任法治评价</span></template>
      <el-form ref="assessmentRef" :model="form" :rules="rules" label-width="90px" :inline="true">
        <el-form-item label="企业名称" prop="enterpriseId"><el-select v-model="form.enterpriseId" placeholder="请选择企业" style="width: 260px"><el-option v-for="enterprise in enterpriseOptions" :key="enterprise.enterpriseId" :label="enterprise.enterpriseName" :value="enterprise.enterpriseId"><span>{{ enterprise.enterpriseName }}</span><small class="enterprise-option-code">{{ enterprise.socialCreditCode }}</small></el-option></el-select></el-form-item>
        <el-form-item label="所属行业" prop="industry"><el-select v-model="form.industry" placeholder="请选择行业" style="width: 200px" @change="loadIndicators"><el-option v-for="industry in industryOptions" :key="industry.value" :label="industry.label" :value="industry.value" /></el-select></el-form-item>
        <el-form-item label="评价日期"><el-date-picker v-model="form.evaluationDate" type="date" value-format="YYYY-MM-DD" :disabled-date="disableFutureDate" style="width: 180px" /></el-form-item>
      </el-form>
      <el-alert title="指标体系与权重依据《企业社会责任法治评价实施指南》配置。三级指标按 0 至 100 分录入，系统按权重逐级汇总。" type="info" :closable="false" show-icon />
    </el-card>

    <el-empty v-if="!form.industry" description="请先选择所属行业，加载对应指标体系" />
    <template v-else>
      <el-row :gutter="16" class="mb16 primary-grid">
        <el-col v-for="primary in primarySections" :key="primary.id" :xs="24" :sm="12" :md="8">
          <el-card
            shadow="never"
            class="score-card"
            role="button"
            tabindex="0"
            :aria-label="`跳转到${primary.name}评分区域`"
            @click="scrollToPrimary(primary.id)"
            @keydown.enter.prevent="scrollToPrimary(primary.id)"
            @keydown.space.prevent="scrollToPrimary(primary.id)"
          >
            <div class="score-card-head">
              <span class="score-index">{{ formatIndex(primary.index) }}</span>
              <span class="score-name">{{ primary.name }}</span>
              <span class="score-weight">{{ percent(primary.weight) }}</span>
            </div>
            <div class="score-row"><strong>{{ primary.score.toFixed(2) }}</strong><small>/ 100</small></div>
            <el-progress :percentage="Math.min(primary.score, 100)" :show-text="false" :stroke-width="5" color="#426f8f" />
            <div class="score-foot"><span>一级指标得分</span><span>{{ primary.rows.length }} 项三级指标</span></div>
          </el-card>
        </el-col>
      </el-row>

      <el-card shadow="never" class="scoring-card">
        <template #header>
          <div class="card-header">
            <div>
              <h2>评分明细</h2>
              <p>一级指标独立展示，二级指标按所属关系合并</p>
            </div>
            <span class="total-summary">总分 {{ result.total.toFixed(2) }} / 100，评级：<el-tag :type="result.tagType">{{ result.grade }}</el-tag></span>
          </div>
        </template>
        <section v-for="primary in primarySections" :id="`primary-section-${primary.id}`" :key="primary.id" class="primary-section">
          <header class="primary-section-header">
            <div class="section-title">
              <span class="section-index">{{ formatIndex(primary.index) }}</span>
              <div>
                <h3>{{ primary.name }}</h3>
                <p>一级权重 {{ percent(primary.weight) }} · {{ primary.children.length }} 个二级指标</p>
              </div>
            </div>
            <div class="section-score"><strong>{{ primary.score.toFixed(2) }}</strong><span>当前得分</span></div>
          </header>
          <el-table :data="primary.rows" border :span-method="mergeSecondaryRows">
            <el-table-column label="二级指标" width="220">
              <template #default="scope">
                <div class="secondary-cell">
                  <strong>{{ scope.row.secondaryName }}</strong>
                  <span>权重 {{ percent(scope.row.secondaryWeight) }} · 小计 {{ scope.row.secondaryScore.toFixed(2) }} 分</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="三级指标" prop="name" min-width="260" />
            <el-table-column label="三级权重" width="120" align="center"><template #default="scope">{{ percent(scope.row.weight) }}</template></el-table-column>
            <el-table-column label="单项得分（0–100）" width="200" align="center">
              <template #default="scope">
                <div class="score-input-wrap" :data-score-id="scope.row.id">
                  <el-input
                    v-model="scoreInputs[scope.row.id]"
                    class="score-input"
                    :class="{ 'is-invalid': scoreErrors[scope.row.id] }"
                    maxlength="6"
                    inputmode="decimal"
                    placeholder="请输入得分"
                    @input="handleScoreInput(scope.row)"
                    @blur="handleScoreBlur(scope.row)"
                  >
                    <template #append>/ 100</template>
                  </el-input>
                  <div v-if="scoreErrors[scope.row.id]" class="score-error">{{ scoreErrors[scope.row.id] }}</div>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </section>
      </el-card>

      <el-card shadow="never" class="result-card">
        <template #header><span>评价结果</span></template>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="企业名称">{{ currentEnterprise?.enterpriseName || '未选择' }}</el-descriptions-item>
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
import { listIndustry } from '@/api/evaluation/industry'
import { getCurrentRule } from '@/api/evaluation/rule'
import { getIndicatorTree } from '@/api/evaluation/indicator'
import { listEnterprise } from '@/api/evaluation/enterprise'
import useUserStore from '@/store/modules/user'

const { proxy } = getCurrentInstance()
const userStore = useUserStore()
const isEnterprise = computed(() => userStore.isEnterprise)
const form = reactive({
  enterpriseId: userStore.isEnterprise ? userStore.companyId : '',
  industry: '',
  evaluationDate: new Date().toISOString().slice(0, 10)
})
const rules = { enterpriseId: [{ required: true, message: '请选择企业', trigger: 'change' }], industry: [{ required: true, message: '请选择所属行业', trigger: 'change' }] }
const indicatorTree = ref([])
const scoreInputs = reactive({})
const scoreErrors = reactive({})
const SCORE_PATTERN = /^(?:100(?:\.0{1,2})?|\d{1,2}(?:\.\d{1,2})?)$/
const industryOptions = ref(industries)
const enterpriseOptions = ref([])
const ruleVersion = ref('')
const currentIndustryName = computed(() => industryOptions.value.find(item => item.value === form.industry)?.label || '未选择')
const currentEnterprise = computed(() => enterpriseOptions.value.find(item => String(item.enterpriseId) === String(form.enterpriseId)))
const currentIndustry = computed(() => industryOptions.value.find(item => item.value === form.industry))

function newClientRequestId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function todayString() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function disableFutureDate(date) {
  const today = new Date()
  today.setHours(23, 59, 59, 999)
  return date.getTime() > today.getTime()
}

function resetScoreState() {
  Object.keys(scoreInputs).forEach(key => delete scoreInputs[key])
  Object.keys(scoreErrors).forEach(key => delete scoreErrors[key])
  indicatorTree.value.forEach(primary => primary.children.forEach(secondary => secondary.children.forEach(leaf => {
    scoreInputs[leaf.id] = '0'
  })))
}

function normalizeIndustryCode(code) {
  const map = {
    MANUFACTURING: 'manufacturing',
    CONSTRUCTION: 'construction',
    LOGISTICS: 'logistics',
    TECH_SERVICES: 'technology',
    ENERGY_CHEMICAL: 'energy',
    FINANCE: 'finance'
  }
  const upper = String(code || '').toUpperCase()
  return map[upper] || String(code || '').toLowerCase()
}

function normalizeIndicatorNodes(nodes, parentWeight = 1) {
  return (nodes || []).map(node => {
    // 后端节点返回的是父级内权重，逐级换算成用于总分计算的绝对权重。
    const relativeWeight = Number(node.weight ?? node.localWeight ?? 0)
    const weight = relativeWeight * parentWeight
    const children = Array.isArray(node.children) ? node.children : (Array.isArray(node.nodes) ? node.nodes : [])
    return {
      ...node,
      id: node.id ?? node.indicatorId ?? node.name,
      weight,
      relativeWeight,
      children: normalizeIndicatorNodes(children, weight || 1)
    }
  })
}

async function loadIndustryOptions() {
  try {
    const response = await listIndustry()
    const list = response.data || response.rows || []
    const options = list.map(item => ({
      value: normalizeIndustryCode(item.industryCode || item.value || item.code),
      label: item.industryName || item.label || item.name,
      industryCode: String(item.industryCode || item.value || item.code || '').toUpperCase()
    })).filter(item => item.value && item.label)
    if (options.length) industryOptions.value = options
  } catch (error) {
    // 后端未就绪时继续使用本地行业选项
  }
}

function normalizeEnterpriseList(list) {
  return (list || []).map(item => ({
    enterpriseId: item.enterpriseId ?? item.companyId ?? item.id,
    enterpriseName: item.enterpriseName ?? item.companyName ?? item.name,
    socialCreditCode: item.socialCreditCode || ''
  })).filter(item => item.enterpriseId);
}

async function loadEnterprises() {
  try {
    const response = await listEnterprise({ pageNum: 1, pageSize: 100 })
    const list = normalizeEnterpriseList(response.rows || response.data)
    enterpriseOptions.value = list
    const preferredId = userStore.companyId || form.enterpriseId
    const selected = list.find(item => String(item.enterpriseId) === String(preferredId)) || (isEnterprise.value ? list[0] : list[0])
    if (selected && !form.enterpriseId) {
      form.enterpriseId = selected.enterpriseId
    } else if (!selected && isEnterprise.value) {
      form.enterpriseId = userStore.companyId
    }
  } catch (error) {
    // 企业接口未就绪时保持原有企业 ID
  }
}

async function loadIndicators() {
  indicatorTree.value = getIndustryIndicators(form.industry)
  resetScoreState()
  try {
    const industryCode = currentIndustry.value?.industryCode || form.industry.toUpperCase()
    const ruleResponse = await getCurrentRule(industryCode)
    ruleVersion.value = ruleResponse.data?.ruleVersion || ''
    const treeResponse = await getIndicatorTree(industryCode, ruleVersion.value)
    const nodes = treeResponse.data?.nodes
    if (Array.isArray(nodes) && nodes.length) {
      indicatorTree.value = normalizeIndicatorNodes(nodes)
      resetScoreState()
    }
  } catch (error) {
    // 后端规则和指标接口未就绪时，继续使用本地静态指标
  }
}

function buildPrimaryRows(primary) {
  return primary.children.flatMap(secondary => {
    const secondaryScore = scoreSecondary(secondary)
    return secondary.children.map((leaf, index) => ({
      ...leaf,
      secondaryName: secondary.name,
      secondaryWeight: secondary.weight,
      secondaryScore,
      secondaryIndex: index + 1,
      secondaryRowSpan: index === 0 ? secondary.children.length : 0
    }))
  })
}

function numericScore(itemId) {
  const value = String(scoreInputs[itemId] ?? '')
  return SCORE_PATTERN.test(value) ? Number(value) : 0
}

function scoreSecondary(secondary) {
  return round2(secondary.children.reduce((total, leaf) => total + numericScore(leaf.id) * leaf.relativeWeight, 0))
}

function scorePrimary(primary) {
  return round2(primary.children.reduce((total, secondary) => total + scoreSecondary(secondary) * secondary.relativeWeight, 0))
}

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

function setScoreError(row, message) {
  if (message) {
    scoreErrors[row.id] = message
  } else {
    delete scoreErrors[row.id]
  }
}

function handleScoreInput(row) {
  const raw = String(scoreInputs[row.id] ?? '').trim()
  if (!raw) {
    setScoreError(row, '')
    return
  }
  if (!/^\d{0,3}(?:\.\d{0,2})?$/.test(raw)) {
    setScoreError(row, '仅支持 0–100 的数字，最多两位小数')
    return
  }
  setScoreError(row, Number(raw) > 100 ? '得分不能超过 100' : '')
}

function validateScore(row) {
  const raw = String(scoreInputs[row.id] ?? '').trim()
  if (!raw) {
    setScoreError(row, '请输入 0–100 之间的得分')
    return false
  }
  if (!SCORE_PATTERN.test(raw)) {
    const value = Number(raw)
    setScoreError(row, value > 100 ? '得分不能超过 100' : value < 0 ? '得分不能小于 0' : '请输入 0–100 的数字，最多两位小数')
    return false
  }
  setScoreError(row, '')
  return true
}

function handleScoreBlur(row) {
  validateScore(row)
}

function validateAllScores() {
  const rows = primarySections.value.flatMap(primary => primary.rows)
  const invalidRow = rows.find(row => !validateScore(row))
  if (!invalidRow) return true
  proxy.$modal.msgError('请先修正得分输入后再继续')
  document.querySelector(`[data-score-id="${invalidRow.id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  return false
}

const primarySections = computed(() => indicatorTree.value.map((primary, index) => ({
  ...primary,
  index: index + 1,
  score: scorePrimary(primary),
  rows: buildPrimaryRows(primary)
})))
const result = computed(() => {
  // 使用前端本地权重和等级阈值计算，提交后端后由后端按自身规则对比校验。
  const total = round2(primarySections.value.reduce((sum, primary) => sum + primary.score * primary.weight, 0))
  if (total >= 90) return { total, grade: '卓越级', gradeCode: 'A', conclusion: '法治化社会责任管理体系健全，ESG表现卓越，处于行业引领地位；强制指标全部达标，自愿指标表现优异。', tagType: 'success' }
  if (total >= 80) return { total, grade: '优良级', gradeCode: 'B', conclusion: '法治化社会责任管理较为完善，各项指标表现优良，具备持续改进机制；强制指标全部达标，自愿指标表现良好。', tagType: 'primary' }
  if (total >= 70) return { total, grade: '良好级', gradeCode: 'C', conclusion: '法治化社会责任管理基本达标，主要指标符合法律法规要求，存在局部优化空间；强制指标全部达标，部分自愿指标有待提升。', tagType: 'primary' }
  if (total >= 60) return { total, grade: '基础级', gradeCode: 'D', conclusion: '法治化社会责任管理初步建立，满足底线合规要求，需系统性提升；强制指标基本达标，个别存在瑕疵。', tagType: 'warning' }
  return { total, grade: '改进级', gradeCode: 'E', conclusion: '法治化社会责任管理存在明显短板，合规风险较高，需重点整改；存在强制指标未达标或严重违法情形。', tagType: 'danger' }
})

function percent(value) { return `${(value * 100).toFixed(0)}%` }
function formatIndex(value) { return String(value).padStart(2, '0') }
function scrollToPrimary(primaryId) {
  document.getElementById(`primary-section-${primaryId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function mergeSecondaryRows({ row, columnIndex }) {
  if (columnIndex !== 0) return
  return { rowspan: row.secondaryRowSpan, colspan: row.secondaryRowSpan ? 1 : 0 }
}

function saveResult() {
  proxy.$refs.assessmentRef.validate(valid => {
    if (!valid) return
    if (!validateAllScores()) return
    if (form.evaluationDate && form.evaluationDate > todayString()) {
      proxy.$modal.msgWarning('评价日期不能晚于今天')
      return
    }
    const companyId = form.enterpriseId || userStore.companyId
    if (!companyId) {
      proxy.$modal.msgError('请选择企业后再保存评价')
      return
    }
    const indicatorScores = primarySections.value.flatMap(primary =>
      primary.rows.map(row => ({
        indicatorId: row.id,
        score: numericScore(row.id)
      }))
    )
    addEvaluationRecord({
      companyId,
      industryCode: currentIndustry.value?.industryCode || form.industry.toUpperCase(),
      ruleVersion: ruleVersion.value || undefined,
      clientRequestId: newClientRequestId(),
      grade: result.value.gradeCode,
      remark: result.value.conclusion,
      indicatorScores
    }).then(() => proxy.$modal.msgSuccess('评价结果已保存'))
  })
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]))
}

function scoreTone(value) {
  if (value >= 90) return 'excellent'
  if (value >= 80) return 'qualified'
  if (value >= 60) return 'basic'
  return 'poor'
}

function exportReport() {
  proxy.$refs.assessmentRef.validate(valid => {
    if (!valid) return
    if (!validateAllScores()) return
    const detailRows = primarySections.value.flatMap(primary => primary.rows.map((row, index) => {
      const primaryCell = index === 0
        ? `<td class="primary-group" rowspan="${primary.rows.length}"><div class="group-name">${escapeHtml(primary.name)}</div><div class="group-score">${primary.score.toFixed(2)} 分</div></td>`
        : ''
      const secondaryCell = row.secondaryRowSpan > 0
        ? `<td class="secondary-group" rowspan="${row.secondaryRowSpan}"><div class="group-name">${escapeHtml(row.secondaryName)}</div><div class="group-score">${row.secondaryScore.toFixed(2)} 分</div></td>`
        : ''
      const score = numericScore(row.id)
      return `<tr>${primaryCell}${secondaryCell}<td class="sequence">${row.secondaryIndex}</td><td class="indicator">${escapeHtml(row.name)}</td><td class="score ${scoreTone(score)}">${score.toFixed(2)}</td></tr>`
    })).join('')
    const content = `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Type" content="text/html; charset=utf-8"><title>企业社会责任法治评价报告</title><style>
      @page { size: A4 landscape; margin: 14mm 13mm; }
      * { box-sizing: border-box; }
      body { margin: 0; color: #26363f; font-family: "Microsoft YaHei", "PingFang SC", SimSun, serif; font-size: 12px; line-height: 1.65; }
      h1 { margin: 0; color: #23343d; font-size: 24px; text-align: center; }
      .subtitle { margin: 6px 0 22px; color: #74828a; font-size: 12px; text-align: center; }
      .summary { width: 100%; margin-bottom: 14px; border-collapse: collapse; }
      .summary td { width: 25%; padding: 10px 12px; border: 1px solid #dce4e8; background: #f8fafb; vertical-align: middle; }
      .summary span { display: block; margin-bottom: 3px; color: #829098; font-size: 10px; }
      .summary strong { color: #26363f; font-size: 13px; font-weight: 600; }
      .overview { margin-bottom: 10px; padding: 12px 14px; border-left: 4px solid #426f8f; background: #f3f7f9; }
      .overview b { color: #426f8f; font-size: 18px; }
      .overview .grade { margin-left: 18px; color: #26363f; font-weight: 600; }
      .conclusion { margin: 0 0 18px; color: #53636b; }
      .report-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
      .report-table thead { display: table-header-group; }
      .report-table tr { page-break-inside: avoid; }
      .report-table th { padding: 9px 8px; border: 1px solid #cbd8df; background: #426f8f; color: #fff; font-size: 11px; font-weight: 600; text-align: center; }
      .report-table td { padding: 7px 9px; border: 1px solid #d9e1e5; vertical-align: middle; }
      .primary-group { background: #edf3f6; text-align: center; }
      .secondary-group { background: #f7fafb; text-align: center; }
      .group-name { color: #2e3e47; font-size: 12px; font-weight: 600; }
      .group-score { margin-top: 4px; color: #829098; font-size: 10px; }
      .sequence { width: 6%; color: #7d8a93; text-align: center; }
      .indicator { color: #33454e; text-align: left; }
      .score { width: 13%; font-size: 12px; font-weight: 700; text-align: center; font-variant-numeric: tabular-nums; }
      .score.excellent { color: #34775a; }
      .score.qualified { color: #426f8f; }
      .score.basic { color: #a4773d; }
      .score.poor { color: #b04f4f; }
      .report-footer { margin-top: 12px; color: #96a1a7; font-size: 9px; text-align: right; }
    </style></head><body>
      <h1>企业社会责任法治评价报告</h1>
      <div class="subtitle">“双碳”目标下企业社会责任的法治评价</div>
      <table class="summary"><tr>
        <td><span>企业名称</span><strong>${escapeHtml(currentEnterprise.value?.enterpriseName || '')}</strong></td>
        <td><span>所属行业</span><strong>${escapeHtml(currentIndustryName.value)}</strong></td>
        <td><span>评价日期</span><strong>${escapeHtml(form.evaluationDate)}</strong></td>
        <td><span>评价等级</span><strong>${escapeHtml(result.value.grade)}</strong></td>
      </tr></table>
      <div class="overview">综合得分 <b>${result.value.total.toFixed(2)}</b> / 100<span class="grade">最终等级：${escapeHtml(result.value.grade)}</span></div>
      <p class="conclusion"><strong>评价结论：</strong>${escapeHtml(result.value.conclusion)}</p>
      <table class="report-table">
        <colgroup><col style="width:14%"><col style="width:18%"><col style="width:6%"><col style="width:49%"><col style="width:13%"></colgroup>
        <thead><tr><th>一级指标</th><th>二级指标</th><th>序号</th><th>三级指标</th><th>得分</th></tr></thead>
        <tbody>${detailRows}</tbody>
      </table>
      <div class="report-footer">生成时间：${new Date().toLocaleString('zh-CN')}</div>
    </body></html>`
    const safeCompanyName = String(currentEnterprise.value?.enterpriseName || '企业').replace(/[\\/:*?"<>|]/g, '')
    const url = URL.createObjectURL(new Blob(['\ufeff' + content], { type: 'application/msword;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${safeCompanyName}-企业社会责任法治评价报告.doc`
    link.click()
    URL.revokeObjectURL(url)
  })
}

function resetAssessment() {
  Object.keys(scoreInputs).forEach(key => { scoreInputs[key] = '0' })
  Object.keys(scoreErrors).forEach(key => delete scoreErrors[key])
}

onMounted(() => {
  loadIndustryOptions()
  loadEnterprises()
})
</script>

<style scoped>
.enterprise-option-code {
  margin-left: 12px;
  color: #89949b;
  font-size: 12px;
}
.mb16 { margin-bottom: 16px; }
.primary-grid { align-items: stretch; }
.score-card {
  min-height: 156px;
  margin-bottom: 16px;
  border: 1px solid #e4eaee;
  border-radius: 8px;
  background: linear-gradient(145deg, #ffffff, #f8fafb);
  cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}
.score-card:hover {
  transform: translateY(-2px);
  border-color: #b8ccd9;
  box-shadow: 0 10px 24px rgba(66, 111, 143, 0.1);
}
.score-card:focus-visible {
  outline: 3px solid rgba(66, 111, 143, 0.22);
  outline-offset: 2px;
}
.score-card :deep(.el-card__body) { height: 100%; padding: 18px 20px; }
.score-card-head { display: flex; align-items: center; gap: 9px; }
.score-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 7px;
  background: #eaf0f5;
  color: #426f8f;
  font-size: 12px;
  font-weight: 700;
}
.score-name { color: #2e3e47; font-size: 15px; font-weight: 600; }
.score-weight { margin-left: auto; padding: 2px 7px; border-radius: 10px; background: #fbf2e8; color: #a87742; font-size: 11px; font-weight: 600; }
.score-row { margin: 14px 0 10px; color: #2e3e47; }
.score-row strong { font-size: 28px; font-weight: 700; font-variant-numeric: tabular-nums; }
.score-row small { margin-left: 4px; color: #8a949b; font-size: 12px; }
.score-foot { display: flex; justify-content: space-between; gap: 12px; margin-top: 10px; color: #89949b; font-size: 11px; }
.scoring-card { border: 1px solid #e4eaee; border-radius: 8px; }
.card-header { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
.card-header h2 { margin: 0; color: #2e3e47; font-size: 17px; }
.card-header p { margin: 5px 0 0; color: #8a949b; font-size: 12px; }
.total-summary { flex: none; color: #5e6c75; font-size: 13px; }
.primary-section { padding: 22px 0; border-top: 1px solid #eef1f3; scroll-margin-top: 100px; }
.primary-section:first-of-type { border-top: 0; padding-top: 8px; }
.primary-section-header { display: flex; align-items: center; justify-content: space-between; gap: 24px; margin-bottom: 14px; }
.section-title { display: flex; align-items: center; gap: 12px; }
.section-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  flex: none;
  border-radius: 9px;
  background: #426f8f;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
}
.section-title h3 { margin: 0; color: #2e3e47; font-size: 18px; }
.section-title p { margin: 4px 0 0; color: #8a949b; font-size: 12px; }
.section-score { display: flex; align-items: baseline; gap: 8px; }
.section-score strong { color: #426f8f; font-size: 24px; font-variant-numeric: tabular-nums; }
.section-score span { color: #8a949b; font-size: 12px; }
.secondary-cell {
  display: flex;
  flex-direction: column;
  gap: 5px;
  user-select: none;
}
.secondary-cell strong { color: #2e3e47; font-size: 14px; }
.secondary-cell span { color: #8a949b; font-size: 11px; }
.primary-section :deep(.el-table) {
  --el-table-row-hover-bg-color: transparent;
}
.score-input-wrap { width: 100%; }
.score-input { width: 100%; }
.score-input.is-invalid :deep(.el-input__wrapper) { box-shadow: 0 0 0 1px #b85250 inset; }
.score-error { margin-top: 4px; color: #b85250; font-size: 11px; line-height: 1.4; text-align: left; }
.primary-section :deep(.el-table__header th) { background: #f4f7f9 !important; }
.result-card { margin-top: 16px; }
.actions { margin-top: 18px; text-align: right; }
</style>
