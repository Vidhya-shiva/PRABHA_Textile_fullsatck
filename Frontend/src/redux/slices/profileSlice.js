// In your authSlice.js file

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

// Load saved user
const savedData = JSON.parse(localStorage.getItem("currentUser")) || {};
const savedUser = savedData.user || null;
const savedToken = savedData.token || null;

// UPDATE PROFILE FROM BACKEND
export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (formData, { rejectWithValue, getState }) => {
    try {
      const token = getState().auth.token;

      const res = await api.put("/profile/update", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Make sure we're returning the complete response
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Unable to update profile"
      );
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: savedUser,
    token: savedToken,
    loading: false,
    error: null,
    successMessage: null,
  },

  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
    setSuccessMessage: (state, action) => {
      state.successMessage = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      localStorage.removeItem("currentUser");
    },
  },

  extraReducers: (builder) => {
    builder
      // -----------------------
      // UPDATE PROFILE
      // -----------------------
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        
        // Make sure we're getting the user data correctly
        if (action.payload && action.payload.user) {
          state.user = action.payload.user;
          state.successMessage = action.payload.message;

          // SAVE NEW DATA TO localStorage
          localStorage.setItem(
            "currentUser",
            JSON.stringify({
              token: state.token,
              user: state.user,
            })
          );
        } else {
          state.error = "Invalid response from server";
        }
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearSuccessMessage, setSuccessMessage, logout } =
  authSlice.actions;

export default authSlice.reducer;