/**
 * India GST Constants
 * Follows Indian GST rules: CGST + SGST for intra-state, IGST for inter-state.
 */

/** Standard GST slabs (percentage) */
const GST_RATES = {
  ZERO:        0,
  FIVE:        5,
  TWELVE:     12,
  EIGHTEEN:   18,
  TWENTY_EIGHT: 28,
};

/** For intra-state: CGST = SGST = half of GST rate */
function calculateIntraStateGST(amount, gstRate) {
  const cgst = parseFloat(((amount * gstRate) / 200).toFixed(2));
  const sgst = cgst;
  const totalTax = parseFloat((cgst + sgst).toFixed(2));
  return { cgst, sgst, igst: 0, totalTax };
}

/** For inter-state: IGST = full GST rate */
function calculateInterStateGST(amount, gstRate) {
  const igst = parseFloat(((amount * gstRate) / 100).toFixed(2));
  return { cgst: 0, sgst: 0, igst, totalTax: igst };
}

/**
 * Main GST calculator
 * @param {number} subtotal - Pre-tax amount
 * @param {number} gstRate  - e.g. 18
 * @param {boolean} isInterState - true for IGST, false for CGST+SGST
 * @param {number} discountPercent - discount before tax (default 0)
 */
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

/** HSN code examples for reference */
const COMMON_HSN_CODES = {
  SOFTWARE_SERVICES: '998314',
  CONSULTING:        '998312',
  IT_SUPPORT:        '998313',
  GENERAL_SERVICES:  '999999',
};

module.exports = { GST_RATES, calculateGST, calculateIntraStateGST, calculateInterStateGST, COMMON_HSN_CODES };
