import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/navbar`;

// ✅ FIXED: Updated default menu structure with correct paths
const defaultMenu = [
  { name: "Home", path: "/", dropdown: false },
  { name: "Collection", path: "/collection", dropdown: false },
  { name: "Prabha Hot Collection", path: "/prabhaHotCollection", dropdown: false },
  { name: "New Arrivals", path: "/newarrivals", dropdown: false },
  {
    name: "Below 499", 
    path: "/below499", 
    dropdown: true,
    children: [
      { name: "Between 501 To 1000", path: "/price-range/501-1000" }, // ✅ Fixed
      { name: "Between 1001 To 2000", path: "/price-range/1001-2000" }, // ✅ Fixed
      { name: "Above 2000", path: "/price-range/above-2000" }, // ✅ Fixed
    ],
  },
  { name: "Offers", path: "/offers", dropdown: false },
];

// Fetch all nav items
export const fetchNavItems = createAsyncThunk(
  'nav/fetchNavItems',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(API_BASE);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch nav items');
    }
  }
);

// Save or update a nav item
export const saveNavItem = createAsyncThunk(
  'nav/saveNavItem',
  async (item, { rejectWithValue }) => {
    try {
      let res;
      if (item._id) {
        // Update existing item
        res = await axios.put(`${API_BASE}/${item._id}`, item);
      } else {
        // Create new item
        res = await axios.post(API_BASE, item);
      }
      return res.data.item;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to save nav item');
    }
  }
);

const navSlice = createSlice({
  name: 'nav',
  initialState: {
    navItems: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    // Add a new reducer to merge backend data with frontend structure
    mergeNavItems: (state, action) => {
      const { backendItems, defaultItems } = action.payload;
      
      if (!backendItems || backendItems.length === 0) {
        state.navItems = defaultItems;
        return;
      }

      // Merge backend names with frontend structure
      const mergedItems = defaultItems.map((defaultItem, index) => {
        const backendItem = backendItems[index];
        
        if (backendItem) {
          return {
            ...defaultItem, // Keep frontend structure (path, dropdown, children)
            name: backendItem.name, // Use name from backend
            _id: backendItem._id, // Keep backend ID for updates
            children: defaultItem.children ? defaultItem.children.map((defaultChild, childIndex) => {
              const backendChild = backendItem.children?.[childIndex];
              return {
                ...defaultChild, // Keep frontend child structure (path)
                name: backendChild?.name || defaultChild.name, // Use backend child name if available
                _id: backendChild?._id
              };
            }) : undefined
          };
        }
        return defaultItem;
      });

      state.navItems = mergedItems;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch cases
      .addCase(fetchNavItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNavItems.fulfilled, (state, action) => {
        state.loading = false;
        // Merge backend data with default menu structure to ensure paths exist
        if (action.payload && action.payload.length > 0) {
          const mergedItems = defaultMenu.map((defaultItem, index) => {
            const backendItem = action.payload[index];
            if (backendItem) {
              return {
                ...defaultItem,
                name: backendItem.name,
                _id: backendItem._id,
                children: defaultItem.children ? defaultItem.children.map((defaultChild, childIndex) => {
                  const backendChild = backendItem.children?.[childIndex];
                  return {
                    ...defaultChild,
                    name: backendChild?.name || defaultChild.name,
                    _id: backendChild?._id
                  };
                }) : undefined
              };
            }
            return defaultItem;
          });
          state.navItems = mergedItems;
        } else {
          // If no backend data, use default menu
          state.navItems = defaultMenu;
        }
      })
      .addCase(fetchNavItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        // Use default menu if fetch fails
        state.navItems = defaultMenu;
      })
      // Save cases
      .addCase(saveNavItem.fulfilled, (state, action) => {
        const savedItem = action.payload;
        const index = state.navItems.findIndex((item) => item._id === savedItem._id);
        
        if (index >= 0) {
          // Update existing item while preserving paths
          state.navItems[index] = {
            ...state.navItems[index], // Keep existing structure with paths
            name: savedItem.name, // Update name from saved item
            children: state.navItems[index].children ? state.navItems[index].children.map((child, childIndex) => ({
              ...child, // Keep child structure with path
              name: savedItem.children?.[childIndex]?.name || child.name // Update child name
            })) : undefined
          };
        } else {
          // For new items, find matching default item to get path
          const defaultItem = defaultMenu.find(item => 
            item.name.toLowerCase() === savedItem.name.toLowerCase()
          ) || defaultMenu[0];
          
          const mergedItem = {
            ...defaultItem,
            ...savedItem,
            children: defaultItem.children ? defaultItem.children.map((defaultChild, childIndex) => ({
              ...defaultChild,
              ...savedItem.children?.[childIndex]
            })) : undefined
          };
          
          state.navItems.push(mergedItem);
        }
        
        window.dispatchEvent(new Event('navUpdated'));
      });
  },
});

export const { clearError, mergeNavItems } = navSlice.actions;
export { defaultMenu };
export default navSlice.reducer;