require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3009;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'report-service' });
});

const generateCSV = (headers, rows) => {
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
  ].join('\n');
  return Buffer.from(csvContent, 'utf-8');
};

const axios = require('axios');
const GATEWAY_URL = process.env.API_GATEWAY_URL || 'http://localhost:8080';

app.get('/api/reports/:type', async (req, res) => {
  const { type } = req.params;
  const format = req.query.format || 'csv';
  const token = req.headers.authorization;

  let headers = [];
  let rows = [];

  try {
    const apiReq = (path) => axios.get(`${GATEWAY_URL}${path}`, { headers: { Authorization: token } });

    if (type === 'sales') {
      const response = await apiReq('/api/opportunities');
      const data = response.data?.data || [];
      headers = ['Opportunity Name', 'Customer', 'Stage', 'Value (₹)', 'Probability (%)'];
      rows = data.map(d => [d.title, d.customerName || 'N/A', d.stage, d.value, d.probability]);
    } else if (type === 'customers') {
      const response = await apiReq('/api/customers');
      const data = response.data?.data || [];
      headers = ['Name', 'Email', 'Phone', 'Company', 'Status'];
      rows = data.map(d => [d.name, d.email, d.phone, d.company, d.status]);
    } else if (type === 'billing') {
      const response = await apiReq('/api/invoices');
      const data = response.data?.data || [];
      headers = ['Invoice Number', 'Customer', 'Amount (₹)', 'Status', 'Due Date'];
      rows = data.map(d => [d.invoiceNumber, d.customerName, d.totalAmount, d.status, d.dueDate ? new Date(d.dueDate).toLocaleDateString() : 'N/A']);
    } else if (type === 'employees') {
      const response = await apiReq('/api/employees');
      const data = response.data?.data || [];
      headers = ['Employee ID', 'Name', 'Email', 'Designation', 'Status'];
      rows = data.map(d => [d.employeeId, `${d.firstName} ${d.lastName}`, d.email, d.designation, d.status]);
    } else {
      return res.status(404).json({ success: false, message: 'Report type not found' });
    }
  } catch (error) {
    console.error(`Report generation failed for ${type}:`, error.message);
    return res.status(500).json({ success: false, message: 'Failed to generate report from real data' });
  }

  if (format === 'csv') {
    const csvBuffer = generateCSV(headers, rows);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${type}_report.csv`);
    return res.send(csvBuffer);
  }


  res.json({
    success: true,
    message: `${type} report generated as ${format}`,
    headers,
    data: rows
  });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Report Service running on port ${PORT}`));
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
