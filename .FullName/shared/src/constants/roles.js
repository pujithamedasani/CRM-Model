/**
 * Roles — All possible roles in the CRM system.
 * Used for JWT payload, DB schema, and route-level guards.
 */

const ROLES = {
  ADMIN:      'admin',
  HR:         'hr',
  SALES:      'sales',
  MANAGER:    'manager',
  EMPLOYEE:   'employee',
  ACCOUNTANT: 'accountant',
};

/**
 * Role hierarchy — higher index = more privilege
 * Used by hasMinRole() check
 */
const ROLE_HIERARCHY = [
  ROLES.EMPLOYEE,
  ROLES.SALES,
  ROLES.ACCOUNTANT,
  ROLES.HR,
  ROLES.MANAGER,
  ROLES.ADMIN,
];

const ALL_ROLES = Object.values(ROLES);

/**
 * Returns true if `userRole` is at least as privileged as `requiredRole`
 * @param {string} userRole
 * @param {string} requiredRole
 */
function hasMinRole(userRole, requiredRole) {
  return ROLE_HIERARCHY.indexOf(userRole) >= ROLE_HIERARCHY.indexOf(requiredRole);
}

module.exports = { ROLES, ROLE_HIERARCHY, ALL_ROLES, hasMinRole };
