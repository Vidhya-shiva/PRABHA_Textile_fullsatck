// redux/slices/instructionSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// ✅ Define base API URL
const API_BASE_URL = `${import.meta.env.VITE_BACKEND_URL}`;
const INSTRUCTION_API_URL = `${API_BASE_URL}/instructions`;

// ========================================
// 📹 ASYNC THUNKS (API Calls)
// ========================================

// 1️⃣ Fetch all instructions
export const fetchInstructions = createAsyncThunk(
  "instructions/fetchInstructions",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const response = await axios.get(`${INSTRUCTION_API_URL}?${queryParams}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 2️⃣ Fetch single instruction by ID
export const fetchInstructionById = createAsyncThunk(
  "instructions/fetchInstructionById",
  async (id, { rejectWithValue }) => {
    try {
      console.log("📡 API Call: Fetching instruction with ID:", id);
      const response = await axios.get(`${INSTRUCTION_API_URL}/${id}`);
      console.log("✅ API Response:", response.data);
      return response.data.instruction;
    } catch (error) {
      console.error("❌ API Error:", error.response?.data || error.message);
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

// 3️⃣ Create new instruction
export const createInstruction = createAsyncThunk(
  "instructions/createInstruction",
  async (instructionData, { rejectWithValue }) => {
    try {
      const response = await axios.post(INSTRUCTION_API_URL, instructionData);
      return response.data.instruction;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 4️⃣ Update instruction
export const updateInstruction = createAsyncThunk(
  "instructions/updateInstruction",
  async ({ id, instructionData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${INSTRUCTION_API_URL}/${id}`, instructionData);
      return response.data.instruction;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 5️⃣ Delete instruction (soft delete)
export const deleteInstruction = createAsyncThunk(
  "instructions/deleteInstruction",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.delete(`${INSTRUCTION_API_URL}/${id}`);
      return response.data.instruction;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 6️⃣ Permanently delete instruction
export const permanentlyDeleteInstruction = createAsyncThunk(
  "instructions/permanentlyDeleteInstruction",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`${INSTRUCTION_API_URL}/${id}/permanent`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// ========================================
// 📹 SLICE
// ========================================

const instructionSlice = createSlice({
  name: "instructions",
  initialState: {
    items: [], // All instructions
    currentInstruction: null, // Single instruction details
    totalCount: 0,
    loading: false,
    error: null,
    success: false,
  },
  reducers: {
    // Clear error
    clearError: (state) => {
      state.error = null;
    },
    // Clear success message
    clearSuccess: (state) => {
      state.success = false;
    },
    // Clear current instruction
    clearCurrentInstruction: (state) => {
      state.currentInstruction = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    // ========================================
    // FETCH ALL INSTRUCTIONS
    // ========================================
    builder
      .addCase(fetchInstructions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInstructions.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.instructions || [];
        state.totalCount = action.payload.count || 0;
      })
      .addCase(fetchInstructions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // FETCH SINGLE INSTRUCTION
    // ========================================
    builder
      .addCase(fetchInstructionById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.currentInstruction = null;
      })
      .addCase(fetchInstructionById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentInstruction = action.payload;
        state.error = null;
      })
      .addCase(fetchInstructionById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || { message: "Failed to fetch instruction" };
        state.currentInstruction = null;
      });

    // ========================================
    // CREATE INSTRUCTION
    // ========================================
    builder
      .addCase(createInstruction.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createInstruction.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.items.push(action.payload);
      })
      .addCase(createInstruction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // UPDATE INSTRUCTION
    // ========================================
    builder
      .addCase(updateInstruction.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateInstruction.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        const index = state.items.findIndex((i) => i.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.currentInstruction?.id === action.payload.id) {
          state.currentInstruction = action.payload;
        }
      })
      .addCase(updateInstruction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // DELETE INSTRUCTION
    // ========================================
    builder
      .addCase(deleteInstruction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteInstruction.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        // Update the instruction in items array (soft delete)
        const index = state.items.findIndex((i) => i.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(deleteInstruction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // PERMANENTLY DELETE INSTRUCTION
    // ========================================
    builder
      .addCase(permanentlyDeleteInstruction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(permanentlyDeleteInstruction.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        // Remove instruction from items array
        state.items = state.items.filter((i) => i.id !== action.payload);
      })
      .addCase(permanentlyDeleteInstruction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearSuccess, clearCurrentInstruction } = instructionSlice.actions;
export default instructionSlice.reducer;