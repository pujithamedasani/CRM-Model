const mongoose = require('mongoose');

async function fixEmployees() {
  await mongoose.connect('mongodb://127.0.0.1:27017/crm_hr_db');
  const employees = await mongoose.connection.db.collection('employees').find().toArray();
  
  if (employees.length >= 2) {
    await mongoose.connection.db.collection('employees').updateOne(
      { _id: employees[0]._id },
      { $set: { email: 'hr@crm.com', firstName: 'HR', lastName: 'Manager' } }
    );
    await mongoose.connection.db.collection('employees').updateOne(
      { _id: employees[1]._id },
      { $set: { email: 'sales@crm.com', firstName: 'Sales', lastName: 'Rep' } }
    );
    console.log('Fixed employee emails to match login accounts!');
  }
  
  await mongoose.connection.db.collection('employees').updateOne(
      { email: 'admin@crm.com' },
      { $set: { email: 'admin@crm.com', firstName: 'Super', lastName: 'Admin', employeeId: 'EMP-000', status: 'active', designation: 'Admin' } },
      { upsert: true }
  );
  
  await mongoose.disconnect();
}
fixEmployees().catch(console.error);
