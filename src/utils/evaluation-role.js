export const ROLE_ADMIN = 'admin'
export const ROLE_EXPERT = 'expert'
export const ROLE_ENTERPRISE = 'enterprise'

export function hasRole(roles = [], role) {
  return Array.isArray(roles) && roles.includes(role)
}

export function isAdmin(roles = []) {
  return (hasRole(roles, ROLE_ADMIN) || hasRole(roles, 'csr_admin'))
}

export function isExpert(roles = []) {
  return (hasRole(roles, ROLE_EXPERT) || hasRole(roles, 'csr_expert')) && !isAdmin(roles)
}

export function isEnterprise(roles = []) {
  return (hasRole(roles, ROLE_ENTERPRISE) || hasRole(roles, 'csr_enterprise')) && !isAdmin(roles)
}

export function canManageSystem(roles = []) {
  return isAdmin(roles)
}

export function scopeCompanyName(roles = [], ownCompanyName = '', inputCompanyName = '') {
  return isEnterprise(roles) ? ownCompanyName : inputCompanyName
}
