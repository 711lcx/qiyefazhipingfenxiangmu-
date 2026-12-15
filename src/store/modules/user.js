import { isAdmin, isExpert, isEnterprise } from '@/utils/evaluation-role'
import { login, logout, getInfo } from '@/api/login'
import { getToken, setToken, removeToken } from '@/utils/auth'
import defAva from '@/assets/images/profile.jpg'

const useUserStore = defineStore(
  'user',
  {
    state: () => ({
      token: getToken(),
      id: '',
      name: '',
      avatar: '',
      companyId: '',
      companyName: '',
      socialCreditCode: '',
      industry: '',
      industryName: '',
      roles: [],
      permissions: []
    }),
    getters: {
      isAdmin: (state) => isAdmin(state.roles),
      isExpert: (state) => isExpert(state.roles),
      isEnterprise: (state) => isEnterprise(state.roles),
      needsCompanyProfile: (state) => !state.roles.includes('csr_enterprise') && state.roles.includes('enterprise') && !state.roles.includes('admin') && (!state.companyName || !state.socialCreditCode)
    },
    actions: {
      // 登录
      login(userInfo) {
        const username = userInfo.username.trim()
        const password = userInfo.password
        const code = userInfo.code
        const uuid = userInfo.uuid
        return new Promise((resolve, reject) => {
          login(username, password, code, uuid).then(res => {
            setToken(res.token)
            this.token = res.token
            resolve()
          }).catch(error => {
            reject(error)
          })
        })
      },
      // 获取用户信息
      getInfo() {
        return new Promise((resolve, reject) => {
          getInfo().then(res => {
            const user = res.user
            const avatar = (user.avatar == "" || user.avatar == null) ? defAva : import.meta.env.VITE_APP_BASE_API + user.avatar;

            if (res.roles && res.roles.length > 0) { // 验证返回的roles是否是一个非空数组
              this.roles = res.roles
              this.permissions = res.permissions
            } else {
              const roleType = String(user.roleType || '').toLowerCase()
              const roleMap = {
                admin: 'admin',
                administrator: 'admin',
                expert: 'expert',
                enterprise: 'enterprise',
                company: 'enterprise'
              }
              const role = roleMap[roleType] || 'ROLE_DEFAULT'
              this.roles = role === 'ROLE_DEFAULT' ? ['ROLE_DEFAULT'] : [role]
            }
            this.id = user.userId
            this.name = user.userName
            this.avatar = avatar
            this.companyId = user.enterpriseId || user.companyId || ''
            this.companyName = user.companyName || ''
            this.socialCreditCode = user.socialCreditCode || ''
            this.industry = user.industry || ''
            this.industryName = user.industryName || ''
            resolve(res)
          }).catch(error => {
            reject(error)
          })
        })
      },
      // 退出系统
      logOut() {
        return new Promise((resolve, reject) => {
          logout(this.token).then(() => {
            this.token = ''
            this.roles = []
            this.permissions = []
            this.companyId = ''
            this.companyName = ''
            this.socialCreditCode = ''
            this.industry = ''
            this.industryName = ''
            removeToken()
            resolve()
          }).catch(error => {
            reject(error)
          })
        })
      }
    }
  })

export default useUserStore
