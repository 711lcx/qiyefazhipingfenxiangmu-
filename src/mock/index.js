/**
 * “双碳”目标下企业社会责任的法治评价系统本地 Mock 适配器
 * 在后端未启动时，拦截 axios 请求并返回模拟数据，便于预览前端界面。
 * 通过环境变量 VITE_APP_MOCK = 'true' 开启，关闭后不影响真实后端调用。
 */
import { users, roles, evaluationRecords, deptTree, menuTree, dictMap, mockAccounts } from './mock-data'
import { buildMockAnalysisData } from '../views/evaluation/analysis/mock-analysis-data'
import { canManageSystem, isEnterprise as hasEnterpriseRole } from '../utils/evaluation-role'

const MOCK_ROLE_KEY = 'mock-evaluation-role'
const MOCK_COMPANY_KEY = 'mock-enterprise-company'
const MOCK_REGISTERED_KEY = 'mock-registered-users'

function registeredUsers() {
  try {
    return JSON.parse(localStorage.getItem(MOCK_REGISTERED_KEY) || '[]')
  } catch {
    return []
  }
}

function saveRegisteredUsers(list) {
  localStorage.setItem(MOCK_REGISTERED_KEY, JSON.stringify(list))
}

function currentAccount() {
  const roleKey = localStorage.getItem(MOCK_ROLE_KEY) || 'admin'
  if (mockAccounts[roleKey]) return mockAccounts[roleKey]
  return registeredUsers().find(account => account.user.userName === roleKey) || mockAccounts.admin
}

function currentRoles() {
  return currentAccount().roles
}

function isEnterpriseUser() {
  return hasEnterpriseRole(currentRoles())
}

function savedCompany() {
  try {
    return JSON.parse(localStorage.getItem(MOCK_COMPANY_KEY) || 'null')
  } catch {
    return null
  }
}

function currentUser() {
  const account = currentAccount()
  const company = hasEnterpriseRole(account.roles) ? savedCompany() : null
  return company ? { ...account.user, ...company } : account.user
}

function forbidden(msg = '没有权限执行该操作') {
  return { code: 403, msg }
}

// 解析出干净的 url（去掉查询参数）
function cleanUrl(config) {
  let url = config.url || ''
  return url.split('?')[0]
}

function queryParams(config) {
  const params = { ...(config.params || {}) }
  const query = String(config.url || '').split('?')[1]
  if (query) {
    new URLSearchParams(query).forEach((value, key) => {
      params[key] = value
    })
  }
  return params
}

function requestBody(config) {
  return typeof config.data === 'string' ? JSON.parse(config.data) : (config.data || {})
}

