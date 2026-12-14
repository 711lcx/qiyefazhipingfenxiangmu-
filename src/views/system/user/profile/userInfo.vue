<template>
  <el-form ref="userRef" :model="form" :rules="rules" label-width="80px">
    <el-form-item label="用户昵称" prop="nickName">
      <el-input v-model="form.nickName" maxlength="30" />
    </el-form-item>
    <el-form-item label="手机号码" prop="phonenumber">
      <el-input v-model="form.phonenumber" maxlength="11" />
    </el-form-item>
    <el-form-item label="邮箱" prop="email">
      <el-input v-model="form.email" maxlength="50" />
    </el-form-item>
    <el-form-item label="性别">
      <el-radio-group v-model="form.sex">
        <el-radio label="0">男</el-radio>
        <el-radio label="1">女</el-radio>
      </el-radio-group>
    </el-form-item>

    <template v-if="isEnterprise">
      <div class="enterprise-section-header">
        <span>企业信息</span>
        <el-button type="primary" link icon="Plus" @click="openAddEnterprise">添加企业</el-button>
      </div>
      <template v-if="enterpriseOptions.length">
        <el-form-item label="选择企业">
          <el-select v-model="selectedEnterpriseId" placeholder="请选择企业" style="width: 100%" @change="handleEnterpriseChange">
            <el-option v-for="item in enterpriseOptions" :key="item.enterpriseId" :label="item.enterpriseName" :value="item.enterpriseId">
              <div class="enterprise-option">
                <span>{{ item.enterpriseName }}</span>
                <small>{{ item.socialCreditCode }}</small>
              </div>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="社会信用代码">
          <el-input :model-value="currentEnterprise?.socialCreditCode || ''" disabled placeholder="请选择企业后显示" />
        </el-form-item>
      </template>
      <el-form-item v-else>
        <span class="enterprise-empty">暂无企业，请点击右上角“添加企业”</span>
      </el-form-item>
    </template>

    <el-form-item>
      <el-button type="primary" @click="submit">保存</el-button>
      <el-button type="danger" @click="close">关闭</el-button>
    </el-form-item>
  </el-form>

  <el-dialog v-model="enterpriseDialog.open" title="添加企业" width="480px" append-to-body>
    <el-form ref="enterpriseFormRef" :model="enterpriseForm" :rules="enterpriseRules" label-width="90px">
      <el-form-item label="企业名称" prop="enterpriseName">
        <el-input v-model="enterpriseForm.enterpriseName" maxlength="100" placeholder="请输入企业名称" />
      </el-form-item>
      <el-form-item label="社会信用代码" prop="socialCreditCode">
        <el-input v-model="enterpriseForm.socialCreditCode" maxlength="30" placeholder="请输入社会信用代码" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="enterpriseDialog.open = false">取消</el-button>
      <el-button type="primary" :loading="enterpriseDialog.loading" @click="submitEnterprise">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { updateUserProfile } from "@/api/system/user";
import { addEnterprise, listEnterprise } from "@/api/evaluation/enterprise";
import useUserStore from '@/store/modules/user';

const props = defineProps({
  user: {
    type: Object
  }
});

const { proxy } = getCurrentInstance();
const userStore = useUserStore();
const isEnterprise = computed(() => userStore.isEnterprise);

const enterpriseOptions = ref([]);
const selectedEnterpriseId = ref('');
const currentEnterprise = computed(() => enterpriseOptions.value.find(item => String(item.enterpriseId) === String(selectedEnterpriseId.value)));

const enterpriseDialog = reactive({
  open: false,
  loading: false
});
const enterpriseForm = reactive({
  enterpriseName: '',
  socialCreditCode: ''
});
const enterpriseRules = {
  enterpriseName: [{ required: true, message: "企业名称不能为空", trigger: "blur" }],
  socialCreditCode: [{ required: true, message: "社会信用代码不能为空", trigger: "blur" }]
};

