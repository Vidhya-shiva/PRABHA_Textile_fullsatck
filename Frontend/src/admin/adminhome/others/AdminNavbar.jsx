import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchNavItems, saveNavItem, mergeNavItems } from "../../../redux/slices/navSlice";

const AdminNavbar = () => {
  const dispatch = useDispatch();
  const { navItems, loading } = useSelector((state) => state.nav);
  const [localNavItems, setLocalNavItems] = useState([]);
  const [saving, setSaving] = useState(false);

  // Default menu structure (same as frontend)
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
        { name: "Between 501 To 1000", path: "/between501to1000" },
        { name: "Between 1001 To 2000", path: "/between1001to2000" },
        { name: "Above 2000", path: "/above2000" },
      ],
    },
    { name: "Offers", path: "/offers", dropdown: false },
  ];

  // Fetch and merge nav items
  useEffect(() => {
    const initializeNavItems = async () => {
      try {
        const result = await dispatch(fetchNavItems()).unwrap();
        dispatch(mergeNavItems({
          backendItems: result,
          defaultItems: defaultMenu
        }));
      } catch (error) {
        dispatch(mergeNavItems({
          backendItems: [],
          defaultItems: defaultMenu
        }));
      }
    };

    initializeNavItems();
  }, [dispatch]);

  // ✅ FIX: Update local state when Redux state changes
  useEffect(() => {
    if (navItems && navItems.length > 0) {
      console.log("📥 Redux navItems changed, updating local state:", navItems);
      // Create a deep copy to avoid mutation issues
      const navItemsCopy = JSON.parse(JSON.stringify(navItems));
      setLocalNavItems(navItemsCopy);
    } else {
      console.log("📥 No navItems, using default menu");
      setLocalNavItems(JSON.parse(JSON.stringify(defaultMenu)));
    }
  }, [navItems]); // This will trigger whenever Redux navItems change

  const saveChanges = async () => {
    try {
      setSaving(true);
      
      // Prepare data for backend - only send what backend expects
      const itemsToSave = localNavItems.map(item => ({
        name: item.name,
        dropdown: item.dropdown,
        children: item.children ? item.children.map(child => ({
          name: child.name
        })) : [],
        // Include _id if it exists for updates
        ...(item._id && { _id: item._id })
      }));

      console.log("💾 Saving nav items:", itemsToSave);

      // Save each nav item to backend
      for (const item of itemsToSave) {
        await dispatch(saveNavItem(item)).unwrap();
      }
      
      console.log("✅ Save complete, force refreshing...");
      
      // ✅ Force fresh fetch after save
      const result = await dispatch(fetchNavItems()).unwrap();
      
      console.log("📦 Fresh data from backend:", result);
      
      // ✅ Force merge with fresh data - this will trigger the useEffect above
      dispatch(mergeNavItems({
        backendItems: result,
        defaultItems: defaultMenu
      }));
      
      // ✅ Trigger event for Navbar.jsx to refresh
      window.dispatchEvent(new CustomEvent('navbarUpdated', { 
        detail: { timestamp: Date.now() } 
      }));
      
      console.log("✅ Admin Navbar: Data refreshed and event triggered!");
      alert("Navbar updated successfully!");
      
    } catch (error) {
      console.error("❌ Failed to save navbar:", error);
      alert("Failed to save navbar changes: " + (error.message || error));
    } finally {
      setSaving(false);
    }
  };

  const updateMenu = (index, newName) => {
    console.log(`✏️ Updating menu item ${index} to:`, newName);
    const updated = localNavItems.map((item, i) => {
      if (i === index) {
        return { ...item, name: newName };
      }
      return item;
    });
    setLocalNavItems(updated);
  };

  const updateChildItem = (parentIndex, childIndex, newName) => {
    console.log(`✏️ Updating child item ${parentIndex}-${childIndex} to:`, newName);
    const updated = localNavItems.map((item, i) => {
      if (i === parentIndex && item.children) {
        const updatedChildren = item.children.map((child, j) => {
          if (j === childIndex) {
            return { ...child, name: newName };
          }
          return child;
        });
        return { ...item, children: updatedChildren };
      }
      return item;
    });
    setLocalNavItems(updated);
  };

  if (loading && localNavItems.length === 0) {
    return (
      <div className="flex flex-col h-full bg-gray-50">
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-5 sm:p-6">
          <h1 className="text-2xl font-bold text-gray-800">Edit Navbar Menu</h1>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
          <div className="text-gray-500">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* ===== HEADER ===== */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Edit Navbar Menu</h1>
          <p className="text-sm text-gray-500">
            Modify navigation menu items and structure.
          </p>
        </div>
        
        <button
          onClick={saveChanges}
          disabled={saving || loading}
          className="mt-3 sm:mt-0 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-medium transition duration-300 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="bg-white shadow-md rounded-xl p-6">
          <div className="space-y-4">
            {localNavItems.map((item, index) => (
              <div key={item._id || index} className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                {/* Menu Item Header */}
                <div className="flex gap-4 mb-3">
                  <input
                    value={item.name}
                    onChange={(e) => updateMenu(index, e.target.value)}
                    className="border border-gray-300 rounded-lg p-2 flex-1 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
                    placeholder="Menu Name"
                  />
                </div>

                {/* Dropdown Children */}
                {item.dropdown && item.children && item.children.length > 0 && (
                  <div className="pl-6 border-l-2 border-indigo-200 mt-3">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-medium text-gray-700">Dropdown Items</h3>
                    </div>
                    
                    {item.children.map((child, childIndex) => (
                      <div key={child._id || childIndex} className="flex gap-3 mb-3 items-center">
                        <input
                          value={child.name}
                          onChange={(e) => updateChildItem(index, childIndex, e.target.value)}
                          className="border border-gray-300 rounded-lg p-2 flex-1 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
                          placeholder="Dropdown Item Name"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminNavbar;