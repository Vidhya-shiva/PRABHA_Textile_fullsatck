// src/components/AdminOffers.jsx
import React, { useEffect, useState } from "react";
import { MdDelete } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchTimingBanner,
  saveTimingBanner,
} from "../../redux/slices/timingBannerSlice";

const AdminOffers = () => {
  const dispatch = useDispatch();
  const { banner, status } = useSelector((state) => state.timingBanner);

  const [offerData, setOfferData] = useState({
    enabled: false,
    title: "",
    start: "",
    end: "",
    image: "",
  });

  const [isModified, setIsModified] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  // Load from backend
  useEffect(() => {
    dispatch(fetchTimingBanner());
  }, [dispatch]);

  // Sync redux → local state
  useEffect(() => {
    if (banner) setOfferData(banner);
  }, [banner]);

  // Update timing banner local state
  const updateField = (field, value) => {
    setOfferData((prev) => ({ ...prev, [field]: value }));
    setIsModified(true);
  };

  // Save to backend
  const handleSave = () => {
    dispatch(saveTimingBanner(offerData))
      .unwrap()
      .then(() => {
        setSaveStatus("Saved successfully!");
        setIsModified(false);
        setTimeout(() => setSaveStatus(""), 2000);
      })
      .catch(() => {
        setSaveStatus("Error saving!");
      });
  };

  const timing = offerData;

  return (
    <div className="flex flex-col h-full bg-gray-50">

      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-6 flex justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Offer Controls</h1>
          <p className="text-sm text-gray-500">Manage timing banner</p>
        </div>

        <div className="flex gap-3 items-center">
          {saveStatus && (
            <span className="text-green-600 text-sm font-medium">{saveStatus}</span>
          )}
          <button
            onClick={handleSave}
            disabled={!isModified}
            className={`px-4 py-2 rounded-lg font-medium ${
              isModified
                ? "bg-indigo-600 text-white"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            Save Changes
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="bg-white shadow-md rounded-xl p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">⏳ Timing Banner</h2>

          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={timing.enabled}
                onChange={() => updateField("enabled", !timing.enabled)}
                className="rounded border-gray-300 text-indigo-600"
              />
              <label className="text-lg font-medium">Enable Timing Banner</label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block font-medium mb-1">Banner Title</label>
                <input
                  type="text"
                  value={timing.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  className="w-full border rounded-lg p-2"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium mb-1">Start Time</label>
                  <input
                    type="datetime-local"
                    value={timing.start}
                    onChange={(e) => updateField("start", e.target.value)}
                    className="w-full border rounded-lg p-2"
                  />
                </div>

                <div>
                  <label className="block font-medium mb-1">End Time</label>
                  <input
                    type="datetime-local"
                    value={timing.end}
                    onChange={(e) => updateField("end", e.target.value)}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block font-medium mb-2">Banner Image</label>

              {timing.image ? (
                <div className="relative w-full max-w-md">
                  <img
                    src={timing.image}
                    className="w-full h-40 object-cover rounded-lg border"
                    alt="Banner"
                  />

                  <button
                    onClick={() => updateField("image", "")}
                    className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-lg"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed rounded-lg p-6 text-center max-w-md">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => updateField("image", ev.target.result);
                      reader.readAsDataURL(file);
                    }}
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    Click to upload or drag & drop
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default AdminOffers;