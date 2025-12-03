import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
// React import is not used in this file, so it can be removed.
// import React from "react"; 

// Use environment variable for API URL, fallback to localhost
const BASE_URL = `${import.meta.env.VITE_BACKEND_URL}`;

// Helper function to get initial state from localStorage
const getInitialState = () => {
  // Ensure this code only runs on the client-side
  if (typeof window === 'undefined') {
    return {
      user: null,
      token: null,
      loading: false,
      error: null,
      otpSent: false,
      currentPhone: null,
      successMessage: null,
    };
  }

  const token = localStorage.getItem("token");
  const userData = localStorage.getItem("user");
  
  return {
    user: userData ? JSON.parse(userData) : null,
    token: token,
    loading: false,
    error: null,
    otpSent: false,
    currentPhone: null,
    successMessage: null,
  };
};

// Create axios instance with better error handling and CORS support
const authAPI = axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // 10 seconds timeout
  withCredentials: true, // Important for CORS if your backend uses credentials
});

// Request Interceptor: Add token and log requests
authAPI.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // For debugging: Log the outgoing request
    console.log(`➡️ Making ${config.method?.toUpperCase()} request to: ${config.baseURL}${config.url}`);
    return config;
  },
  (error) => {
    console.error("❌ Request interceptor error:", error);
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle responses and errors globally
authAPI.interceptors.response.use(
  (response) => {
    // For debugging: Log the successful response
    console.log(`✅ Response received:`, response.status, response.data);
    return response;
  },
  (error) => {
    console.error("❌ Response interceptor error:", error);
    
    // Handle network errors specifically (like ERR_CONNECTION_REFUSED)
    if (error.code === 'ECONNREFUSED' || error.message === 'Network Error') {
      error.customMessage = "Cannot connect to the server. Please check if the backend is running on port 5000.";
    }
    
    // Handle authentication errors
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      // Use window.location for a full redirect to login page
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// ========================
// ASYNC THUNKS - UPDATED
// ========================

// Signup with OTP - Step 1: Send OTP
export const sendSignupOTP = createAsyncThunk(
  "auth/sendSignupOTP",
  async ({ phone, name, password }, { rejectWithValue }) => {
    try {
      const response = await authAPI.post("auth/send-signup-otp", {
        phone: phone.replace(/\D/g, ''),
        name: name.trim(),
        password,
      });
      return response.data;
    } catch (error) {
      // Use the custom message from the interceptor if it exists
      return rejectWithValue(
        error.customMessage ||
        error.response?.data?.message || 
        error.response?.data?.error || 
        "Failed to send signup OTP"
      );
    }
  }
);

// Signup with OTP - Step 2: Verify OTP
export const verifySignupOTP = createAsyncThunk(
  "auth/verifySignupOTP",
  async ({ phone, otp }, { rejectWithValue }) => {
    try {
      const response = await authAPI.post("auth/verify-signup-otp", {
        phone: phone.replace(/\D/g, ''),
        otp,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.customMessage ||
        error.response?.data?.message || 
        error.response?.data?.error || 
        "Failed to verify signup OTP"
      );
    }
  }
);

// Login (Direct without OTP)
export const login = createAsyncThunk(
  "auth/login",
  async ({ phone, password }, { rejectWithValue }) => {
    try {
      const response = await authAPI.post("auth/login", {
        phone: phone.replace(/\D/g, ''),
        password,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.customMessage ||
        error.response?.data?.message || 
        error.response?.data?.error || 
        "Failed to login"
      );
    }
  }
);

// Password Reset - Step 1: Send OTP
export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (phone, { rejectWithValue }) => {
    try {
      const response = await authAPI.post("auth/forgot-password", {
        phone: phone.replace(/\D/g, ''),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.customMessage ||
        error.response?.data?.message || 
        error.response?.data?.error || 
        "Failed to send reset OTP"
      );
    }
  }
);

// Password Reset - Step 2: Verify OTP
export const verifyResetOTP = createAsyncThunk(
  "auth/verifyResetOTP",
  async ({ phone, otp }, { rejectWithValue }) => {
    try {
      const response = await authAPI.post("auth/verify-reset-otp", {
        phone: phone.replace(/\D/g, ''),
        otp,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.customMessage ||
        error.response?.data?.message || 
        error.response?.data?.error || 
        "Failed to verify reset OTP"
      );
    }
  }
);

// Password Reset - Step 3: Reset Password
export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ phone, otp, newPassword }, { rejectWithValue }) => {
    try {
      const response = await authAPI.post("auth/reset-password", {
        phone: phone.replace(/\D/g, ''),
        otp,
        newPassword,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.customMessage ||
        error.response?.data?.message || 
        error.response?.data?.error || 
        "Failed to reset password"
      );
    }
  }
);

// Get User Profile
export const getProfile = createAsyncThunk(
  "auth/getProfile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await authAPI.get("auth/profile");
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.customMessage ||
        error.response?.data?.message || 
        error.response?.data?.error || 
        "Failed to get profile"
      );
    }
  }
);

// Update User Profile
export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await authAPI.put("auth/profile", {
        ...profileData,
        ...(profileData.phone && { phone: profileData.phone.replace(/\D/g, '') })
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.customMessage ||
        error.response?.data?.message || 
        error.response?.data?.error || 
        "Failed to update profile"
      );
    }
  }
);

