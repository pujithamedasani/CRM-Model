const PDFDocument = require('pdfkit');

function generateInvoicePDF(invoice, company = {}) {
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
      COMPANY_EMAIL   = process.env.COMPANY_EMAIL   || 'billing@company.com',
      COMPANY_GSTIN   = process.env.COMPANY_GSTIN   || '27AABCU9603R1ZX',
      COMPANY_PAN     = process.env.COMPANY_PAN     || 'AABCU9603R',
    } = company;

    const colors = { primary: '#1e3a5f', accent: '#2563eb', light: '#f8fafc', border: '#e2e8f0' };


    doc.rect(0, 0, doc.page.width, 110).fill(colors.primary);

    doc.fillColor('white')
      .fontSize(22).font('Helvetica-Bold').text(COMPANY_NAME, 40, 25)
      .fontSize(9).font('Helvetica')
      .text(COMPANY_ADDRESS, 40, 55)
      .text(`Ph: ${COMPANY_PHONE}  |  Email: ${COMPANY_EMAIL}`, 40, 70)
      .text(`GSTIN: ${COMPANY_GSTIN}  |  PAN: ${COMPANY_PAN}`, 40, 85);


    doc.fontSize(14).font('Helvetica-Bold')
      .text('TAX INVOICE', 0, 42, { align: 'right', width: doc.page.width - 40 });


    doc.fillColor(colors.primary).rect(0, 110, doc.page.width, 1).fill();

    const meta = [
      ['Invoice No.',  invoice.invoiceNumber],
      ['Invoice Date', fmtDate(invoice.invoiceDate || invoice.createdAt)],
      ['Due Date',     fmtDate(invoice.dueDate)],
      ['Status',       invoice.status?.toUpperCase()],
    ];
    const metaX = doc.page.width - 220;
    doc.fillColor(colors.primary);
    meta.forEach(([label, val], i) => {
      const y = 120 + i * 18;
      doc.fontSize(9).font('Helvetica-Bold').text(label + ':', metaX, y, { width: 90 });
      doc.font('Helvetica').fillColor('#374151').text(val || '-', metaX + 90, y, { width: 120 });
    });


    doc.fillColor(colors.primary).fontSize(10).font('Helvetica-Bold').text('BILL TO', 40, 120);
    doc.fillColor('#374151').fontSize(10).font('Helvetica-Bold').text(invoice.customerName || '-', 40, 135);
    if (invoice.customerAddress) {
      doc.fontSize(9).font('Helvetica').text(invoice.customerAddress, 40, 150, { width: 250 });
    }
    if (invoice.customerGSTIN) {
      doc.text(`GSTIN: ${invoice.customerGSTIN}`, 40, 170);
    }


    const tableTop = 210;
    const colWidths = { no: 30, desc: 200, hsn: 60, qty: 50, rate: 70, disc: 50, amount: 75 };
    const cols = {
      no:     40,
      desc:   70,
      hsn:    270,
      qty:    330,
      rate:   380,
      disc:   450,
      amount: 500,
    };


    doc.rect(40, tableTop, doc.page.width - 80, 22).fill(colors.primary);
    const headers = [['#', cols.no], ['Description', cols.desc], ['HSN', cols.hsn],
      ['Qty', cols.qty], ['Rate (₹)', cols.rate], ['Disc%', cols.disc], ['Amount (₹)', cols.amount]];
    doc.fillColor('white').fontSize(8).font('Helvetica-Bold');
    headers.forEach(([h, x]) => doc.text(h, x, tableTop + 7, { width: 60, align: 'left' }));


    let rowY = tableTop + 22;
    (invoice.items || []).forEach((item, i) => {
      const bg = i % 2 === 0 ? colors.light : 'white';
      doc.rect(40, rowY, doc.page.width - 80, 20).fill(bg);
      doc.fillColor('#1f2937').fontSize(8).font('Helvetica');

      const amt = item.amount || (item.quantity * item.unitPrice * (1 - (item.discountPct || 0) / 100));

      const rows = [[String(i + 1), cols.no], [truncate(item.description, 35), cols.desc],
        [item.hsnCode || '-', cols.hsn], [String(item.quantity), cols.qty],
        [fmt(item.unitPrice), cols.rate], [`${item.discountPct || 0}%`, cols.disc],
        [fmt(amt), cols.amount]];

      rows.forEach(([val, x]) => doc.text(val, x, rowY + 6, { width: 60 }));
      rowY += 20;
    });


    doc.moveTo(40, rowY).lineTo(doc.page.width - 40, rowY).strokeColor(colors.border).lineWidth(1).stroke();
    rowY += 10;


    const summaryX = doc.page.width - 220;
    const summaryItems = [
      ['Subtotal',      fmt(invoice.subtotal)],
      invoice.discountAmount > 0 ? [`Discount (${invoice.discountPct}%)`, `- ${fmt(invoice.discountAmount)}`] : null,
      ['Taxable Amount', fmt(invoice.taxableAmount)],
      invoice.isInterState
        ? [`IGST (${invoice.gstRate}%)`,  fmt(invoice.igst)]
        : [`CGST (${invoice.gstRate / 2}%)`, fmt(invoice.cgst)],
      !invoice.isInterState
        ? [`SGST (${invoice.gstRate / 2}%)`, fmt(invoice.sgst)]
        : null,
    ].filter(Boolean);

    summaryItems.forEach(([label, val]) => {
      doc.fillColor('#374151').fontSize(9).font('Helvetica')
        .text(label + ':', summaryX, rowY, { width: 110 })
        .text(val,         summaryX + 115, rowY, { align: 'right', width: 60 });
      rowY += 16;
    });


    rowY += 4;
    doc.rect(summaryX - 5, rowY - 4, 180, 24).fill(colors.primary);
    doc.fillColor('white').fontSize(11).font('Helvetica-Bold')
      .text('Total Amount:', summaryX, rowY + 3, { width: 110 })
      .text(`₹ ${fmt(invoice.totalAmount)}`, summaryX + 115, rowY + 3, { align: 'right', width: 60 });

    rowY += 40;


    doc.fillColor('#374151').fontSize(9).font('Helvetica-Bold')
      .text(`Amount in Words: ${amountToWords(invoice.totalAmount)} Rupees Only`, 40, rowY);


    const footerY = doc.page.height - 100;
    doc.moveTo(40, footerY).lineTo(doc.page.width - 40, footerY).strokeColor(colors.border).stroke();
    doc.fillColor('#6b7280').fontSize(8)
      .text('Terms & Conditions:', 40, footerY + 8, { font: 'Helvetica-Bold' })
      .text(invoice.termsAndConditions || '1. Payment due within 30 days.\n2. Goods once sold will not be taken back.\n3. Subject to Mumbai jurisdiction.', 40, footerY + 20, { width: 350 });

    doc.fillColor(colors.primary).fontSize(9).font('Helvetica-Bold')
      .text('Authorized Signatory', doc.page.width - 160, footerY + 30)
      .text(COMPANY_NAME, doc.page.width - 160, footerY + 45);

    doc.fillColor('#9ca3af').fontSize(7)
      .text('This is a computer-generated invoice. No signature required.', 40, doc.page.height - 30, { align: 'center' });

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
function truncate(str, len) {
  if (!str) return '-';
  return str.length > len ? str.slice(0, len) + '…' : str;
}

const ones  = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
                'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
                'Seventeen', 'Eighteen', 'Nineteen'];
const tens  = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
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

module.exports = { generateInvoicePDF };
