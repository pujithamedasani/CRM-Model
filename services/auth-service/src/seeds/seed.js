

require('dotenv').config({ path: '../../.env' });
const mongoose  = require('mongoose');
const User      = require('../models/User.model');
const Role      = require('../models/Role.model');
const { ROLES } = require('../../../../shared/src/constants/roles');
const { ROLE_PERMISSIONS } = require('../../../../shared/src/constants/permissions');

const DEFAULT_ROLES = [
  { name: ROLES.ADMIN,      displayName: 'Administrator', isSystem: true, permissions: ROLE_PERMISSIONS.admin },
  { name: ROLES.MANAGER,    displayName: 'Manager',       isSystem: true, permissions: ROLE_PERMISSIONS.manager },
  { name: ROLES.SALES,      displayName: 'Sales',         isSystem: true, permissions: ROLE_PERMISSIONS.sales },
  { name: ROLES.ACCOUNTANT, displayName: 'Accountant',    isSystem: true, permissions: ROLE_PERMISSIONS.accountant },
  { name: ROLES.HR,         displayName: 'HR Manager',    isSystem: true, permissions: ROLE_PERMISSIONS.hr },
  { name: ROLES.EMPLOYEE,   displayName: 'Employee',      isSystem: true, permissions: ROLE_PERMISSIONS.employee },
];

const SEED_USERS = [
  { name: 'Super Admin',    email: 'admin@crm.com',     password: 'Admin@1234',     role: ROLES.ADMIN,      permissions: ROLE_PERMISSIONS.admin },
  { name: 'HR Manager',     email: 'hr@crm.com',        password: 'HrUser@1234',    role: ROLES.HR,         permissions: ROLE_PERMISSIONS.hr },
  { name: 'Sales Rep',      email: 'sales@crm.com',     password: 'Sales@1234',     role: ROLES.SALES,      permissions: ROLE_PERMISSIONS.sales },
  { name: 'Accountant',     email: 'accounts@crm.com',  password: 'Accounts@1234',  role: ROLES.ACCOUNTANT, permissions: ROLE_PERMISSIONS.accountant },
  { name: 'Sales Manager',  email: 'manager@crm.com',   password: 'Manager@1234',   role: ROLES.MANAGER,    permissions: ROLE_PERMISSIONS.manager },
];

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/crm_auth_db';
  await mongoose.connect(uri);
  console.log(' Connected to MongoDB');


  for (const roleData of DEFAULT_ROLES) {
    await Role.findOneAndUpdate({ name: roleData.name }, roleData, { upsert: true, new: true });
    console.log(`  → Role: ${roleData.name}`);
  }


  for (const userData of SEED_USERS) {
    const exists = await User.findOne({ email: userData.email });
    if (!exists) {
      await User.create(userData);
      console.log(`  → User: ${userData.email} (${userData.role})`);
    } else {
      console.log(`  → User already exists: ${userData.email}`);
    }
  }

  console.log('\n Seeding complete!');
  console.log('\nLogin credentials:');
  SEED_USERS.forEach((u) => console.log(`  ${u.role.padEnd(12)} → ${u.email} / ${u.password}`));
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error(' Seed failed:', err);
  process.exit(1);
});