// Change Password
export const changePassword = createAsyncThunk(
  "auth/changePassword",
  async (passwordData, { rejectWithValue }) => {
    try {
      const response = await authAPI.put("auth/change-password", passwordData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.customMessage ||
        error.response?.data?.message || 
        error.response?.data?.error || 
        "Failed to change password"
      );
    }
  }
);

// Check Phone Availability
export const checkPhone = createAsyncThunk(
  "auth/checkPhone",
  async (phone, { rejectWithValue }) => {
    try {
      const response = await authAPI.post("auth/check-phone", {
        phone: phone.replace(/\D/g, ''),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.customMessage ||
        error.response?.data?.message || 
        error.response?.data?.error || 
        "Failed to check phone availability"
      );
    }
  }
);

// ========================
// AUTH SLICE - UPDATED
// ========================

const authSlice = createSlice({
  name: "auth",
  initialState: getInitialState(),
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.otpSent = false;
      state.currentPhone = null;
      state.error = null;
      state.successMessage = null;
      if (typeof window !== 'undefined') {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    },
    resetOtpState: (state) => {
      state.otpSent = false;
      state.currentPhone = null;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      if (typeof window !== 'undefined') {
        localStorage.setItem("user", JSON.stringify(action.payload));
      }
    },
    setSuccessMessage: (state, action) => {
      state.successMessage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // ========================
      // SIGNUP WITH OTP
      // ========================
      .addCase(sendSignupOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(sendSignupOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.otpSent = true;
        state.currentPhone = action.meta.arg.phone;
        state.successMessage = action.payload.message;
        state.error = null;
      })
      .addCase(sendSignupOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.otpSent = false;
        state.currentPhone = null;
        state.successMessage = null;
      })
      // Verify Signup OTP
      .addCase(verifySignupOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(verifySignupOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.data;
        state.token = action.payload.data.token;
        state.otpSent = false;
        state.currentPhone = null;
        state.successMessage = action.payload.message;
        state.error = null;
        if (typeof window !== 'undefined') {
          localStorage.setItem("token", action.payload.data.token);
          localStorage.setItem("user", JSON.stringify(action.payload.data));
        }
      })
      .addCase(verifySignupOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.successMessage = null;
      })

      // ========================
      // LOGIN (Direct without OTP)
      // ========================
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.data;
        state.token = action.payload.data.token;
        state.successMessage = action.payload.message;
        state.error = null;
        if (typeof window !== 'undefined') {
          localStorage.setItem("token", action.payload.data.token);
          localStorage.setItem("user", JSON.stringify(action.payload.data));
        }
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.successMessage = null;
      })

      // ========================
      // PASSWORD RESET
      // ========================
      // Forgot Password
      .addCase(forgotPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.otpSent = true;
        state.currentPhone = action.meta.arg;
        state.successMessage = action.payload.message;
        state.error = null;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.otpSent = false;
        state.currentPhone = null;
        state.successMessage = null;
      })
      // Verify Reset OTP
      .addCase(verifyResetOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(verifyResetOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message;
        state.error = null;
      })
      .addCase(verifyResetOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.successMessage = null;
      })
      // Reset Password
      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.otpSent = false;
        state.currentPhone = null;
        state.successMessage = action.payload.message;
        state.error = null;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.successMessage = null;
      })

      // ========================
      // PROFILE MANAGEMENT
      // ========================
      // Get Profile
      .addCase(getProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.data;
        state.error = null;
        if (typeof window !== 'undefined') {
          localStorage.setItem("user", JSON.stringify(action.payload.data));
        }
      })
      .addCase(getProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Profile
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.data;
        state.successMessage = action.payload.message;
        state.error = null;
        if (typeof window !== 'undefined') {
          localStorage.setItem("user", JSON.stringify(action.payload.data));
        }
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.successMessage = null;
      })
      // Change Password
      .addCase(changePassword.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(changePassword.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message;
        state.error = null;
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.successMessage = null;
      })
      // Check Phone
      .addCase(checkPhone.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkPhone.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(checkPhone.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { 
  clearError, 
  clearSuccessMessage,
  logout, 
  resetOtpState, 
  setUser,
  setSuccessMessage 
} = authSlice.actions;

export default authSlice.reducer;