require('dotenv').config({ path: '../../.env' });
const mongoose = require('mongoose');
const Invoice = require('./src/models/Invoice.model');

async function seedInvoices() {
  await mongoose.connect('mongodb://127.0.0.1:27017/crm_billing_db');

  const customerId1 = new mongoose.Types.ObjectId();
  const customerId2 = new mongoose.Types.ObjectId();

  const invoice1 = {
    customerId: customerId1,
    customerName: 'Acme Corporation',
    items: [
      { description: 'Consulting Services', quantity: 40, unitPrice: 150, amount: 6000 }
    ],
    subtotal: 6000,
    taxableAmount: 6000,
    gstRate: 18,
    cgst: 540,
    sgst: 540,
    totalTax: 1080,
    totalAmount: 7080,
    dueAmount: 7080,
    status: 'sent',
    dueDate: new Date(Date.now() + 14 * 86400000)
  };

  const invoice2 = {
    customerId: customerId2,
    customerName: 'Globex Inc',
    items: [
      { description: 'Cloud Hosting - 1 Year', quantity: 1, unitPrice: 12000, amount: 12000 }
    ],
    subtotal: 12000,
    taxableAmount: 12000,
    gstRate: 18,
    cgst: 1080,
    sgst: 1080,
    totalTax: 2160,
    totalAmount: 14160,
    paidAmount: 14160,
    dueAmount: 0,
    status: 'paid',
    dueDate: new Date(Date.now() - 5 * 86400000)
  };

  await Invoice.create(invoice1);
  await Invoice.create(invoice2);

  console.log('✅ Inserted 2 Invoices successfully (using mongoose hooks)');
  await mongoose.disconnect();
}

seedInvoices().catch(console.error);
