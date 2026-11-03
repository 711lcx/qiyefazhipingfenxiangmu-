/**
 * “双碳”目标下企业社会责任的法治评价系统本地 Mock 适配器
 * 在后端未启动时，拦截 axios 请求并返回模拟数据，便于预览前端界面。
 * 通过环境变量 VITE_APP_MOCK = 'true' 开启，关闭后不影响真实后端调用。
 */
import { users, roles, menus, depts, dictTypes, dictData, evaluationRecords, deptTree, menuTree, dictMap } from './mock-data'

// 解析出干净的 url（去掉查询参数）
function cleanUrl(config) {
  let url = config.url || ''
  return url.split('?')[0]
}

function requestBody(config) {
  return typeof config.data === 'string' ? JSON.parse(config.data) : (config.data || {})
}

// 规则表：method + 匹配函数 + 处理函数
// 返回 undefined 表示未命中，交给后续兜底处理
const rules = [
  // 登录 / 鉴权
  { m: 'get', test: u => u === '/captchaImage', handle: () => ({ code: 200, captchaEnabled: false, uuid: 'mock-uuid', img: '' }) },
  { m: 'post', test: u => u === '/login', handle: () => ({ code: 200, msg: '操作成功', token: 'mock-token-' + Date.now() }) },
  { m: 'get', test: u => u === '/getInfo', handle: () => ({
    code: 200, msg: '操作成功',
    user: { userId: 1, userName: 'admin', nickName: '系统管理员', avatar: '', phonenumber: '13800000000', email: 'admin@example.com', sex: '0', dept: { deptId: 101, deptName: '评价业务部' } },
    roles: ['admin'],
    permissions: ['*:*:*']
  }) },
  { m: 'get', test: u => u === '/getRouters', handle: () => ({ code: 200, msg: '操作成功', data: routers() }) },
  { m: 'post', test: u => u === '/logout', handle: () => ({ code: 200, msg: '操作成功' }) },

  // 系统管理 - 列表
  { m: 'get', test: u => u === '/system/user/list', handle: () => ({ code: 200, rows: users, total: users.length }) },
  { m: 'get', test: u => u === '/system/role/list', handle: () => ({ code: 200, rows: roles, total: roles.length }) },
  { m: 'get', test: u => u === '/system/menu/list', handle: () => ({ code: 200, rows: menus, total: menus.length }) },
  { m: 'get', test: u => u === '/system/dept/list', handle: () => ({ code: 200, rows: depts, total: depts.length }) },
  { m: 'get', test: u => u === '/system/dict/type/list', handle: () => ({ code: 200, rows: dictTypes, total: dictTypes.length }) },
  { m: 'get', test: u => u === '/system/dict/data/list', handle: () => ({ code: 200, rows: dictData, total: dictData.length }) },
  { m: 'get', test: u => u === '/evaluation/record/list', handle: (u, config) => {
    const { companyName, status } = config.params || {}
    const rows = evaluationRecords.filter(record => (!companyName || record.companyName.includes(companyName)) && (status === undefined || status === '' || record.status === status))
    return { code: 200, rows, total: rows.length }
  } },
  { m: 'get', test: u => u.startsWith('/evaluation/record/'), handle: u => ({ code: 200, data: evaluationRecords.find(record => record.recordId === Number(u.split('/').pop())) }) },
  { m: 'post', test: u => u === '/evaluation/record', handle: (u, config) => {
    const record = requestBody(config)
    record.recordId = Math.max(0, ...evaluationRecords.map(item => item.recordId)) + 1
    evaluationRecords.push(record)
    return { code: 200, msg: '操作成功' }
  } },
  { m: 'put', test: u => u === '/evaluation/record', handle: (u, config) => {
    const record = requestBody(config)
    const index = evaluationRecords.findIndex(item => item.recordId === record.recordId)
    if (index >= 0) evaluationRecords.splice(index, 1, record)
    return { code: 200, msg: '操作成功' }
  } },
  { m: 'delete', test: u => u.startsWith('/evaluation/record/'), handle: u => {
    const ids = u.split('/').pop().split(',').map(Number)
    ids.forEach(id => {
      const index = evaluationRecords.findIndex(record => record.recordId === id)
      if (index >= 0) evaluationRecords.splice(index, 1)
    })
    return { code: 200, msg: '操作成功' }
  } },

  // 字典数据（按类型）
  { m: 'get', test: u => u.startsWith('/system/dict/data/type/'), handle: u => {
    const type = u.split('/system/dict/data/type/')[1]
    return { code: 200, msg: '操作成功', data: dictMap[type] || [{ dictLabel: '正常', dictValue: '0', dictType: type, status: '0' }] }
  } },

  // 树结构
  { m: 'get', test: u => u === '/system/user/deptTree', handle: () => ({ code: 200, msg: '操作成功', data: deptTree }) },
  { m: 'get', test: u => u === '/system/menu/treeselect', handle: () => ({ code: 200, msg: '操作成功', data: menuTree }) },
  { m: 'get', test: u => u.startsWith('/system/menu/roleMenuTreeselect'), handle: () => ({ code: 200, msg: '操作成功', data: menuTree, checkedKeys: [] }) },
  { m: 'get', test: u => u.startsWith('/system/role/deptTree'), handle: () => ({ code: 200, msg: '操作成功', data: deptTree, checkedKeys: [] }) },

  // 个人中心
  { m: 'get', test: u => u === '/system/user/profile', handle: () => ({
    code: 200, msg: '操作成功',
    data: { userName: 'admin', nickName: '系统管理员', phonenumber: '13800000000', email: 'admin@example.com', sex: '0', avatar: '' },
    roleGroup: '管理员角色', postGroup: '技术岗位'
  }) },

  // 写操作统一返回成功
  { m: 'post', test: () => true, handle: () => ({ code: 200, msg: '操作成功' }) },
  { m: 'put', test: () => true, handle: () => ({ code: 200, msg: '操作成功' }) },
  { m: 'delete', test: () => true, handle: () => ({ code: 200, msg: '操作成功' }) }
]

