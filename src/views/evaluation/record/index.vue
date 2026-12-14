<template>
  <div class="app-container">
    <el-form ref="queryRef" :model="queryParams" :inline="true" v-show="showSearch">
      <el-form-item label="企业名称" prop="enterpriseId">
        <el-select v-model="queryParams.enterpriseId" placeholder="请选择企业" clearable style="width: 220px">
          <el-option v-for="item in enterpriseOptions" :key="item.enterpriseId" :label="item.enterpriseName" :value="item.enterpriseId">
            <span>{{ item.enterpriseName }}</span>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="所属行业" prop="industry">
        <el-select v-model="queryParams.industry" placeholder="请选择行业" clearable style="width: 220px">
          <el-option v-for="item in industryOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['evaluation:record:remove']">删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="recordList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="记录ID" prop="recordId" width="90" align="center" />
      <el-table-column label="企业名称" prop="enterpriseName" min-width="180" show-overflow-tooltip />
      <el-table-column label="行业" prop="industryName" width="130" />
      <el-table-column label="综合总分" prop="totalScore" width="100" align="center" />
      <el-table-column label="等级" prop="gradeName" width="110" align="center" />
      <el-table-column label="评价日期" prop="evaluationDate" width="170" align="center" />
      <el-table-column label="操作" align="center" width="100" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="danger" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['evaluation:record:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>
</template>

<script setup name="EvaluationRecord">
import { delEvaluationRecord, listEvaluationRecord } from '@/api/evaluation/record'
import { listEnterprise } from '@/api/evaluation/enterprise'
import { listIndustry } from '@/api/evaluation/industry'
import useUserStore from '@/store/modules/user'

const { proxy } = getCurrentInstance()
const userStore = useUserStore()
const isEnterprise = computed(() => userStore.isEnterprise)
const enterpriseOptions = ref([])
const industryOptions = ref([])
const recordList = ref([])
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const multiple = ref(true)
const total = ref(0)

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  enterpriseId: userStore.companyId || undefined,
  industry: undefined
})

function normalizeEnterpriseList(list) {
  return (list || []).map(item => ({
    enterpriseId: item.enterpriseId ?? item.companyId ?? item.id,
    enterpriseName: item.enterpriseName ?? item.companyName ?? item.name,
    socialCreditCode: item.socialCreditCode || ''
  })).filter(item => item.enterpriseId);
}

function normalizeIndustryList(list) {
  return (list || []).map(item => ({
    value: String(item.industryCode || '').toUpperCase(),
    label: item.industryName || '',
    industryCode: String(item.industryCode || '').toUpperCase()
  })).filter(item => item.value && item.label);
}

function loadEnterprises() {
  return listEnterprise({ pageNum: 1, pageSize: 100 }).then(response => {
    const list = normalizeEnterpriseList(response.rows || response.data);
    enterpriseOptions.value = list;
    const preferredId = userStore.companyId || queryParams.enterpriseId;
    const selected = list.find(item => String(item.enterpriseId) === String(preferredId)) || list[0];
    if (selected && !queryParams.enterpriseId) {
      queryParams.enterpriseId = selected.enterpriseId;
    }
  });
}

function loadIndustryOptions() {
  return listIndustry().then(response => {
    const list = normalizeIndustryList(response.data || response.rows || []);
    if (list.length) industryOptions.value = list;
  });
}

function getList() {
  loading.value = true
  const params = {
    ...queryParams,
    enterpriseId: queryParams.enterpriseId || undefined,
    industryCode: industryOptions.value.find(item => item.value === queryParams.industry)?.industryCode
  }
  delete params.industry
  listEvaluationRecord(params).then(response => {
    recordList.value = response.rows
    total.value = response.total
  }).finally(() => {
    loading.value = false
  })
}

function handleQuery() {
  queryParams.pageNum = 1
  getList()
}

function resetQuery() {
  proxy.resetForm('queryRef')
  queryParams.enterpriseId = userStore.companyId || ''
  handleQuery()
}

function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.recordId)
  multiple.value = !selection.length
}

function handleDelete(row) {
  const recordIds = row?.recordId || ids.value
  proxy.$modal.confirm(`是否确认删除评分记录编号为“${recordIds}”的数据项？`).then(() => delEvaluationRecord(recordIds)).then(() => {
    proxy.$modal.msgSuccess('删除成功')
    getList()
  }).catch(() => {})
}

onMounted(() => {
  Promise.allSettled([loadEnterprises(), loadIndustryOptions()]).then(() => getList())
})
</script>

<style scoped>
.enterprise-option-code {
  margin-left: 12px;
  color: #909399;
  font-size: 12px;
}
</style>
