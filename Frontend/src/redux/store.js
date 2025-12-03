// store.js
import { configureStore } from "@reduxjs/toolkit";
import authSlice from "../redux/slices/authSlice.js";
import bannerSlice from "../redux/slices/bannerSlice.js";
import quoteReducer from "./slices/quoteSlice";
import navReducer from './slices/navSlice';
import collectionReducer from "./slices/collectionSlice";
import productReducer from "./slices/productSlice";
import bestSellingReducer from "./slices/bestSellingSlice";
import instructionReducer from "./slices/instructionSlice";
import mediaSlice from "./slices/mediaSlice.js";
import timingBannerReducer from "../redux/slices/timingBannerSlice.js";
import wishlistSlice from "../redux/slices/wishlistSlice.js";
import cartReducer from "./slices/cartSlice";
import addressReducer from "./slices/addressSlice";
import orderReducer from "./slices/orderSlice";

export const store = configureStore({
  reducer: {
    auth: authSlice,
    banners: bannerSlice,
    quotes: quoteReducer,
    nav: navReducer,
    collections: collectionReducer,
    products: productReducer,
    bestSelling: bestSellingReducer,
    instructions: instructionReducer,
    media: mediaSlice,
    timingBanner: timingBannerReducer,
    wishlist: wishlistSlice,
    cart: cartReducer,
    address: addressReducer,
    order: orderReducer, 
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
        ignoredPaths: ['register'],
      },
    }),
});