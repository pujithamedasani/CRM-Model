const mongoose = require('mongoose');

async function seedData() {
  console.log('Starting cross-service data seed...');

  // 1. Seed Customers (crm_customer_db)
  await mongoose.connect('mongodb://127.0.0.1:27017/crm_customer_db');
  let customer1Id = new mongoose.Types.ObjectId();
  let customer2Id = new mongoose.Types.ObjectId();
  
  await mongoose.connection.db.collection('customers').insertMany([
    { _id: customer1Id, name: 'Acme Corporation', email: 'billing@acmecorp.com', phone: '+1-555-0198', company: 'Acme Corp', status: 'active', createdAt: new Date(), updatedAt: new Date() },
    { _id: customer2Id, name: 'Globex Inc', email: 'contact@globex.com', phone: '+1-555-0245', company: 'Globex', status: 'active', createdAt: new Date(), updatedAt: new Date() }
  ]);
  console.log('✅ Inserted 2 Customers');
  await mongoose.disconnect();

  // 2. Seed Sales (crm_sales_db)
  await mongoose.connect('mongodb://127.0.0.1:27017/crm_sales_db');
  await mongoose.connection.db.collection('opportunities').insertMany([
    { title: 'Acme Software License Q3', customerId: customer1Id, customerName: 'Acme Corporation', value: 15000, stage: 'negotiation', probability: 80, expectedCloseDate: new Date(Date.now() + 15 * 86400000), assignedTo: new mongoose.Types.ObjectId(), createdAt: new Date(), updatedAt: new Date() },
    { title: 'Globex Cloud Migration', customerId: customer2Id, customerName: 'Globex Inc', value: 45000, stage: 'proposal', probability: 40, expectedCloseDate: new Date(Date.now() + 30 * 86400000), assignedTo: new mongoose.Types.ObjectId(), createdAt: new Date(), updatedAt: new Date() }
  ]);
  console.log('✅ Inserted 2 Sales Opportunities');
  await mongoose.disconnect();

  // 3. Seed Products (crm_inventory_db)
  await mongoose.connect('mongodb://127.0.0.1:27017/crm_inventory_db');
  await mongoose.connection.db.collection('products').insertMany([
    { sku: 'PRD-ENT-001', name: 'Enterprise CRM License', description: 'Yearly license for Enterprise users', category: 'Software', price: 1200, costPrice: 0, stockQuantity: 9999, minStockLevel: 0, status: 'active', createdAt: new Date(), updatedAt: new Date() },
    { sku: 'PRD-HW-005', name: 'Server Rack 42U', description: 'Standard 42U Server Rack', category: 'Hardware', price: 850, costPrice: 400, stockQuantity: 15, minStockLevel: 5, status: 'active', createdAt: new Date(), updatedAt: new Date() }
  ]);
  console.log('✅ Inserted 2 Inventory Products');
  await mongoose.disconnect();

  // 4. Seed Employees (crm_hr_db)
  await mongoose.connect('mongodb://127.0.0.1:27017/crm_hr_db');
  await mongoose.connection.db.collection('employees').insertMany([
    { employeeId: 'EMP-001', firstName: 'John', lastName: 'Doe', email: 'john.doe@crm.com', phone: '+1-555-1111', departmentId: null, designation: 'Senior Developer', dateOfJoining: new Date('2023-01-15'), status: 'active', salary: 120000, createdAt: new Date(), updatedAt: new Date() },
    { employeeId: 'EMP-002', firstName: 'Jane', lastName: 'Smith', email: 'jane.smith@crm.com', phone: '+1-555-2222', departmentId: null, designation: 'Sales Director', dateOfJoining: new Date('2022-11-01'), status: 'active', salary: 145000, createdAt: new Date(), updatedAt: new Date() }
  ]);
  console.log('✅ Inserted 2 HR Employees');
  await mongoose.disconnect();

  console.log('🎉 Data seeding completed successfully!');
}

seedData().catch(console.error);
