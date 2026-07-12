const fs = require('fs');
const path = require('path');

const rootDir = 'e:\\Projects\\CRM_1';

const services = [
  { name: 'auth-service', db: 'crm_auth_db' },
  { name: 'user-service', db: 'crm_user_db' },
  { name: 'customer-service', db: 'crm_customer_db' },
  { name: 'sales-service', db: 'crm_sales_db' },
  { name: 'billing-service', db: 'crm_billing_db' },
  { name: 'inventory-service', db: 'crm_inventory_db' },
  { name: 'hr-service', db: 'crm_hr_db' },
  { name: 'notification-service', db: 'crm_notification_db' },
  { name: 'report-service', db: 'crm_report_db' }
];

services.forEach(service => {
  const envPath = path.join(rootDir, 'services', service.name, '.env');
  if (fs.existsSync(envPath)) {
    let content = fs.readFileSync(envPath, 'utf8');
    // Check if MONGODB_URI is already set
    if (!content.includes('MONGODB_URI=')) {
      content += `\n# Local Database URI\nMONGODB_URI=mongodb://admin:password123@localhost:27017/${service.db}?authSource=admin\n`;
      fs.writeFileSync(envPath, content, 'utf8');
      console.log(`Injected MONGODB_URI for ${service.name}`);
    }
  }
});

console.log('Database URIs injected!');
