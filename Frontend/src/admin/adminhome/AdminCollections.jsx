import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MdDelete } from "react-icons/md";
import {
  fetchCollections,
  createCollection,
  updateCollection,
  deleteCollection,
  toggleCollectionEnabled,
  toggleOfferEnabled,
} from "../../redux/slices/collectionSlice";
import AddCustomCollection from "../adminminions/AddCustomCollection";

const AdminCollections = () => {
  const dispatch = useDispatch();
  const { items: collections, loading, error } = useSelector((state) => state.collections);

  const [localChanges, setLocalChanges] = useState({});
  const [isModified, setIsModified] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [dragOver, setDragOver] = useState(null);

  // Normalize key name
  const normalize = (str) => str.trim().replace(/\s+/g, "_");

  // Load collections on mount
  useEffect(() => {
    dispatch(fetchCollections());
  }, [dispatch]);

  // Initialize local changes when collections are loaded
  useEffect(() => {
    if (collections.length > 0 && Object.keys(localChanges).length === 0) {
      const changes = {};
      collections.forEach((col) => {
        changes[col._id] = {
          enabled: col.enabled,
          image: col.image,
          offerEnabled: col.offerEnabled,
        };
      });
      setLocalChanges(changes);
    }
  }, [collections]);

  // Toggle enable/disable (local state only)
  const toggleControl = (id) => {
    setLocalChanges((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        enabled: !prev[id]?.enabled,
      },
    }));
    setIsModified(true);
  };

  // Toggle offer enable/disable (local state only)
  const toggleOffer = (id) => {
    setLocalChanges((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        offerEnabled: !prev[id]?.offerEnabled,
      },
    }));
    setIsModified(true);
  };

  // Check if disabled
  const isDisabled = (id) => !localChanges[id]?.enabled;
  const isOfferEnabled = (id) => localChanges[id]?.offerEnabled;

  // Save all changes to backend
  const handleSaveChanges = async () => {
    try {
      // Update each collection that has changes
      const updatePromises = Object.keys(localChanges).map((id) => {
        const original = collections.find((c) => c._id === id);
        if (original) {
          const hasChanges =
            original.enabled !== localChanges[id].enabled ||
            original.image !== localChanges[id].image ||
            original.offerEnabled !== localChanges[id].offerEnabled;

          if (hasChanges) {
            return dispatch(
              updateCollection({
                id,
                updateData: localChanges[id],
              })
            );
          }
        }
        return null;
      });

      await Promise.all(updatePromises.filter(Boolean));

      // Refresh collections
      await dispatch(fetchCollections());

      setIsModified(false);
      setSaveStatus("✅ Collections & Offers updated successfully!");
      setTimeout(() => setSaveStatus(""), 3000);
    } catch (error) {
      console.error("Save error:", error);
      setSaveStatus("❌ Failed to save changes");
      setTimeout(() => setSaveStatus(""), 3000);
    }
  };

  // Add custom collection
  const handleAddCustomCollection = async (data) => {
    const collectionName = data.collection.trim();

    try {
      await dispatch(
        createCollection({
          name: collectionName,
          enabled: true,
          image: "",
          offerEnabled: false,
          isDefault: false,
        })
      ).unwrap();

      alert("✅ Custom collection added successfully!");
      setIsModified(false);
    } catch (error) {
      console.error("Create error:", error);
      alert("❌ Failed to add custom collection");
    }
  };

  // Delete custom collection
  const handleDeleteCustomCollection = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await dispatch(deleteCollection(id)).unwrap();
        
        // Remove from local changes
        setLocalChanges((prev) => {
          const updated = { ...prev };
          delete updated[id];
          return updated;
        });
        
        alert("✅ Collection deleted successfully!");
      } catch (error) {
        console.error("Delete error:", error);
        alert("❌ Failed to delete collection");
      }
    }
  };

  // Drag handlers
  const handleDragOver = (e, id) => {
    e.preventDefault();
    setDragOver(id);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(null);
  };

  const handleDrop = (e, id) => {
    e.preventDefault();
    setDragOver(null);

    const files = e.dataTransfer.files;
    if (files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith("image/")) {
      alert("❌ Please drop an image file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const imageData = event.target.result;
      setLocalChanges((prev) => ({
        ...prev,
        [id]: { ...prev[id], image: imageData },
      }));
      setIsModified(true);
    };
    reader.readAsDataURL(file);
  };

  // Remove image
  const handleRemoveImage = (id) => {
    setLocalChanges((prev) => ({
      ...prev,
      [id]: { ...prev[id], image: "" },
    }));
    setIsModified(true);
  };

  // File input change
  const handleFileInputChange = (e, id) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setLocalChanges((prev) => ({
          ...prev,
          [id]: { ...prev[id], image: event.target.result },
        }));
        setIsModified(true);
      };
      reader.readAsDataURL(file);
    }
  };

  // Separate default and custom collections
  const defaultCollections = collections.filter((col) => col.isDefault);
  const customCollections = collections.filter((col) => !col.isDefault);

  if (loading && collections.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading collections...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Global Collection Controls
          </h1>
          <p className="text-sm text-gray-500">
            Enable or disable product collections globally and manage offers
          </p>
        </div>
        <div className="flex gap-3 mt-3 sm:mt-0">
          {isModified && (
            <button
              onClick={handleSaveChanges}
              disabled={loading}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          )}
        </div>
      </div>

      {/* Save status */}
      {saveStatus && (
        <div
          className={`text-center text-sm py-2 border-b ${
            saveStatus.includes("✅")
              ? "bg-green-50 text-green-700 border-green-200"
              : "bg-red-50 text-red-700 border-red-200"
          }`}
        >
          {saveStatus}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="text-center text-sm py-2 bg-red-50 text-red-700 border-b border-red-200">
          ❌ {error.message || "An error occurred"}
        </div>
      )}

      {/* Add Custom Collection */}
      <div className="py-6 px-5">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">
          ➕ Add Custom Collection
        </h2>
        <AddCustomCollection onAdd={handleAddCustomCollection} />
      </div>

      {/* Collections */}
      <div className="flex-1 overflow-y-auto p-6 bg-white">
        <div className="border border-gray-200 rounded-xl shadow-sm">
          <div className="bg-indigo-100 rounded-t-xl px-4 py-3">
            <h2 className="font-bold text-lg text-gray-800">
              Collections & Offers
            </h2>
            <p className="text-sm text-gray-600">
              Enable collections and create special offers
            </p>
          </div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {/* Default Collections */}
            {defaultCollections.map((col) => (
              <div
                key={col._id}
                className={`flex flex-col gap-2 p-3 rounded-lg border transition-all duration-200 ${
                  isDisabled(col._id)
                    ? "bg-red-50 border-red-300"
                    : "bg-green-50 border-green-300"
                } ${
                  dragOver === col._id
                    ? "ring-2 ring-indigo-500 bg-indigo-50"
                    : ""
                }`}
                onDragOver={(e) => handleDragOver(e, col._id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col._id)}
              >
                <div className="relative group">
                  {localChanges[col._id]?.image ? (
                    <>
                      <img
                        src={localChanges[col._id].image}
                        alt={col.name}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        onClick={() => handleRemoveImage(col._id)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove image"
                      >
                        <MdDelete size={14} />
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500 text-sm text-center p-2">
                      Drag & drop image here
                      <br />
                      <span className="text-xs">or click to select</span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => handleFileInputChange(e, col._id)}
                  />
                </div>

                <label
                  className={`flex items-center gap-2 text-sm font-medium ${
                    isDisabled(col._id) ? "text-red-600" : "text-green-600"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={!isDisabled(col._id)}
                    onChange={() => toggleControl(col._id)}
                    className="rounded border-gray-300"
                  />
                  {col.name}
                </label>

                {/* Offer Section */}
                <div className="mt-2 pt-2 border-t border-gray-200">
                  <label className="flex items-center gap-2 text-sm font-medium text-purple-700">
                    <input
                      type="checkbox"
                      checked={isOfferEnabled(col._id)}
                      onChange={() => toggleOffer(col._id)}
                      className="rounded border-gray-300"
                    />
                    Enable Offer
                  </label>
                </div>
              </div>
            ))}

            {/* Custom Collections */}
            {customCollections.map((col) => (
              <div
                key={col._id}
                className={`flex flex-col gap-2 p-3 rounded-lg border transition-all duration-200 ${
                  isDisabled(col._id)
                    ? "bg-red-50 border-red-300"
                    : "bg-yellow-50 border-yellow-300"
                } ${
                  dragOver === col._id
                    ? "ring-2 ring-indigo-500 bg-indigo-50"
                    : ""
                }`}
                onDragOver={(e) => handleDragOver(e, col._id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col._id)}
              >
                <div className="relative group">
                  {localChanges[col._id]?.image ? (
                    <>
                      <img
                        src={localChanges[col._id].image}
                        alt={col.name}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        onClick={() => handleRemoveImage(col._id)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove image"
                      >
                        <MdDelete size={14} />
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500 text-sm text-center p-2">
                      Drag & drop image here
                      <br />
                      <span className="text-xs">or click to select</span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => handleFileInputChange(e, col._id)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <label
                    className={`flex items-center gap-2 text-sm font-medium flex-1 ${
                      isDisabled(col._id) ? "text-red-600" : "text-yellow-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={!isDisabled(col._id)}
                      onChange={() => toggleControl(col._id)}
                      className="rounded border-gray-300"
                    />
                    {col.name}
                  </label>

                  <button
                    onClick={() => handleDeleteCustomCollection(col._id, col.name)}
                    className="text-red-500 hover:text-red-700 text-sm ml-2"
                    title="Delete this custom collection"
                  >
                    <MdDelete size={16} />
                  </button>
                </div>

                {/* Offer Section for Custom Collections */}
                <div className="mt-2 pt-2 border-t border-gray-200">
                  <label className="flex items-center gap-2 text-sm font-medium text-purple-700">
                    <input
                      type="checkbox"
                      checked={isOfferEnabled(col._id)}
                      onChange={() => toggleOffer(col._id)}
                      className="rounded border-gray-300"
                    />
                    Enable Offer
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCollections;