import { makeSlice } from './customerSlice';
const hrModule = makeSlice('hr', '/api/employees');
export const { fetchAll: fetchEmployees, fetchOne: fetchEmployee, createOne: createEmployee, updateOne: updateEmployee } = hrModule;
export default hrModule.slice.reducer;
