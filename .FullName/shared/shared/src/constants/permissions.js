/**
 * Permissions — Granular resource-action permissions for RBAC
 */

const PERMISSIONS = {
  // Auth / Users
  CREATE_USER:        'create:user',
  READ_USER:          'read:user',
  UPDATE_USER:        'update:user',
  DELETE_USER:        'delete:user',
  MANAGE_ROLES:       'manage:roles',

  // Customers
  CREATE_CUSTOMER:    'create:customer',
  READ_CUSTOMER:      'read:customer',
  UPDATE_CUSTOMER:    'update:customer',
  DELETE_CUSTOMER:    'delete:customer',
  IMPORT_CUSTOMER:    'import:customer',
  EXPORT_CUSTOMER:    'export:customer',

  // Sales
  CREATE_LEAD:        'create:lead',
  READ_LEAD:          'read:lead',
  UPDATE_LEAD:        'update:lead',
  DELETE_LEAD:        'delete:lead',
  CREATE_QUOTE:       'create:quote',
  APPROVE_QUOTE:      'approve:quote',
  CREATE_ORDER:       'create:order',
  UPDATE_ORDER:       'update:order',

  // Billing
  CREATE_INVOICE:     'create:invoice',
  READ_INVOICE:       'read:invoice',
  UPDATE_INVOICE:     'update:invoice',
  DELETE_INVOICE:     'delete:invoice',
  RECORD_PAYMENT:     'record:payment',
  ISSUE_CREDIT_NOTE:  'issue:credit_note',
  GENERATE_INVOICE_PDF: 'generate:invoice_pdf',

  // Inventory
  CREATE_PRODUCT:     'create:product',
  READ_PRODUCT:       'read:product',
  UPDATE_PRODUCT:     'update:product',
  DELETE_PRODUCT:     'delete:product',
  MANAGE_STOCK:       'manage:stock',
  CREATE_PO:          'create:purchase_order',
  APPROVE_PO:         'approve:purchase_order',

  // HR
  CREATE_EMPLOYEE:    'create:employee',
  READ_EMPLOYEE:      'read:employee',
  UPDATE_EMPLOYEE:    'update:employee',
  DELETE_EMPLOYEE:    'delete:employee',
  MANAGE_ATTENDANCE:  'manage:attendance',
  APPROVE_LEAVE:      'approve:leave',
  RUN_PAYROLL:        'run:payroll',
  VIEW_PAYROLL:       'view:payroll',
  MANAGE_RECRUITMENT: 'manage:recruitment',

  // Reports
  VIEW_REPORTS:       'view:reports',
  EXPORT_REPORTS:     'export:reports',

  // Settings
  MANAGE_SETTINGS:    'manage:settings',
  MANAGE_TAXES:       'manage:taxes',
  MANAGE_COMPANY:     'manage:company',
};

/** Default permissions per role */
const ROLE_PERMISSIONS = {
  admin: Object.values(PERMISSIONS),

  manager: [
    PERMISSIONS.READ_USER, PERMISSIONS.READ_CUSTOMER, PERMISSIONS.UPDATE_CUSTOMER,
    PERMISSIONS.READ_LEAD, PERMISSIONS.UPDATE_LEAD, PERMISSIONS.APPROVE_QUOTE,
    PERMISSIONS.UPDATE_ORDER, PERMISSIONS.READ_INVOICE, PERMISSIONS.READ_PRODUCT,
    PERMISSIONS.READ_EMPLOYEE, PERMISSIONS.APPROVE_LEAVE, PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.EXPORT_REPORTS,
  ],

  sales: [
    PERMISSIONS.CREATE_CUSTOMER, PERMISSIONS.READ_CUSTOMER, PERMISSIONS.UPDATE_CUSTOMER,
    PERMISSIONS.CREATE_LEAD, PERMISSIONS.READ_LEAD, PERMISSIONS.UPDATE_LEAD,
    PERMISSIONS.CREATE_QUOTE, PERMISSIONS.CREATE_ORDER, PERMISSIONS.UPDATE_ORDER,
    PERMISSIONS.READ_INVOICE,
  ],

  accountant: [
    PERMISSIONS.READ_CUSTOMER, PERMISSIONS.READ_INVOICE, PERMISSIONS.CREATE_INVOICE,
    PERMISSIONS.UPDATE_INVOICE, PERMISSIONS.RECORD_PAYMENT, PERMISSIONS.ISSUE_CREDIT_NOTE,
    PERMISSIONS.GENERATE_INVOICE_PDF, PERMISSIONS.VIEW_PAYROLL, PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.EXPORT_REPORTS, PERMISSIONS.MANAGE_TAXES,
  ],

  hr: [
    PERMISSIONS.CREATE_EMPLOYEE, PERMISSIONS.READ_EMPLOYEE, PERMISSIONS.UPDATE_EMPLOYEE,
    PERMISSIONS.MANAGE_ATTENDANCE, PERMISSIONS.APPROVE_LEAVE, PERMISSIONS.RUN_PAYROLL,
    PERMISSIONS.VIEW_PAYROLL, PERMISSIONS.MANAGE_RECRUITMENT, PERMISSIONS.VIEW_REPORTS,
  ],

  employee: [
    PERMISSIONS.READ_EMPLOYEE,
  ],
};

module.exports = { PERMISSIONS, ROLE_PERMISSIONS };
