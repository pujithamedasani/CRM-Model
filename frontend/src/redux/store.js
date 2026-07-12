import { configureStore } from '@reduxjs/toolkit';
import authReducer         from './slices/authSlice';
import customerReducer     from './slices/customerSlice';
import salesReducer        from './slices/salesSlice';
import billingReducer      from './slices/billingSlice';
import hrReducer           from './slices/hrSlice';
import inventoryReducer    from './slices/inventorySlice';
import notificationReducer from './slices/notificationSlice';

export const store = configureStore({
  reducer: {
    auth:         authReducer,
    customers:    customerReducer,
    sales:        salesReducer,
    billing:      billingReducer,
    hr:           hrReducer,
    inventory:    inventoryReducer,
    notifications:notificationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});

export default store;
