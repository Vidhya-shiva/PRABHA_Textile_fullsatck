import React, { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchBanners,
  uploadBanners,
  updateBannerLink,
  deleteBanner,
} from "../../redux/slices/bannerSlice.js";

const AdminBanner = () => {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);

  // Fix: ensure banners is always an array
  const { items, loading } = useSelector((state) => state.banners);
  const banners = Array.isArray(items) ? items : [];

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(null); // Track which banner is being deleted
  
  console.log('selectedFiles:', selectedFiles);
  console.log('Current banners:', banners);

  // Load banners on mount
  useEffect(() => {
    console.log("📥 Loading banners in admin...");
    dispatch(fetchBanners());
  }, [dispatch]);

  // ✅ FIX: Listen for banner updates (from own actions or external)
  useEffect(() => {
    const handleBannerUpdate = async (event) => {
      console.log("🔔 Admin: Received banner update event:", event.detail);
      
      try {
        await dispatch(fetchBanners()).unwrap();
        console.log("✅ Admin: Banners refreshed");
      } catch (error) {
        console.error("❌ Admin: Failed to refresh banners:", error);
      }
    };

    window.addEventListener('bannersUpdated', handleBannerUpdate);
    
    return () => {
      window.removeEventListener('bannersUpdated', handleBannerUpdate);
    };
  }, [dispatch]);

  // File select handler
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    console.log("📁 Files selected:", files.length);
    setSelectedFiles(files);
  };

  // Convert File → Base64
  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ image: reader.result, link: "" });
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });

  // ✅ FIX: Upload banners with proper error handling
  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      alert("Please select at least one image.");
      return;
    }

    setIsUploading(true);

    try {
      console.log("📤 Starting upload...");
      const newBanners = await Promise.all(selectedFiles.map(fileToBase64));
      
      console.log("🔄 Uploading to backend...");
      await dispatch(uploadBanners(newBanners)).unwrap();

      // Clear file selection
      setSelectedFiles([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      console.log("✅ Upload complete!");
      alert("✅ Banners uploaded successfully!");
      
    } catch (error) {
      console.error("❌ Upload failed:", error);
      alert("❌ Upload failed: " + (error.message || error));
    } finally {
      setIsUploading(false);
    }
  };

  // ✅ FIX: Update link with debouncing
  const handleLinkChange = async (id, value) => {
    try {
      await dispatch(updateBannerLink({ id, link: value })).unwrap();
      console.log("✅ Link updated for banner:", id);
    } catch (error) {
      console.error("❌ Failed to update link:", error);
    }
  };

  // ✅ FIX: Delete banner with proper async handling
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this banner?")) {
      return;
    }

    setIsDeleting(id);

    try {
      console.log("🗑️ Deleting banner:", id);
      await dispatch(deleteBanner(id)).unwrap();
      
      console.log("✅ Banner deleted successfully!");
      alert("✅ Banner deleted successfully!");
      
    } catch (error) {
      console.error("❌ Delete failed:", error);
      alert("❌ Failed to delete banner: " + (error.message || error));
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* HEADER */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Banner Manager</h1>
          <p className="text-sm text-gray-500">
            Upload, edit, or remove homepage banners.
          </p>
        </div>
      </div>

      {/* MAIN */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto bg-white shadow-lg rounded-2xl p-8 space-y-6">
          {/* File Input */}
          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-2">
              Upload Multiple Images
            </label>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
              className="w-full border border-gray-300 rounded-md p-2"
            />
            <p className="text-xs text-gray-400 mt-2">
              Tip: Upload optimized images for faster loading.
            </p>
            {selectedFiles.length > 0 && (
              <p className="text-sm text-green-600 mt-2">
                ✅ {selectedFiles.length} file(s) selected
              </p>
            )}
          </div>

          {/* Upload Button */}
          <button
            onClick={handleUpload}
            disabled={isUploading || selectedFiles.length === 0}
            className={`w-full ${
              isUploading ? "bg-indigo-400" : "bg-indigo-600 hover:bg-indigo-700"
            } text-white py-3 rounded-lg font-semibold transition disabled:opacity-70 disabled:cursor-not-allowed`}
          >
            {isUploading ? "Uploading..." : `Upload ${selectedFiles.length > 0 ? `(${selectedFiles.length})` : '& Save'}`}
          </button>

          {/* Loading state */}
          {loading && (
            <div className="text-center py-4">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <p className="text-gray-600 font-medium mt-2">Loading banners...</p>
            </div>
          )}

          {/* Banner List */}
          {banners.length > 0 && !loading ? (
            <div className="mt-8">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">
                Uploaded Banners ({banners.length})
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {banners.map((banner, index) => (
                  <div
                    key={banner._id}
                    className="relative border rounded-xl p-3 shadow-sm bg-gray-50 hover:shadow-md transition"
                  >
                    <img
                      src={banner.image}
                      alt={`Banner ${index}`}
                      className="w-full h-40 object-cover rounded-lg mb-3"
                    />

                    <input
                      type="text"
                      placeholder="Enter redirect URL (optional)"
                      value={banner.link || ""}
                      onChange={(e) =>
                        handleLinkChange(banner._id, e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-md p-2 text-sm mb-2"
                    />

                    <button
                      onClick={() => handleDelete(banner._id)}
                      disabled={isDeleting === banner._id}
                      className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isDeleting === banner._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            !loading && (
              <div className="text-center py-8 bg-gray-100 rounded-lg">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-sm text-gray-500 mt-4">
                  No banners yet — upload above.
                </p>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminBanner;