

const ROLES = {
  ADMIN:      'admin',
  HR:         'hr',
  SALES:      'sales',
  MANAGER:    'manager',
  EMPLOYEE:   'employee',
  ACCOUNTANT: 'accountant',
};

const ROLE_HIERARCHY = [
  ROLES.EMPLOYEE,
  ROLES.SALES,
  ROLES.ACCOUNTANT,
  ROLES.HR,
  ROLES.MANAGER,
  ROLES.ADMIN,
];

const ALL_ROLES = Object.values(ROLES);

function hasMinRole(userRole, requiredRole) {
  return ROLE_HIERARCHY.indexOf(userRole) >= ROLE_HIERARCHY.indexOf(requiredRole);
}

module.exports = { ROLES, ROLE_HIERARCHY, ALL_ROLES, hasMinRole };
