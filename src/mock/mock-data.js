/**
 * “双碳”目标下企业社会责任的法治评价系统本地 Mock 数据
 */

export const users = [
  { userId: 1, deptId: 101, userName: 'admin', nickName: '系统管理员', email: 'admin@example.com', phonenumber: '13800000000', sex: '0', status: '0', dept: { deptId: 101, deptName: '评价业务部' }, createTime: '2026-10-01 09:00:00' },
  { userId: 2, deptId: 103, userName: 'expert', nickName: '评价专家', email: 'expert@example.com', phonenumber: '13800000001', sex: '0', status: '0', companyId: null, companyName: null, dept: { deptId: 103, deptName: '专家管理部' }, createTime: '2026-10-02 09:00:00' },
  { userId: 3, deptId: 102, userName: 'enterprise', nickName: '企业用户', email: 'enterprise@example.com', phonenumber: '13800000002', sex: '0', status: '0', companyId: '', companyName: '', dept: { deptId: 102, deptName: '企业服务部' }, createTime: '2026-10-03 09:00:00' }
]

export const roles = [
  { roleId: 1, roleName: '管理员', roleKey: 'admin', roleSort: 1, status: '0', createTime: '2026-10-01 09:00:00', dataScope: '1' },
  { roleId: 2, roleName: '专家用户', roleKey: 'expert', roleSort: 2, status: '0', createTime: '2026-10-01 09:10:00', dataScope: '1' },
  { roleId: 3, roleName: '企业用户', roleKey: 'enterprise', roleSort: 3, status: '0', createTime: '2026-10-01 09:20:00', dataScope: '5' }
]

export const dictMap = {
  sys_user_sex: [{ dictLabel: '男', dictValue: '0' }, { dictLabel: '女', dictValue: '1' }, { dictLabel: '未知', dictValue: '2' }],
  sys_normal_disable: [{ dictLabel: '正常', dictValue: '0' }, { dictLabel: '停用', dictValue: '1' }],
  sys_show_hide: [{ dictLabel: '显示', dictValue: '0' }, { dictLabel: '隐藏', dictValue: '1' }]
}

export const evaluationRecords = [
  { recordId: 1, companyId: '1001', companyName: '示例企业甲', industry: 'manufacturing', industryName: '制造业', evaluationType: '企业社会责任法治评价', evaluationPeriod: '2026年度', evaluationDate: '2026-10-10', score: 92.5, grade: '优秀', status: '1', remark: '评价材料完整' },
  { recordId: 2, companyId: '1002', companyName: '示例企业乙', industry: 'construction', industryName: '建筑业', evaluationType: '企业社会责任法治评价', evaluationPeriod: '2026年度', evaluationDate: '2026-10-18', score: 78, grade: '基本达标', status: '1', remark: '建议加强供应链合规管理' },
  { recordId: 3, companyId: '1003', companyName: '示例企业丙', industry: 'logistics', industryName: '物流业', evaluationType: '企业社会责任法治评价', evaluationPeriod: '2026年度', evaluationDate: undefined, score: undefined, grade: undefined, status: '0', remark: '' }
]

export const deptTree = [
  { id: 100, label: '评价管理中心', children: [
    { id: 101, label: '评价业务部' },
    { id: 102, label: '企业服务部' },
    { id: 103, label: '专家管理部' }
  ] }
]

export const menuTree = [
  { id: 4, label: '法治评价', children: [
    { id: 401, label: '开展评价' },
    { id: 402, label: '评分记录' },
    { id: 403, label: '评分分析' }
  ] },
  { id: 1, label: '系统管理', children: [
    { id: 100, label: '用户管理' },
    { id: 101, label: '角色管理' }
  ] }
]

export const mockAccounts = {
  admin: {
    user: {
      userId: 1,
      userName: 'admin',
      nickName: '系统管理员',
      avatar: '',
      phonenumber: '13800000000',
      email: 'admin@example.com',
      sex: '0',
      companyId: null,
      companyName: null,
      socialCreditCode: '',
      industry: '',
      industryName: '',
      dept: { deptId: 101, deptName: '评价业务部' }
    },
    roles: ['admin'],
    permissions: ['*:*:*']
  },
  expert: {
    user: {
      userId: 2,
      userName: 'expert',
      nickName: '评价专家',
      avatar: '',
      phonenumber: '13800000001',
      email: 'expert@example.com',
      sex: '0',
      companyId: null,
      companyName: null,
      socialCreditCode: '',
      industry: '',
      industryName: '',
      dept: { deptId: 103, deptName: '专家管理部' }
    },
    roles: ['expert'],
    permissions: [
      'evaluation:record:list',
      'evaluation:record:query',
      'evaluation:record:add',
      'evaluation:record:edit',
      'evaluation:record:remove',
      'evaluation:analysis:query'
    ]
  },
  enterprise: {
    user: {
      userId: 3,
      userName: 'enterprise',
      nickName: '企业用户',
      avatar: '',
      phonenumber: '13800000002',
      email: 'enterprise@example.com',
      sex: '0',
      companyId: '',
      companyName: '',
      socialCreditCode: '',
      industry: '',
      industryName: '',
      dept: { deptId: 102, deptName: '企业服务部' }
    },
    roles: ['enterprise'],
    permissions: [
      'evaluation:record:list',
      'evaluation:record:query',
      'evaluation:record:add',
      'evaluation:record:edit',
      'evaluation:analysis:query'
    ]
  }
}