// 兜底：未命中的 GET 返回空数据，避免页面报错
function fallback() {
  return { code: 200, msg: '操作成功(mock)', rows: [], total: 0, data: null }
}

// 动态菜单数据（与 views 目录对应）
function routers() {
  return [
    {
      name: 'Evaluation', path: '/evaluation', hidden: false, redirect: 'noRedirect', component: 'Layout', alwaysShow: true,
      meta: { title: '法治评价', icon: 'guide', flatten: true },
      children: [
        { path: 'assessment', name: 'EvaluationAssessment', component: 'evaluation/assessment/index', meta: { title: '开展评价', icon: 'edit', noCache: false } },
        { path: 'record', name: 'EvaluationRecord', component: 'evaluation/record/index', meta: { title: '评分记录', icon: 'list', noCache: false } },
        { path: 'analysis', name: 'EvaluationAnalysis', component: 'evaluation/analysis/index', meta: { title: '评分分析', icon: 'chart', noCache: false } }
      ]
    },
    {
      name: 'System', path: '/system', hidden: false, redirect: 'noRedirect', component: 'Layout', alwaysShow: true,
      meta: { title: '系统管理', icon: 'system' },
      children: [
        { path: 'user', name: 'User', component: 'system/user/index', meta: { title: '用户管理', icon: 'user', noCache: false } },
        { path: 'role', name: 'Role', component: 'system/role/index', meta: { title: '角色管理', icon: 'peoples', noCache: false } },
        { path: 'menu', name: 'Menu', component: 'system/menu/index', meta: { title: '菜单管理', icon: 'tree-table', noCache: false } },
        { path: 'dept', name: 'Dept', component: 'system/dept/index', meta: { title: '部门管理', icon: 'tree', noCache: false } },
        { path: 'dict', name: 'Dict', component: 'system/dict/index', meta: { title: '字典管理', icon: 'dict', noCache: false } }
      ]
    }
  ]
}

/**
 * 创建 Mock 适配器
 * @param {Function} realAdapter axios 原始适配器（保留以便后续可回退）
 */
export function createMockAdapter(realAdapter) {
  return function mockAdapter(config) {
    const method = (config.method || 'get').toLowerCase()
    const url = cleanUrl(config)
    // 命中规则
    for (const rule of rules) {
      if (rule.m === method && rule.test(url)) {
        const body = rule.handle(url, config)
        return Promise.resolve({
          data: body,
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          request: {}
        })
      }
    }
    // 兜底
    return Promise.resolve({ data: fallback(), status: 200, statusText: 'OK', headers: {}, config, request: {} })
  }
}

export { routers }
