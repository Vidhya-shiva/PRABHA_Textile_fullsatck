import React, { useState } from "react";

const predefinedSizes = ["S", "M", "L", "XL", "XXL", "XXXL"];
const predefinedAgeRanges = ["0-2", "3-5", "6-8", "9-11", "12-14"];
const predefinedMeters = ["3", "4", "5", "6", "6.5", "7"];

const StockDetails = ({ 
  formData, 
  setFormData, 
  showAge = false, 
  showSizes = false, 
  showSareeMeters = false 
}) => {
  const [newSize, setNewSize] = useState("");
  const [newAgeRange, setNewAgeRange] = useState("");
  const [newMeter, setNewMeter] = useState("");
  const [newColor, setNewColor] = useState({});
  const [colorNames, setColorNames] = useState({});
  const [dragColor, setDragColor] = useState(null);

  // Determine mode based on props
  const mode = showSizes ? "size" : showAge ? "age" : showSareeMeters ? "meter" : "size";

  // Ensure we have an object
  const stock = formData.stockDetails || {};

  // --------------------------------------------
  // Generic helpers
  // --------------------------------------------
  const setStock = (updater) => {
    setFormData((prev) => ({ ...prev, stockDetails: updater }));
  };

  // Toggle an itemKey (size / age / meter)
  const handleToggleItem = (itemKey) => {
    const updated = { ...(formData.stockDetails || {}) };
    if (updated[itemKey]) delete updated[itemKey];
    else updated[itemKey] = {};
    setStock(updated);
  };

  // Add custom item depending on mode
  const handleAddCustom = () => {
    if (mode === "size") return handleAddCustomSize();
    if (mode === "age") return handleAddCustomAgeRange();
    if (mode === "meter") return handleAddCustomMeter();
  };

  // --- Custom size ---
  const handleAddCustomSize = () => {
    const size = (newSize || "").trim().toUpperCase();
    if (!size) return;
    const updated = { ...(formData.stockDetails || {}) };
    if (!updated[size]) updated[size] = {};
    setStock(updated);
    setNewSize("");
  };

  // --- Custom age range ---
  const handleAddCustomAgeRange = () => {
    const ageRange = (newAgeRange || "").trim();
    if (!ageRange) return;
    const updated = { ...(formData.stockDetails || {}) };
    if (!updated[ageRange]) updated[ageRange] = {};
    setStock(updated);
    setNewAgeRange("");
  };

  // --- Custom meter ---
  const handleAddCustomMeter = () => {
    let meterStr = (newMeter || "").trim();
    if (!meterStr) return;
    const parsed = parseFloat(meterStr);
    if (Number.isNaN(parsed)) return;
    meterStr = parsed.toString();
    const updated = { ...(formData.stockDetails || {}) };
    if (!updated[meterStr]) updated[meterStr] = {};
    setStock(updated);
    setNewMeter("");
  };

  // --------------------------------------------
  // Color operations for a given itemKey
  // --------------------------------------------
  const addColor = (itemKey) => {
    const color = (newColor[itemKey] || "").trim();
    if (!color) return;
    const updated = { ...(formData.stockDetails || {}) };
    if (!updated[itemKey]) updated[itemKey] = {};

    const isHex = /^#([0-9A-F]{3}){1,2}$/i.test(color);
    const codename = isHex ? colorNames[itemKey] || "" : color;

    if (!updated[itemKey][color])
      updated[itemKey][color] = { codename, images: [], quantity: "" };

    setStock(updated);
    setNewColor((p) => ({ ...p, [itemKey]: "" }));
    setColorNames((p) => ({ ...p, [itemKey]: "" }));
  };

  const removeColor = (itemKey, color) => {
    const updated = { ...(formData.stockDetails || {}) };
    if (!updated[itemKey]) return;
    delete updated[itemKey][color];
    setStock(updated);
  };

  // Image upload (reads as base64)
  const handleImageUpload = (e, itemKey, color) => {
    const files = Array.from(e.target.files || []);
    const validImages = files.filter((f) => f.type.startsWith("image/"));
    const readers = validImages.map(
      (file) =>
        new Promise((res) => {
          const reader = new FileReader();
          reader.onload = () => res(reader.result);
          reader.readAsDataURL(file);
        })
    );

    Promise.all(readers).then((base64s) => {
      const updated = { ...(formData.stockDetails || {}) };
      if (!updated[itemKey]) updated[itemKey] = {};
      if (!updated[itemKey][color])
        updated[itemKey][color] = { codename: "", images: [], quantity: "" };
      updated[itemKey][color].images = [
        ...(updated[itemKey][color].images || []),
        ...base64s,
      ];
      setStock(updated);
    });
  };

  const removeImage = (itemKey, color, index) => {
    const updated = { ...(formData.stockDetails || {}) };
    if (!updated[itemKey] || !updated[itemKey][color]) return;
    updated[itemKey][color].images = updated[itemKey][color].images.filter(
      (_, i) => i !== index
    );
    setStock(updated);
  };

  const handleQuantityChange = (itemKey, color, value) => {
    const updated = { ...(formData.stockDetails || {}) };
    if (!updated[itemKey]) updated[itemKey] = {};
    if (!updated[itemKey][color])
      updated[itemKey][color] = { codename: "", images: [], quantity: "" };
    updated[itemKey][color].quantity = value;
    setStock(updated);
  };

  // Selected items (size/age/meter)
  const selectedItems = Object.keys(formData.stockDetails || {});

  // convenience UI labels
  const titleMap = {
    size: { label: "Size", predefined: predefinedSizes },
    age: { label: "Age Range", predefined: predefinedAgeRanges },
    meter: { label: "Meter (m)", predefined: predefinedMeters },
  };
  const ui = titleMap[mode];

  return (
    <div className="border-t-2 pt-5 mt-5">
      <h2 className="text-lg font-bold text-indigo-700 mb-4">Stock Details</h2>

      {/* ---------- Mode specific selectors ---------- */}
      <div>
        <label className="block font-medium mb-1">Select {ui.label}s</label>
        <div className="flex flex-wrap gap-2 mb-3">
          {ui.predefined.map((it) => (
            <button
              key={it}
              type="button"
              onClick={() => handleToggleItem(it)}
              className={`px-3 py-1 rounded-lg border text-sm transition-all ${
                (formData.stockDetails || {})[it]
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-700 border-gray-300 hover:border-blue-400"
              }`}
            >
              {mode === "meter" ? `${it}m` : it}
            </button>
          ))}
        </div>
      </div>

      {/* ---------- Custom add controls ---------- */}
      <div className="flex flex-col gap-3 mb-5">
        {mode === "size" && (
          <div className="flex gap-2 items-center">
            <input
              type="text"
              value={newSize}
              onChange={(e) => setNewSize(e.target.value)}
              placeholder="Add custom size (e.g. 42, 44)"
              className="flex-1 border rounded-lg p-2 text-sm"
            />
            <button
              type="button"
              onClick={handleAddCustomSize}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm transition"
            >
              Add
            </button>
          </div>
        )}

        {mode === "age" && (
          <div className="flex gap-2 items-center">
            <input
              type="text"
              value={newAgeRange}
              onChange={(e) => setNewAgeRange(e.target.value)}
              placeholder="Add custom age range (e.g. 15-18 Years)"
              className="flex-1 border rounded-lg p-2 text-sm"
            />
            <button
              type="button"
              onClick={handleAddCustomAgeRange}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm transition"
            >
              Add
            </button>
          </div>
        )}

        {mode === "meter" && (
          <div className="flex gap-2 items-center">
            <input
              type="number"
              step="0.1"
              value={newMeter}
              onChange={(e) => setNewMeter(e.target.value)}
              placeholder="Add custom meter (e.g. 6 or 6.5)"
              className="flex-1 border rounded-lg p-2 text-sm"
            />
            <button
              type="button"
              onClick={handleAddCustomMeter}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm transition"
            >
              Add
            </button>
          </div>
        )}

        {/* list custom entries (non-predefined) with remove */}
        <div>
          {Object.keys(formData.stockDetails || {})
            .filter((k) => !ui.predefined.includes(k))
            .map((k) => (
              <div
                key={k}
                className="inline-flex items-center gap-2 bg-gray-100 border rounded-lg px-3 py-1 mr-2 mb-2 text-sm"
              >
                <span className="font-medium text-gray-700">
                  {mode === "meter" ? `${k}m` : k}
                </span>
                <button
                  type="button"
                  onClick={() => handleToggleItem(k)}
                  className="bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center hover:bg-red-600 transition"
                  title={`Remove ${k}`}
                >
                  ×
                </button>
              </div>
            ))}
        </div>
      </div>

      {/* ---------- For each selected itemKey, show color / images / qty ---------- */}
      {selectedItems.map((itemKey) => (
        <div key={itemKey} className="mt-5 border-t pt-4">
          <h3 className="text-md font-semibold text-gray-800 mb-2">
            {ui.label}: {mode === "meter" ? `${itemKey}m` : itemKey}
          </h3>

          {/* Add Color */}
          <div className="flex gap-2 mb-4 flex-wrap">
            <input
              type="text"
              value={newColor[itemKey] || ""}
              onChange={(e) =>
                setNewColor((prev) => ({ ...prev, [itemKey]: e.target.value }))
              }
              placeholder="Enter color name or hex code (#FF5733)"
              className="flex-1 border rounded-lg p-2 text-sm"
            />

            {/* Codename Input (only when hex) */}
            {/^\#([0-9A-F]{3}){1,2}$/i.test(newColor[itemKey] || "") && (
              <input
                type="text"
                value={colorNames[itemKey] || ""}
                onChange={(e) =>
                  setColorNames((prev) => ({
                    ...prev,
                    [itemKey]: e.target.value,
                  }))
                }
                placeholder="Color Name (e.g. Orange Red)"
                className="flex-1 border rounded-lg p-2 text-sm"
              />
            )}

            <button
              type="button"
              onClick={() => addColor(itemKey)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Add Color
            </button>
          </div>

          {/* Color Cards */}
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {Object.keys(stock[itemKey] || {}).map((clr, i) => (
              <div
                key={i}
                className="border rounded-lg p-3 bg-gray-50 relative"
              >
                <button
                  type="button"
                  onClick={() => removeColor(itemKey, clr)}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm"
                >
                  ×
                </button>

                <div className="flex flex-col items-center mb-2">
                  <div
                    className="w-8 h-8 rounded-full border shadow"
                    style={{ backgroundColor: clr }}
                  />
                  <span className="text-xs mt-1 text-gray-600">
                    {stock[itemKey][clr]?.codename || clr}
                  </span>
                </div>

                {/* Upload Images */}
                <div
                  className={`border-2 border-dashed rounded-lg p-3 text-center transition-all ${
                    dragColor === clr
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-300"
                  }`}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragColor(null);
                    const files = Array.from(e.dataTransfer.files);
                    handleImageUpload({ target: { files } }, itemKey, clr);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDragEnter={() => setDragColor(clr)}
                  onDragLeave={() => setDragColor(null)}
                >
                  <label className="cursor-pointer flex flex-col items-center justify-center gap-2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-gray-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"
                      />
                    </svg>
                    <span className="text-gray-600 text-xs">
                      Drag & drop or{" "}
                      <span className="text-blue-500">browse</span>
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, itemKey, clr)}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Preview Images */}
                {stock[itemKey][clr]?.images?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3 justify-center">
                    {stock[itemKey][clr].images.map((img, idx) => (
                      <div key={idx} className="relative">
                        <img
                          src={img}
                          alt={`${clr}-${idx}`}
                          className="w-16 h-16 object-cover rounded-md border"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(itemKey, clr, idx)}
                          className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Quantity Input */}
                <div className="mt-3">
                  <label className="text-sm text-gray-600">Quantity</label>
                  <input
                    type="number"
                    min={0}
                    value={stock[itemKey][clr].quantity || ""}
                    onChange={(e) =>
                      handleQuantityChange(itemKey, clr, e.target.value)
                    }
                    className="w-full border rounded-lg p-2 text-sm mt-1"
                    placeholder="Enter quantity"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StockDetails;