const form = ref({});
const rules = ref({
  nickName: [{ required: true, message: "用户昵称不能为空", trigger: "blur" }],
  email: [{ required: true, message: "邮箱地址不能为空", trigger: "blur" }, { type: "email", message: "请输入正确的邮箱地址", trigger: ["blur", "change"] }],
  phonenumber: [{ required: true, message: "手机号码不能为空", trigger: "blur" }, { pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/, message: "请输入正确的手机号码", trigger: "blur" }]
});

function normalizeEnterpriseList(list) {
  return (list || []).map(item => ({
    enterpriseId: item.enterpriseId ?? item.companyId ?? item.id,
    enterpriseName: item.enterpriseName ?? item.companyName ?? item.name,
    socialCreditCode: item.socialCreditCode || ''
  })).filter(item => item.enterpriseId);
}

function applySelectedEnterprise() {
  const item = currentEnterprise.value;
  if (!item) return;
  props.user.enterpriseId = item.enterpriseId;
  props.user.companyName = item.enterpriseName;
  props.user.socialCreditCode = item.socialCreditCode;
  userStore.companyId = item.enterpriseId;
  userStore.companyName = item.enterpriseName;
  userStore.socialCreditCode = item.socialCreditCode;
}

function loadEnterprises() {
  if (!isEnterprise.value) return Promise.resolve();
  return listEnterprise({ pageNum: 1, pageSize: 100 }).then(response => {
    const list = normalizeEnterpriseList(response.rows || response.data);
    enterpriseOptions.value = list;
    const preferredId = props.user.enterpriseId || userStore.companyId;
    const selected = list.find(item => String(item.enterpriseId) === String(preferredId)) || list[0];
    if (selected) {
      selectedEnterpriseId.value = selected.enterpriseId;
      applySelectedEnterprise();
    }
  });
}

function handleEnterpriseChange() {
  applySelectedEnterprise();
}

function openAddEnterprise() {
  enterpriseForm.enterpriseName = '';
  enterpriseForm.socialCreditCode = '';
  enterpriseDialog.open = true;
}

function submitEnterprise() {
  proxy.$refs.enterpriseFormRef.validate(valid => {
    if (!valid) return;
    enterpriseDialog.loading = true;
    addEnterprise({
      enterpriseName: enterpriseForm.enterpriseName,
      socialCreditCode: enterpriseForm.socialCreditCode
    }).then(response => {
      const created = response.data || {};
      return loadEnterprises().then(() => {
        const newEnterprise = enterpriseOptions.value.find(item => {
          return String(item.enterpriseId) === String(created.enterpriseId) || item.socialCreditCode === enterpriseForm.socialCreditCode;
        });
        if (newEnterprise) {
          selectedEnterpriseId.value = newEnterprise.enterpriseId;
          applySelectedEnterprise();
        }
        enterpriseDialog.open = false;
        proxy.$modal.msgSuccess("添加企业成功");
      });
    }).finally(() => {
      enterpriseDialog.loading = false;
    });
  });
}

function submit() {
  proxy.$refs.userRef.validate(valid => {
    if (valid) {
      const payload = {
        nickName: form.value.nickName,
        phonenumber: form.value.phonenumber,
        email: form.value.email,
        sex: form.value.sex
      };
      updateUserProfile(payload).then(response => {
        proxy.$modal.msgSuccess("修改成功");
        props.user.phonenumber = form.value.phonenumber;
        props.user.email = form.value.email;
      });
    }
  });
}

function close() {
  proxy.$tab.closePage();
}

watch(() => props.user, user => {
  if (user) {
    form.value = {
      nickName: user.nickName,
      phonenumber: user.phonenumber,
      email: user.email,
      sex: user.sex
    };
    selectedEnterpriseId.value = user.enterpriseId || userStore.companyId || '';
  }
}, { immediate: true });

onMounted(() => {
  loadEnterprises();
});
</script>

<style scoped>
.enterprise-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 20px 0 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid #ebeef5;
  color: #303133;
  font-size: 14px;
  font-weight: 600;
}

.enterprise-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
}

.enterprise-option small {
  color: #909399;
  font-size: 12px;
}

.enterprise-empty {
  color: #909399;
  font-size: 13px;
}
</style>
