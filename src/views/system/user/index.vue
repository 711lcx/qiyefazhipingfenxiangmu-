<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="用户名称" prop="userName">
        <el-input v-model="queryParams.userName" placeholder="请输入用户名称" clearable style="width: 240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="手机号码" prop="phonenumber">
        <el-input v-model="queryParams.phonenumber" placeholder="请输入手机号码" clearable style="width: 240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="用户状态" clearable style="width: 240px">
          <el-option v-for="dict in sys_normal_disable" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['system:user:add']">新增</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="userList">
      <el-table-column label="用户编号" align="center" prop="userId" />
      <el-table-column label="用户名称" align="center" prop="userName" :show-overflow-tooltip="true" />
      <el-table-column label="用户昵称" align="center" prop="nickName" :show-overflow-tooltip="true" />
      <el-table-column label="手机号码" align="center" prop="phonenumber" width="120" />
      <el-table-column label="状态" align="center" width="90">
        <template #default="scope">
          <el-tag :type="scope.row.status === '0' ? 'success' : 'info'">{{ scope.row.status === '0' ? '正常' : '停用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="160">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="640px" append-to-body>
      <el-form :model="form" :rules="rules" ref="userRef" label-width="90px">
        <el-form-item label="用户名称" prop="userName">
          <el-input v-model="form.userName" placeholder="请输入用户名称" maxlength="30" />
        </el-form-item>
        <el-form-item label="用户昵称" prop="nickName">
          <el-input v-model="form.nickName" placeholder="请输入用户昵称" maxlength="30" />
        </el-form-item>
        <el-form-item label="账号类型" prop="userType">
          <el-radio-group v-model="form.userType">
            <el-radio label="ENTERPRISE">企业用户</el-radio>
            <el-radio label="EXPERT">专家</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="初始密码">
          <div class="default-password-note">默认密码为 123456</div>
        </el-form-item>
        <template v-if="form.userType === 'ENTERPRISE'">
          <el-form-item label="企业绑定">
            <div class="enterprise-binding-list">
              <div v-for="(item, index) in form.enterprises" :key="index" class="enterprise-binding-row">
                <el-radio-group v-model="item.mode" class="binding-mode">
                  <el-radio label="existing">选择已有企业</el-radio>
                  <el-radio label="new">新建企业</el-radio>
                </el-radio-group>
                <el-select v-if="item.mode === 'existing'" v-model="item.enterpriseId" placeholder="请选择企业" style="width: 100%">
                  <el-option v-for="enterprise in enterpriseOptions" :key="enterprise.enterpriseId" :label="enterprise.enterpriseName" :value="enterprise.enterpriseId" />
                </el-select>
                <template v-else>
                  <el-input v-model="item.enterpriseName" placeholder="请输入企业名称" maxlength="100" />
                  <el-input v-model="item.socialCreditCode" placeholder="请输入 18 位社会信用代码" maxlength="18" />
                </template>
                <el-button type="danger" link :disabled="form.enterprises.length === 1" @click="removeEnterpriseBinding(index)">删除</el-button>
              </div>
              <el-button type="primary" link icon="Plus" @click="addEnterpriseBinding">添加绑定企业</el-button>
            </div>
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.enterprise-binding-list { width: 100%; }
.enterprise-binding-row { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 10px; }
.binding-mode { display: flex; flex: none; }
.enterprise-binding-row > .el-select,
.enterprise-binding-row > .el-input { flex: 1; }
.enterprise-binding-row :deep(.el-form-item) { margin-bottom: 0; }
.default-password-note {
  width: 100%;
  padding: 7px 12px;
  border-radius: 6px;
  background: #f4f7f9;
  color: #606b73;
  font-size: 13px;
  line-height: 1.5;
}
</style>

<script setup name="User">
import { listUser, addUser } from "@/api/system/user";
import { listEnterprise } from "@/api/evaluation/enterprise";

const { proxy } = getCurrentInstance();
const { sys_normal_disable } = proxy.useDict("sys_normal_disable");

const userList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");
const enterpriseOptions = ref([]);

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    userName: undefined,
    phonenumber: undefined,
    status: undefined
  },
  rules: {
    userName: [{ required: true, message: "用户名称不能为空", trigger: "blur" }, { min: 2, max: 20, message: "用户名称长度必须介于 2 和 20 之间", trigger: "blur" }],
    nickName: [{ required: true, message: "用户昵称不能为空", trigger: "blur" }],
    userType: [{ required: true, message: "请选择账号类型", trigger: "change" }]
  }
});

const { queryParams, form, rules } = toRefs(data);

function loadEnterpriseOptions() {
  return listEnterprise({ pageNum: 1, pageSize: 100 }).then(response => {
    enterpriseOptions.value = (response.rows || response.data || []).map(item => ({
      enterpriseId: item.enterpriseId ?? item.companyId ?? item.id,
      enterpriseName: item.enterpriseName ?? item.companyName ?? item.name
    })).filter(item => item.enterpriseId);
  });
}

function getList() {
  loading.value = true;
  listUser(queryParams.value).then(res => {
    loading.value = false;
    userList.value = res.rows;
    total.value = res.total;
  });
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function resetQuery() {
  proxy.resetForm("queryRef");
  handleQuery();
}

function reset() {
  form.value = {
    userName: undefined,
    nickName: undefined,
    userType: "ENTERPRISE",
    enterprises: [
      { mode: "existing", enterpriseId: undefined, enterpriseName: "", socialCreditCode: "" }
    ]
  };
  proxy.resetForm("userRef");
}

function cancel() {
  open.value = false;
  reset();
}

function handleAdd() {
  reset();
  loadEnterpriseOptions().then(() => {
    open.value = true;
    title.value = "添加用户";
  });
}

function addEnterpriseBinding() {
  form.value.enterprises.push({
    mode: "existing",
    enterpriseId: undefined,
    enterpriseName: "",
    socialCreditCode: ""
  });
}

function removeEnterpriseBinding(index) {
  if (form.value.enterprises.length <= 1) return;
  form.value.enterprises.splice(index, 1);
}

function validateEnterpriseBindings() {
  if (form.value.userType !== "ENTERPRISE") return true;
  if (!form.value.enterprises.length) {
    proxy.$modal.msgError("请至少绑定一家企业");
    return false;
  }
  for (const item of form.value.enterprises) {
    if (item.mode === "existing" && !item.enterpriseId) {
      proxy.$modal.msgError("请选择已绑定的企业");
      return false;
    }
    if (item.mode === "new") {
      if (!item.enterpriseName) {
        proxy.$modal.msgError("请输入企业名称");
        return false;
      }
      if (!/^[0-9A-Z]{18}$/i.test(item.socialCreditCode || "")) {
        proxy.$modal.msgError("社会信用代码必须为 18 位");
        return false;
      }
    }
  }
  return true;
}

function buildPayload() {
  const payload = {
    userName: form.value.userName,
    nickName: form.value.nickName,
    userType: form.value.userType
  };
  if (form.value.userType === "ENTERPRISE") {
    payload.enterprises = form.value.enterprises.map(item => {
      if (item.mode === "existing") return { enterpriseId: item.enterpriseId };
      return { enterpriseName: item.enterpriseName, socialCreditCode: item.socialCreditCode };
    });
  }
  return payload;
}

function submitForm() {
  proxy.$refs["userRef"].validate(valid => {
    if (!valid) return;
    if (!validateEnterpriseBindings()) return;
    addUser(buildPayload()).then(() => {
      proxy.$modal.msgSuccess("新增成功");
      open.value = false;
      getList();
    });
  });
}

getList();
</script>
