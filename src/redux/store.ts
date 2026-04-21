// src/store.js
import { configureStore } from '@reduxjs/toolkit';
import { mavericksApi } from '../services';
import { productsApi } from '../services/productApi';
import { setupListeners } from '@reduxjs/toolkit/query';
import registerReducer from './slices/registerSlice';
import userReducer from './slices/userSlice';
import productReducer from './slices/productsSlice';
import categoriesReducer from './slices/categorySlice';
import sidebarSlice from './slices/sidebarSlice';
import orderReducer from './slices/orderSlice';
import activeMenuReducer from './slices/buyerDashboard';
import cartReducer from './slices/cartSlice';
import orderItemsReducer from './slices/orderItemsSlice';
import wishlistReducer from './slices/wishlistSlice';

export const store = configureStore({
  reducer: {
    products: productReducer,
    user: userReducer,
    register: registerReducer,
    sidebar: sidebarSlice,
    category: categoriesReducer,
    orders: orderReducer,
    activeMenu: activeMenuReducer,
    orderItems: orderItemsReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    // keep the original mavericks API reducer
    [mavericksApi.reducerPath]: mavericksApi.reducer,
    // add the local products API reducer so both can coexist
    [productsApi.reducerPath]: productsApi.reducer,
  },
  middleware: getDefaultMiddleware => getDefaultMiddleware().concat(mavericksApi.middleware, productsApi.middleware),
});

// Setup listeners for RTK Query feature
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
