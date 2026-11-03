/**
 * “双碳”目标下企业社会责任的法治评价系统本地 Mock 数据
 */

export const users = [
  { userId: 1, deptId: 101, userName: 'admin', nickName: '系统管理员', email: 'admin@example.com', phonenumber: '13800000000', sex: '0', status: '0', dept: { deptId: 101, deptName: '评价业务部' }, createTime: '2026-10-01 09:00:00' },
  { userId: 2, deptId: 103, userName: 'expert', nickName: '评价专家', email: 'expert@example.com', phonenumber: '13800000001', sex: '0', status: '0', dept: { deptId: 103, deptName: '专家管理部' }, createTime: '2026-10-02 09:00:00' },
  { userId: 3, deptId: 102, userName: 'enterprise', nickName: '企业用户', email: 'enterprise@example.com', phonenumber: '13800000002', sex: '0', status: '0', dept: { deptId: 102, deptName: '企业服务部' }, createTime: '2026-10-03 09:00:00' }
]

export const roles = [
  { roleId: 1, roleName: '管理员', roleKey: 'admin', roleSort: 1, status: '0', createTime: '2026-10-01 09:00:00', dataScope: '1' },
  { roleId: 2, roleName: '专家用户', roleKey: 'expert', roleSort: 2, status: '0', createTime: '2026-10-01 09:10:00', dataScope: '1' },
  { roleId: 3, roleName: '企业用户', roleKey: 'enterprise', roleSort: 3, status: '0', createTime: '2026-10-01 09:20:00', dataScope: '5' }
]

export const menus = [
  { menuId: 4, menuName: '法治评价', parent: 0, orderNum: 1, path: '/evaluation', component: 'Layout', menuType: 'M', visible: '0', status: '0', icon: 'guide', perms: '', children: [] },
  { menuId: 401, menuName: '开展评价', parent: 4, orderNum: 1, path: 'assessment', component: 'evaluation/assessment/index', menuType: 'C', visible: '0', status: '0', icon: 'edit', perms: 'evaluation:assessment:list' },
  { menuId: 402, menuName: '评分记录', parent: 4, orderNum: 2, path: 'record', component: 'evaluation/record/index', menuType: 'C', visible: '0', status: '0', icon: 'list', perms: 'evaluation:record:list' },
  { menuId: 403, menuName: '评分分析', parent: 4, orderNum: 3, path: 'analysis', component: 'evaluation/analysis/index', menuType: 'C', visible: '0', status: '0', icon: 'chart', perms: 'evaluation:analysis:list' },
  { menuId: 1, menuName: '系统管理', parent: 0, orderNum: 2, path: '/system', component: 'Layout', menuType: 'M', visible: '0', status: '0', icon: 'system', perms: '', children: [] },
  { menuId: 100, menuName: '用户管理', parent: 1, orderNum: 1, path: 'user', component: 'system/user/index', menuType: 'C', visible: '0', status: '0', icon: 'user', perms: 'system:user:list' },
  { menuId: 101, menuName: '角色管理', parent: 1, orderNum: 2, path: 'role', component: 'system/role/index', menuType: 'C', visible: '0', status: '0', icon: 'peoples', perms: 'system:role:list' },
  { menuId: 102, menuName: '菜单管理', parent: 1, orderNum: 3, path: 'menu', component: 'system/menu/index', menuType: 'C', visible: '0', status: '0', icon: 'tree-table', perms: 'system:menu:list' },
  { menuId: 103, menuName: '部门管理', parent: 1, orderNum: 4, path: 'dept', component: 'system/dept/index', menuType: 'C', visible: '0', status: '0', icon: 'tree', perms: 'system:dept:list' },
  { menuId: 105, menuName: '字典管理', parent: 1, orderNum: 5, path: 'dict', component: 'system/dict/index', menuType: 'C', visible: '0', status: '0', icon: 'dict', perms: 'system:dict:list' }
]

export const depts = [
  { deptId: 100, parentId: 0, deptName: '评价管理中心', orderNum: 0, leader: '管理员', phone: '13800000000', status: '0', children: [
    { deptId: 101, parentId: 100, deptName: '评价业务部', orderNum: 1, leader: '管理员', phone: '13800000000', status: '0' },
    { deptId: 102, parentId: 100, deptName: '企业服务部', orderNum: 2, leader: '管理员', phone: '13800000002', status: '0' },
    { deptId: 103, parentId: 100, deptName: '专家管理部', orderNum: 3, leader: '管理员', phone: '13800000001', status: '0' }
  ] }
]

export const dictTypes = [
  { dictId: 1, dictName: '用户性别', dictType: 'sys_user_sex', status: '0', remark: '用户性别列表', createTime: '2026-10-01 09:00:00' },
  { dictId: 2, dictName: '菜单状态', dictType: 'sys_show_hide', status: '0', remark: '菜单显示状态', createTime: '2026-10-01 09:00:00' },
  { dictId: 3, dictName: '系统开关', dictType: 'sys_normal_disable', status: '0', remark: '通用启用与停用状态', createTime: '2026-10-01 09:00:00' }
]

export const dictData = [
  { dictCode: 1, dictSort: 1, dictLabel: '男', dictValue: '0', dictType: 'sys_user_sex', status: '0' },
  { dictCode: 2, dictSort: 2, dictLabel: '女', dictValue: '1', dictType: 'sys_user_sex', status: '0' },
  { dictCode: 3, dictSort: 3, dictLabel: '未知', dictValue: '2', dictType: 'sys_user_sex', status: '0' },
  { dictCode: 4, dictSort: 1, dictLabel: '显示', dictValue: '0', dictType: 'sys_show_hide', status: '0' },
  { dictCode: 5, dictSort: 2, dictLabel: '隐藏', dictValue: '1', dictType: 'sys_show_hide', status: '0' },
  { dictCode: 6, dictSort: 1, dictLabel: '正常', dictValue: '0', dictType: 'sys_normal_disable', status: '0' },
  { dictCode: 7, dictSort: 2, dictLabel: '停用', dictValue: '1', dictType: 'sys_normal_disable', status: '0' }
]

export const dictMap = {
  sys_user_sex: [{ dictLabel: '男', dictValue: '0' }, { dictLabel: '女', dictValue: '1' }, { dictLabel: '未知', dictValue: '2' }],
  sys_normal_disable: [{ dictLabel: '正常', dictValue: '0' }, { dictLabel: '停用', dictValue: '1' }],
  sys_show_hide: [{ dictLabel: '显示', dictValue: '0' }, { dictLabel: '隐藏', dictValue: '1' }]
}

export const evaluationRecords = [
  { recordId: 1, companyName: '示例企业甲', evaluationType: '企业社会责任法治评价', evaluationPeriod: '2026年度', evaluationDate: '2026-10-10', score: 92.5, grade: '优秀', status: '1', remark: '评价材料完整' },
  { recordId: 2, companyName: '示例企业乙', evaluationType: '企业社会责任法治评价', evaluationPeriod: '2026年度', evaluationDate: '2026-10-18', score: 78, grade: '达标', status: '1', remark: '建议加强供应链合规管理' },
  { recordId: 3, companyName: '示例企业丙', evaluationType: '企业社会责任法治评价', evaluationPeriod: '2026年度', evaluationDate: undefined, score: undefined, grade: undefined, status: '0', remark: '' }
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
    { id: 101, label: '角色管理' },
    { id: 102, label: '菜单管理' },
    { id: 103, label: '部门管理' },
    { id: 105, label: '字典管理' }
  ] }
]
