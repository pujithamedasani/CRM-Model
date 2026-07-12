import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/api/auth/login', credentials);
    localStorage.setItem('accessToken',  data.data.accessToken);
    localStorage.setItem('refreshToken', data.data.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.data.user));
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

export const loginWithGoogle = createAsyncThunk('auth/google', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/api/auth/google', payload);
    localStorage.setItem('accessToken',  data.data.accessToken);
    localStorage.setItem('refreshToken', data.data.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.data.user));
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Google login failed');
  }
});

export const logout = createAsyncThunk('auth/logout', async (_, { getState }) => {
  const { refreshToken } = getState().auth;
  try { await api.post('/api/auth/logout', { refreshToken }); } catch {}
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
});

export const getMe = createAsyncThunk('auth/getMe', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/api/auth/me');
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const storedUser = localStorage.getItem('user');
const initialState = {
  user:         storedUser ? JSON.parse(storedUser) : null,
  accessToken:  localStorage.getItem('accessToken') || null,
  refreshToken: localStorage.getItem('refreshToken') || null,
  isLoading:    false,
  error:        null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => { state.error = null; },
    setTokens:  (state, action) => {
      state.accessToken  = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      localStorage.setItem('accessToken',  action.payload.accessToken);
      localStorage.setItem('refreshToken', action.payload.refreshToken);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending,   (state) => { state.isLoading = true; state.error = null; })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading  = false;
        state.user        = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken= action.payload.refreshToken;
      })
      .addCase(login.rejected,  (state, action) => { state.isLoading = false; state.error = action.payload; })
      .addCase(loginWithGoogle.pending,   (state) => { state.isLoading = true; state.error = null; })
      .addCase(loginWithGoogle.fulfilled, (state, action) => {
        state.isLoading  = false;
        state.user        = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken= action.payload.refreshToken;
      })
      .addCase(loginWithGoogle.rejected,  (state, action) => { state.isLoading = false; state.error = action.payload; })
      .addCase(logout.fulfilled,(state) => { state.user = null; state.accessToken = null; state.refreshToken = null; })
      .addCase(getMe.fulfilled, (state, action) => { state.user = action.payload; });
  },
});

export const { clearError, setTokens } = authSlice.actions;
export default authSlice.reducer;
