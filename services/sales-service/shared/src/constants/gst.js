

const GST_RATES = {
  ZERO:        0,
  FIVE:        5,
  TWELVE:     12,
  EIGHTEEN:   18,
  TWENTY_EIGHT: 28,
};

function calculateIntraStateGST(amount, gstRate) {
  const cgst = parseFloat(((amount * gstRate) / 200).toFixed(2));
  const sgst = cgst;
  const totalTax = parseFloat((cgst + sgst).toFixed(2));
  return { cgst, sgst, igst: 0, totalTax };
}

function calculateInterStateGST(amount, gstRate) {
  const igst = parseFloat(((amount * gstRate) / 100).toFixed(2));
  return { cgst: 0, sgst: 0, igst, totalTax: igst };
}

function calculateGST(subtotal, gstRate, isInterState = false, discountPercent = 0) {
  const discount = parseFloat(((subtotal * discountPercent) / 100).toFixed(2));
  const taxableAmount = parseFloat((subtotal - discount).toFixed(2));

  const taxBreakdown = isInterState
    ? calculateInterStateGST(taxableAmount, gstRate)
    : calculateIntraStateGST(taxableAmount, gstRate);

  const total = parseFloat((taxableAmount + taxBreakdown.totalTax).toFixed(2));

  return {
    subtotal,
    discountPercent,
    discount,
    taxableAmount,
    gstRate,
    ...taxBreakdown,
    total,
  };
}

const COMMON_HSN_CODES = {
  SOFTWARE_SERVICES: '998314',
  CONSULTING:        '998312',
  IT_SUPPORT:        '998313',
  GENERAL_SERVICES:  '999999',
};

module.exports = { GST_RATES, calculateGST, calculateIntraStateGST, calculateInterStateGST, COMMON_HSN_CODES };
