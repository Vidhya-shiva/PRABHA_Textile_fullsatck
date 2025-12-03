import React, { useEffect } from "react";

const PriceSection = ({ formData, setFormData }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Auto calculate discount percentage whenever costPrice or sellingPrice changes
  useEffect(() => {
    const costPrice = parseFloat(formData.price) || 0;
    const sellingPrice = parseFloat(formData.sellingPrice) || 0;

    if (costPrice > 0 && sellingPrice >= 0) {
      const discount =
        ((costPrice - sellingPrice) / costPrice) * 100;

      setFormData((prev) => ({
        ...prev,
        discount: discount.toFixed(2),
      }));
    }
  }, [formData.price, formData.sellingPrice]);

  return (
    <>
      <h1 className="font-bold text-lg py-4 border-t-2">Price Section</h1>
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Cost Price */}
          <div>
            <label className="block font-medium mb-1">Cost Price (₹)</label>
            <input
              type="number"
              name="price"
              value={formData.price || ""}
              onChange={handleChange}
              className="w-full border rounded-lg p-2"
              placeholder="Enter cost price"
            />
          </div>

          {/* Selling Price */}
          <div>
            <label className="block font-medium mb-1">Selling Price (₹)</label>
            <input
              type="number"
              name="sellingPrice"
              value={formData.sellingPrice || ""}
              onChange={handleChange}
              className="w-full border rounded-lg p-2"
              placeholder="Enter selling price"
            />
          </div>

          {/* Discount (auto calculated) */}
          <div>
            <label className="block font-medium mb-1">Discount (%)</label>
            <input
              type="number"
              name="discount"
              value={formData.discount || ""}
              readOnly
              className="w-full border rounded-lg p-2 bg-gray-100 cursor-not-allowed"
              placeholder="Auto calculated"
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default PriceSection;