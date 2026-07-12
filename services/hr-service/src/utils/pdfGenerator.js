const PDFDocument = require('pdfkit');

function generateSalarySlipPDF(payroll, company = {}) {
  return new Promise((resolve, reject) => {
    const doc    = new PDFDocument({ margin: 40, size: 'A4' });
    const chunks = [];

    doc.on('data',  (chunk) => chunks.push(chunk));
    doc.on('end',   ()      => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const {
      COMPANY_NAME    = process.env.COMPANY_NAME    || 'Your Company Pvt. Ltd.',
      COMPANY_ADDRESS = process.env.COMPANY_ADDRESS || '123 Business Park, Mumbai',
      COMPANY_PHONE   = process.env.COMPANY_PHONE   || '+91-9999999999',
      COMPANY_EMAIL   = process.env.COMPANY_EMAIL   || 'hr@company.com',
    } = company;

    const colors = { primary: '#2F312D', accent: '#7A9B76', light: '#F6F4EF', border: '#D8D2C8' };

    // Header Background
    doc.rect(0, 0, doc.page.width, 110).fill(colors.primary);

    doc.fillColor('white')
      .fontSize(22).font('Helvetica-Bold').text(COMPANY_NAME, 40, 25)
      .fontSize(9).font('Helvetica')
      .text(COMPANY_ADDRESS, 40, 55)
      .text(`Ph: ${COMPANY_PHONE}  |  Email: ${COMPANY_EMAIL}`, 40, 70);

    doc.fontSize(14).font('Helvetica-Bold')
      .text('SALARY SLIP', 0, 42, { align: 'right', width: doc.page.width - 40 });

    doc.fillColor(colors.primary).rect(0, 110, doc.page.width, 1).fill();

    const emp = payroll.employeeId || {};
    const meta = [
      ['Employee Name', `${emp.firstName || ''} ${emp.lastName || ''}`],
      ['Employee ID',   emp.employeeId || '-'],
      ['Department',    emp.department?.name || emp.department || '-'],
      ['Designation',   emp.designation || '-'],
    ];

    const metaRight = [
      ['Pay Period',    payroll.payPeriod || `${payroll.month}/${payroll.year}`],
      ['Processed On',  fmtDate(payroll.createdAt)],
      ['Status',        payroll.status?.toUpperCase()],
      ['Paid On',       fmtDate(payroll.paidOn) || '-'],
    ];

    doc.fillColor('#374151');
    meta.forEach(([label, val], i) => {
      const y = 130 + i * 18;
      doc.fontSize(9).font('Helvetica-Bold').text(label + ':', 40, y, { width: 90 });
      doc.font('Helvetica').text(val || '-', 130, y, { width: 150 });
    });

    metaRight.forEach(([label, val], i) => {
      const y = 130 + i * 18;
      const x = doc.page.width - 240;
      doc.fontSize(9).font('Helvetica-Bold').text(label + ':', x, y, { width: 90 });
      doc.font('Helvetica').text(val || '-', x + 90, y, { width: 110 });
    });

    const tableTop = 230;
    
    // Earnings Table
    doc.rect(40, tableTop, 240, 22).fill(colors.primary);
    doc.fillColor('white').fontSize(9).font('Helvetica-Bold')
       .text('EARNINGS', 50, tableTop + 7)
       .text('AMOUNT (₹)', 180, tableTop + 7, { width: 90, align: 'right' });
       
    // Deductions Table
    doc.rect(300, tableTop, 255, 22).fill(colors.accent);
    doc.fillColor('white').fontSize(9).font('Helvetica-Bold')
       .text('DEDUCTIONS', 310, tableTop + 7)
       .text('AMOUNT (₹)', 455, tableTop + 7, { width: 90, align: 'right' });

    let rowY = tableTop + 22;
    
    const earnings = [
      ['Basic Salary', payroll.basic],
      ['HRA', payroll.hra],
      ['Allowances', payroll.allowances],
      ['Bonus', payroll.bonus],
      ['Overtime Pay', payroll.overtimePay],
    ];

    const deductions = [
      ['Provident Fund (PF)', payroll.pfDeduction],
      ['ESI', payroll.esiDeduction],
      ['TDS', payroll.tdsDeduction],
      ['Loan Repayment', payroll.loanDeduction],
      ['Leave Deduction', payroll.leaveDed],
    ];

    const maxRows = Math.max(earnings.length, deductions.length);

    for (let i = 0; i < maxRows; i++) {
      const bg = i % 2 === 0 ? colors.light : 'white';
      doc.rect(40, rowY, doc.page.width - 80, 20).fill(bg);
      doc.fillColor('#1f2937').fontSize(9).font('Helvetica');

      if (earnings[i]) {
        doc.text(earnings[i][0], 50, rowY + 6);
        doc.text(fmt(earnings[i][1]), 180, rowY + 6, { width: 90, align: 'right' });
      }
      
      if (deductions[i]) {
        doc.text(deductions[i][0], 310, rowY + 6);
        doc.text(fmt(deductions[i][1]), 455, rowY + 6, { width: 90, align: 'right' });
      }
      
      rowY += 20;
    }

    doc.moveTo(40, rowY).lineTo(doc.page.width - 40, rowY).strokeColor(colors.border).lineWidth(1).stroke();
    
    // Totals
    doc.rect(40, rowY, doc.page.width - 80, 24).fill(colors.primary);
    doc.fillColor('white').fontSize(10).font('Helvetica-Bold')
       .text('Gross Earnings:', 50, rowY + 6)
       .text(fmt(payroll.grossSalary), 180, rowY + 6, { width: 90, align: 'right' })
       .text('Total Deductions:', 310, rowY + 6)
       .text(fmt(payroll.totalDeductions), 455, rowY + 6, { width: 90, align: 'right' });

    rowY += 40;

    // Net Pay Block
    doc.rect(doc.page.width - 250, rowY, 210, 30).fill(colors.accent);
    doc.fillColor('white').fontSize(12).font('Helvetica-Bold')
      .text('NET PAY:', doc.page.width - 240, rowY + 9)
      .text(`₹ ${fmt(payroll.netPay)}`, doc.page.width - 140, rowY + 9, { align: 'right', width: 90 });

    rowY += 50;

    doc.fillColor('#374151').fontSize(9).font('Helvetica-Bold')
      .text(`Amount in Words: ${amountToWords(payroll.netPay)} Rupees Only`, 40, rowY);

    const footerY = doc.page.height - 100;
    doc.moveTo(40, footerY).lineTo(doc.page.width - 40, footerY).strokeColor(colors.border).stroke();

    doc.fillColor(colors.primary).fontSize(9).font('Helvetica-Bold')
      .text('Employer Signature', 60, footerY + 30)
      .text('Employee Signature', doc.page.width - 160, footerY + 30);

    doc.fillColor('#9ca3af').fontSize(7).font('Helvetica')
      .text('This is a computer-generated salary slip.', 40, doc.page.height - 30, { align: 'center' });

    doc.end();
  });
}

function fmtDate(date) {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}
function fmt(n) {
  return Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
function amountToWords(amount) {
  const n = Math.floor(amount);
  if (n === 0) return 'Zero';
  if (n < 20) return ones[n];
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
  if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + amountToWords(n % 100) : '');
  if (n < 100000) return amountToWords(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + amountToWords(n % 1000) : '');
  if (n < 10000000) return amountToWords(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + amountToWords(n % 100000) : '');
  return amountToWords(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 ? ' ' + amountToWords(n % 10000000) : '');
}

module.exports = { generateSalarySlipPDF };
