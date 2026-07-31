import { makeSlice } from './customerSlice';
const billingModule = makeSlice('billing', '/api/invoices');
export const { fetchAll: fetchInvoices, fetchOne: fetchInvoice, createOne: createInvoice, updateOne: updateInvoice } = billingModule;
export default  billingModule.slice.reducer;
