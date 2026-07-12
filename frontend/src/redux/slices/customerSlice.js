import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const makeSlice = (name, baseUrl) => {
  const fetchAll  = createAsyncThunk(`${name}/fetchAll`,  async (params = {}, { rejectWithValue }) => {
    try { const { data } = await api.get(baseUrl, { params }); return data; }
    catch(e){ return rejectWithValue(e.response?.data?.message); }
  });
  const fetchOne  = createAsyncThunk(`${name}/fetchOne`,  async (id, { rejectWithValue }) => {
    try { const { data } = await api.get(`${baseUrl}/${id}`); return data.data; }
    catch(e){ return rejectWithValue(e.response?.data?.message); }
  });
  const createOne = createAsyncThunk(`${name}/createOne`, async (body, { rejectWithValue }) => {
    try { const { data } = await api.post(baseUrl, body); return data.data; }
    catch(e){ 
      const res = e.response?.data;
      return rejectWithValue(res?.errors ? `${res.message}: ${res.errors.map(err => err.message).join(', ')}` : res?.message); 
    }
  });
  const updateOne = createAsyncThunk(`${name}/updateOne`, async ({ id, body }, { rejectWithValue }) => {
    try { const { data } = await api.put(`${baseUrl}/${id}`, body); return data.data; }
    catch(e){ 
      const res = e.response?.data;
      return rejectWithValue(res?.errors ? `${res.message}: ${res.errors.map(err => err.message).join(', ')}` : res?.message); 
    }
  });
  const deleteOne = createAsyncThunk(`${name}/deleteOne`, async (id, { rejectWithValue }) => {
    try { await api.delete(`${baseUrl}/${id}`); return id; }
    catch(e){ return rejectWithValue(e.response?.data?.message); }
  });

  const slice = createSlice({
    name,
    initialState: { items: [], selected: null, pagination: {}, isLoading: false, error: null },
    reducers: { clearSelected: (s) => { s.selected = null; } },
    extraReducers: (b) => {
      b.addCase(fetchAll.pending,   (s) => { s.isLoading = true; })
       .addCase(fetchAll.fulfilled, (s, a) => { s.isLoading = false; s.items = a.payload.data; s.pagination = a.payload.pagination || {}; })
       .addCase(fetchAll.rejected,  (s, a) => { s.isLoading = false; s.error = a.payload; })
       .addCase(fetchOne.fulfilled, (s, a) => { s.selected = a.payload; })
       .addCase(createOne.fulfilled,(s, a) => { s.items.unshift(a.payload); })
       .addCase(updateOne.fulfilled,(s, a) => { const i = s.items.findIndex(x => x._id === a.payload._id); if(i>=0) s.items[i] = a.payload; s.selected = a.payload; })
       .addCase(deleteOne.fulfilled,(s, a) => { s.items = s.items.filter(x => x._id !== a.payload); });
    },
  });

  return { slice, fetchAll, fetchOne, createOne, updateOne, deleteOne };
};

export const customerModule = makeSlice('customers', '/api/customers');
export const { clearSelected: clearSelectedCustomer } = customerModule.slice.actions;
export { makeSlice };
export default customerModule.slice.reducer;