// 规则表：method + 匹配函数 + 处理函数
// 返回 undefined 表示未命中，交给后续兜底处理
const rules = [
  // 登录 / 鉴权
  { m: 'get', test: u => u === '/captchaImage', handle: () => {
    const code = '1234'
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="38" viewBox="0 0 96 38"><rect width="96" height="38" fill="#f4f0ea"/><path d="M8 20l80 0" stroke="#c9b79b" stroke-width="1"/><text x="18" y="26" font-family="Arial" font-size="22" fill="#2e3e47" transform="rotate(-3 20 24)">${code}</text></svg>`
    return {
      code: 200,
      captchaEnabled: true,
      uuid: 'mock-uuid-' + Date.now(),
      img: 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)))
    }
  } },
  { m: 'post', test: u => u === '/login', handle: (u, config) => {
    const username = String(requestBody(config).username || '').trim()
    const account = mockAccounts[username] || registeredUsers().find(item => item.user.userName === username)
    if (!account) {
      return { code: 500, msg: '账号不存在，请使用 admin、expert 或 enterprise 登录' }
    }
    localStorage.setItem(MOCK_ROLE_KEY, username)
    return { code: 200, msg: '操作成功', token: 'mock-token-' + username + '-' + Date.now() }
  } },
  { m: 'post', test: u => u === '/register', handle: (u, config) => {
    const body = requestBody(config)
    const username = String(body.username || '').trim()
    if (!username || !body.password) {
      return { code: 500, msg: '账号和密码不能为空' }
    }
    if (mockAccounts[username] || registeredUsers().some(item => item.user.userName === username)) {
      return { code: 500, msg: '账号已存在' }
    }
    const list = registeredUsers()
    const nextId = String(1000 + list.length + 1)
    list.push({
      user: {
        userId: nextId,
        userName: username,
        nickName: '企业用户',
        avatar: '',
        phonenumber: '',
        email: '',
        sex: '0',
        companyId: nextId,
        companyName: body.companyName || '',
         socialCreditCode: body.socialCreditCode || '',
         industry: '',
         industryName: '',
        dept: { deptId: 102, deptName: '企业服务部' }
      },
      roles: ['enterprise'],
      permissions: mockAccounts.enterprise.permissions
    })
    saveRegisteredUsers(list)
    return { code: 200, msg: '注册成功' }
  } },
  { m: 'get', test: u => u === '/getInfo', handle: () => {
    const account = currentAccount()
    return { code: 200, msg: '操作成功', user: currentUser(), roles: account.roles, permissions: account.permissions }
  } },
  { m: 'get', test: u => u === '/getRouters', handle: () => ({ code: 200, msg: '操作成功', data: routers(currentRoles()) }) },
  { m: 'post', test: u => u === '/logout', handle: () => {
    localStorage.removeItem(MOCK_ROLE_KEY)
    return { code: 200, msg: '操作成功' }
  } },

  // 系统管理 - 列表
  { m: 'get', test: u => u === '/system/user/list', handle: () => ({ code: 200, rows: users, total: users.length }) },
  { m: 'get', test: u => u === '/system/role/list', handle: () => ({ code: 200, rows: roles, total: roles.length }) },
  { m: 'get', test: u => u === '/evaluation/record/list', handle: (u, config) => {
    const { companyName, status } = queryParams(config)
    const scopedCompany = isEnterpriseUser() ? currentUser().companyName : companyName
    if (isEnterpriseUser() && !scopedCompany) {
      return { code: 200, rows: [], total: 0 }
    }
    const rows = evaluationRecords.filter(record => (!scopedCompany || record.companyName.includes(scopedCompany)) && (status === undefined || status === '' || record.status === status))
    return { code: 200, rows, total: rows.length }
  } },
  { m: 'get', test: u => u === '/evaluation/analysis/detail', handle: (u, config) => {
    const params = queryParams(config)
    if (isEnterpriseUser()) {
      params.companyName = currentUser().companyName
    }
    return { code: 200, msg: '操作成功', data: buildMockAnalysisData(params) }
  } },
  { m: 'get', test: u => u.startsWith('/evaluation/record/'), handle: u => {
    const record = evaluationRecords.find(item => item.recordId === Number(u.split('/').pop()))
    if (!record) return { code: 200, msg: '未找到评价记录', data: null }
    if (isEnterpriseUser() && record.companyName !== currentUser().companyName) {
      return forbidden('只能查看本企业的评价记录')
    }
    return { code: 200, data: record }
  } },
  { m: 'post', test: u => u === '/evaluation/record', handle: (u, config) => {
    const record = requestBody(config)
    if (isEnterpriseUser()) {
      const user = currentUser()
      if (!user.companyName) return forbidden('当前账号未绑定企业')
      record.companyId = user.companyId
      record.companyName = user.companyName
    }
    record.recordId = Math.max(0, ...evaluationRecords.map(item => item.recordId)) + 1
    evaluationRecords.push(record)
    return { code: 200, msg: '操作成功' }
  } },
  { m: 'put', test: u => u === '/evaluation/record', handle: (u, config) => {
    const record = requestBody(config)
    const index = evaluationRecords.findIndex(item => item.recordId === record.recordId)
    if (index < 0) return { code: 500, msg: '评价记录不存在' }
    const user = currentUser()
    if (isEnterpriseUser() && evaluationRecords[index].companyName !== user.companyName) {
      return forbidden('只能修改本企业的评价记录')
    }
    if (isEnterpriseUser()) {
      record.companyId = user.companyId
      record.companyName = user.companyName
    }
    evaluationRecords.splice(index, 1, record)
    return { code: 200, msg: '操作成功' }
  } },
  { m: 'delete', test: u => u.startsWith('/evaluation/record/'), handle: u => {
    if (isEnterpriseUser()) return forbidden('企业用户不能删除评价记录')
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
  { m: 'get', test: u => u === '/system/user/profile', handle: () => {
    const roleNames = { admin: '管理员', expert: '专家用户', enterprise: '企业用户' }
    return {
      code: 200,
      msg: '操作成功',
      data: currentUser(),
      roleGroup: currentRoles().map(role => roleNames[role] || role).join(', '),
      postGroup: isEnterpriseUser() ? '企业用户' : '评价业务岗'
    }
  } },
  { m: 'put', test: u => u === '/system/user/profile', handle: (u, config) => {
    const body = requestBody(config)
    if (isEnterpriseUser()) {
      const company = {
        companyId: body.companyId || currentUser().companyId || '1001',
        companyName: body.companyName || '',
        socialCreditCode: body.socialCreditCode || ''
      }
      localStorage.setItem(MOCK_COMPANY_KEY, JSON.stringify(company))
    }
    return { code: 200, msg: '操作成功' }
  } },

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
function routers(roles = []) {
  const menu = [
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
        { path: 'user', name: 'User', component: 'system/user/index', meta: { title: '用户管理', icon: 'user', noCache: false } }
      ]
    }
  ]
  return canManageSystem(roles) ? menu : menu.filter(route => route.name !== 'System')
}

/**
 * 创建 Mock 适配器
 * @param {Function} realAdapter axios 原始适配器（保留以便后续可回退）
 */
export function createMockAdapter(realAdapter) {
  return function mockAdapter(config) {
    const method = (config.method || 'get').toLowerCase()
    const url = cleanUrl(config)
    // 非管理员禁止访问系统管理接口，个人中心除外
    if (url.startsWith('/system/') && !url.startsWith('/system/user/profile') && !canManageSystem(currentRoles())) {
      return Promise.resolve({
        data: forbidden('仅管理员可以访问系统管理'),
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        request: {}
      })
    }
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
