import { makeSlice } from './customerSlice';
const salesModule = makeSlice('sales', '/api/opportunities');
export const { fetchAll: fetchOpportunities, createOne: createOpportunity, updateOne: updateOpportunity } = salesModule;
export default salesModule.slice.reducer;
