import { makeSlice } from './customerSlice';
const inventoryModule = makeSlice('inventory', '/api/products');
export const { fetchAll: fetchProducts, createOne: createProduct } = inventoryModule;
export default inventoryModule.slice.reducer;
