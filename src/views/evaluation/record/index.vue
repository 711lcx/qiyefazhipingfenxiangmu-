<template>
  <div class="app-container">
    <el-form ref="queryRef" :model="queryParams" :inline="true" v-show="showSearch">
      <el-form-item label="企业名称" prop="companyName">
        <el-input v-model="queryParams.companyName" :disabled="isEnterprise" placeholder="请输入企业名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="评价状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 200px">
          <el-option label="待评价" value="0" />
          <el-option label="已完成" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['evaluation:record:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain icon="Edit" :disabled="single" @click="handleUpdate()" v-hasPermi="['evaluation:record:edit']">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete()" v-hasPermi="['evaluation:record:remove']">删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="recordList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="编号" prop="recordId" width="80" align="center" />
      <el-table-column label="企业名称" prop="companyName" min-width="180" show-overflow-tooltip />
      <el-table-column label="评价类型" prop="evaluationType" min-width="150" />
      <el-table-column label="评价周期" prop="evaluationPeriod" width="120" align="center" />
      <el-table-column label="得分" prop="score" width="100" align="center" />
      <el-table-column label="评价等级" prop="grade" width="100" align="center" />
      <el-table-column label="状态" prop="status" width="100" align="center">
        <template #default="scope">
          <el-tag :type="scope.row.status === '1' ? 'success' : 'warning'">{{ scope.row.status === '1' ? '已完成' : '待评价' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="评价日期" prop="evaluationDate" width="110" align="center" />
      <el-table-column label="操作" align="center" width="150" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['evaluation:record:edit']">修改</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['evaluation:record:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog v-model="open" :title="title" width="680px" append-to-body>
      <el-form ref="recordRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="企业名称" prop="companyName"><el-input v-model="form.companyName" :disabled="isEnterprise" placeholder="请输入企业名称" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="评价类型" prop="evaluationType"><el-input v-model="form.evaluationType" placeholder="如：年度综合评价" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="评价周期" prop="evaluationPeriod"><el-input v-model="form.evaluationPeriod" placeholder="如：2026年度" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="评价日期" prop="evaluationDate"><el-date-picker v-model="form.evaluationDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择日期" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="得分" prop="score"><el-input-number v-model="form.score" :min="0" :max="100" :precision="1" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="评价等级" prop="grade"><el-select v-model="form.grade" placeholder="请选择等级" style="width: 100%"><el-option label="优秀" value="优秀" /><el-option label="良好" value="良好" /><el-option label="合格" value="合格" /><el-option label="不合格" value="不合格" /></el-select></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="评价状态" prop="status"><el-radio-group v-model="form.status"><el-radio label="0">待评价</el-radio><el-radio label="1">已完成</el-radio></el-radio-group></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="备注" prop="remark"><el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="submitForm">确定</el-button>
        <el-button @click="cancel">取消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="EvaluationRecord">
import { addEvaluationRecord, delEvaluationRecord, getEvaluationRecord, listEvaluationRecord, updateEvaluationRecord } from '@/api/evaluation/record'
import useUserStore from '@/store/modules/user'

const { proxy } = getCurrentInstance()
const userStore = useUserStore()
const isEnterprise = computed(() => userStore.isEnterprise)
const recordList = ref([])
const loading = ref(true)
const showSearch = ref(true)
const open = ref(false)
const title = ref('')
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    companyName: userStore.isEnterprise ? userStore.companyName : undefined,
    status: undefined
  },
  rules: {
    companyName: [{ required: true, message: '企业名称不能为空', trigger: 'blur' }],
    evaluationType: [{ required: true, message: '评价类型不能为空', trigger: 'blur' }],
    evaluationPeriod: [{ required: true, message: '评价周期不能为空', trigger: 'blur' }],
    score: [{ required: true, message: '得分不能为空', trigger: 'change' }],
    grade: [{ required: true, message: '评价等级不能为空', trigger: 'change' }]
  }
})
const { form, queryParams, rules } = toRefs(data)

function getList() {
  loading.value = true
  if (isEnterprise.value && !userStore.companyName) {
    recordList.value = []
    total.value = 0
    loading.value = false
    return
  }
  const params = { ...queryParams.value }
  if (isEnterprise.value) {
    params.companyName = userStore.companyName
  }
  listEvaluationRecord(params).then(response => {
    recordList.value = response.rows
    total.value = response.total
  }).finally(() => { loading.value = false })
}

function reset() {
  form.value = {
    recordId: undefined,
    companyId: isEnterprise.value ? userStore.companyId : undefined,
    companyName: isEnterprise.value ? userStore.companyName : undefined,
    evaluationType: undefined,
    evaluationPeriod: undefined,
    evaluationDate: undefined,
    score: undefined,
    grade: undefined,
    status: '0',
    remark: undefined
  }
  proxy.resetForm('recordRef')
}

function cancel() { open.value = false; reset() }
function handleQuery() { queryParams.value.pageNum = 1; getList() }
function resetQuery() { proxy.resetForm('queryRef'); handleQuery() }
function handleSelectionChange(selection) { ids.value = selection.map(item => item.recordId); single.value = selection.length !== 1; multiple.value = !selection.length }
function handleAdd() { reset(); open.value = true; title.value = '新增评分记录' }

function handleUpdate(row) {
  reset()
  getEvaluationRecord(row?.recordId || ids.value).then(response => {
    if (isEnterprise.value && response.data?.companyName !== userStore.companyName) {
      proxy.$modal.msgError('只能修改本企业的评价记录')
      return
    }
    form.value = response.data
    open.value = true
    title.value = '修改评分记录'
  })
}

function submitForm() {
  proxy.$refs.recordRef.validate(valid => {
    if (!valid) return
    if (isEnterprise.value) {
      if (!userStore.companyName) {
        proxy.$modal.msgError('当前账号未绑定企业，无法保存评价记录')
        return
      }
      form.value.companyId = userStore.companyId
      form.value.companyName = userStore.companyName
    }
    const request = form.value.recordId === undefined ? addEvaluationRecord(form.value) : updateEvaluationRecord(form.value)
    request.then(() => { proxy.$modal.msgSuccess(form.value.recordId === undefined ? '新增成功' : '修改成功'); open.value = false; getList() })
  })
}

function handleDelete(row) {
  if (isEnterprise.value) {
    proxy.$modal.msgWarning('企业用户不能删除评价记录')
    return
  }
  const recordIds = row?.recordId || ids.value
  proxy.$modal.confirm(`是否确认删除评分记录编号为“${recordIds}”的数据项？`).then(() => delEvaluationRecord(recordIds)).then(() => {
    proxy.$modal.msgSuccess('删除成功')
    getList()
  }).catch(() => {})
}

getList()
</script>
