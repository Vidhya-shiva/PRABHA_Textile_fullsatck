// components/MediaUploader.js
import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  addMedia,
  updateMediaItem,
  deleteMediaItem,
  fetchMedia,
} from "../../redux/slices/mediaSlice.js";

const MediaUploader = () => {
  const dispatch = useDispatch();
  const { media, status, error } = useSelector((state) => state.media);
  const { userInfo } = useSelector((state) => state.auth); // token

  const [formData, setFormData] = useState({
    type: "YouTube",
    url: "",
    banner: null,
    isLive: false,
  });

  const [editId, setEditId] = useState(null);
  const [saveStatus, setSaveStatus] = useState("");

  // Fetch media on load
  useEffect(() => {
    if (status === "idle") dispatch(fetchMedia());
  }, [status, dispatch]);

  // Handle change for text inputs and selects
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  // --- FIX IS HERE ---
  // Handle change specifically for the checkbox
  const handleCheckboxChange = (e) => {
    setFormData((prev) => ({ ...prev, isLive: e.target.checked }));
  };

  // Convert banner to Base64
  const handleBannerUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, banner: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setFormData({
      type: "YouTube",
      url: "",
      banner: null,
      isLive: false,
    });
    setEditId(null);
  };

  // Submit Media (Add / Update)
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.url.trim()) return alert("URL is required!");
    if (!formData.banner) return alert("Please upload a banner!");

    const payload = {
      mediaData: formData,
      token: userInfo?.token || "",
    };

    // Update
    if (editId) {
      dispatch(updateMediaItem({ id: editId, ...payload }))
        .unwrap()
        .then(() => {
          setSaveStatus("✅ Media updated successfully!");
          resetForm();
          setTimeout(() => setSaveStatus(""), 3000);
        })
        .catch((err) => {
          console.error(err);
          setSaveStatus(`❌ Update failed: ${err.message || ''}`);
        });
      return;
    }

    // Add New
    dispatch(addMedia(payload))
      .unwrap()
      .then(() => {
        setSaveStatus("✅ Media added successfully!");
        resetForm();
        setTimeout(() => setSaveStatus(""), 3000);
      })
      .catch((err) => {
        console.error(err);
        setSaveStatus(`❌ Failed to add media: ${err.message || ''}`);
      });
  };

  // Edit media
  const handleEdit = (id) => {
    const item = media.find((m) => m._id === id);
    if (!item) return;

    setFormData({
      type: item.type,
      url: item.url,
      banner: item.banner,
      isLive: item.isLive,
    });

    setEditId(id);
  };

  // Delete media
  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete?")) return;

    dispatch(deleteMediaItem({ id, token: userInfo?.token || "" }))
      .unwrap()
      .then(() => {
        setSaveStatus("🗑️ Media deleted successfully!");
        setTimeout(() => setSaveStatus(""), 3000);
      })
      .catch((err) => {
        console.error(err);
        setSaveStatus(`❌ Delete failed: ${err.message || ''}`);
      });
  };
  
  // Helper to get embed URL for display
  const getEmbedUrl = (url) => {
    if (!url) return "";
    try {
      if (url.includes("youtube.com/watch?v=")) {
        const id = url.split("v=")[1].split("&")[0];
        return `https://www.youtube.com/embed/${id}`;
      }
      if (url.includes("youtu.be/")) {
        const id = url.split("youtu.be/")[1].split("?")[0];
        return `https://www.youtube.com/embed/${id}`;
      }
      if (url.includes("instagram.com/reel/")) {
        const id = url.split("/reel/")[1].split("/")[0];
        return `https://www.instagram.com/reel/${id}/embed`;
      }
      return url;
    } catch {
      return url;
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* HEADER */}
      <div className="sticky top-0 bg-white border-b p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">🎬 Media Admin Panel</h1>
          <p className="text-gray-500 text-sm">
            {editId ? "Edit media entry" : "Add new media content"}
          </p>
        </div>

        {saveStatus && (
          <span
            className={`text-sm font-medium ${
              saveStatus.includes("✅") ? "text-green-600" : "text-red-600"
            }`}
          >
            {saveStatus}
          </span>
        )}
      </div>

      {/* FORM */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="bg-white shadow rounded-xl p-6 mb-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Type + URL */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="font-medium">Media Type</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full border p-2 rounded-lg"
                >
                  <option>YouTube</option>
                  <option>Instagram Reels</option>
                </select>
              </div>

               <div>
                <label className="font-medium">Media URL</label>
                <input
                  type="text"
                  placeholder="Enter YouTube/Reel URL"
                  name="url"
                  value={formData.url}
                  onChange={handleChange}
                  className="w-full border p-2 rounded-lg"
                />
              </div>
            </div>

            {/* Live toggle + Banner */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <label className="flex gap-2 items-center text-gray-700">
                {/* --- FIX IS HERE --- */}
                <input
                  type="checkbox"
                  checked={formData.isLive}
                  onChange={handleCheckboxChange} // Use the specific handler
                />
                🔴 Live Stream
              </label>

              <div>
                <label className="font-medium">Banner Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerUpload}
                  className="w-full border p-2 rounded-lg"
                />

                {formData.banner && (
                  <img
                    src={formData.banner}
                    alt="Banner preview"
                    className="w-32 h-20 mt-2 object-cover rounded border"
                  />
                )}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                {editId ? "📝 Update Media" : "➕ Add Media"}
              </button>

              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 bg-gray-500 text-white py-3 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* MEDIA LIST */}
        <div className="bg-white shadow rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4">
            Media Links ({media.length})
          </h2>

          {media.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 rounded-lg">
              <p className="text-gray-500 text-lg">No media added yet</p>
              <p className="text-gray-400 text-sm">
                Add your first media using the form
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {media.map((item) => (
                <div
                  key={item._id}
                  className="border rounded-lg overflow-hidden shadow"
                >
                  {item.banner && (
                    <img
                      src={item.banner}
                      alt={item.type}
                      className="w-full h-40 object-cover"
                    />
                  )}

                  <iframe
                    src={getEmbedUrl(item.url)}
                    className="w-full aspect-video"
                    title={item.type}
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                  ></iframe>

                  <div className="p-4">
                    <div className="flex justify-between mb-3">
                      <span className="text-indigo-600 font-medium">
                        {item.type}
                      </span>

                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          item.isLive
                            ? "bg-green-100 text-green-600"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.isLive ? "🔴 Live" : "📹 Recorded"}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(item._id)}
                        className="flex-1 bg-blue-50 text-blue-600 py-2 rounded hover:bg-blue-100 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="flex-1 bg-red-50 text-red-600 py-2 rounded hover:bg-red-100 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MediaUploader;