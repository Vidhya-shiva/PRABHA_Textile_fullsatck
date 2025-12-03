import React, { useState, useEffect } from "react";

const Filter = ({ allProducts = [], onFilter }) => {
  const [filters, setFilters] = useState({
    color: "",
    priceRange: "",
    stock: "",
    size: "",
  });

  const [availableColors, setAvailableColors] = useState([]);
  const [availableSizes, setAvailableSizes] = useState([]);

  useEffect(() => {
    const colors = new Set();
    const sizes = new Set();

    allProducts.forEach((p) => {
      if (p.colors) {
        p.colors.split(",").forEach((c) => colors.add(c.trim()));
      }
      if (p.size) {
        p.size.split(",").forEach((s) => sizes.add(s.trim()));
      }
    });

    setAvailableColors([...colors].sort());
    setAvailableSizes([...sizes].sort());
  }, [allProducts]);

  const handleChange = (name, value) => {
    const newFilters = { ...filters, [name]: value };
    setFilters(newFilters);
    onFilter(newFilters);
  };

  const clearFilter = (name) => {
    const newFilters = { ...filters, [name]: "" };
    setFilters(newFilters);
    onFilter(newFilters);
  };

  const clearAllFilters = () => {
    const newFilters = {
      color: "",
      priceRange: "",
      stock: "",
      size: "",
    };
    setFilters(newFilters);
    onFilter(newFilters);
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== "");

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          <h2 className="text-lg font-semibold text-gray-900">Filter Options</h2>
        </div>
        
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium px-3 py-1 rounded-md hover:bg-indigo-50 transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="space-y-8">
        {/* Color Filter */}
        <div className="filter-section">
          <div className="flex items-center justify-between mb-4">
            <label className="block text-sm font-semibold text-gray-900 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
              Color
            </label>
            {filters.color && (
              <button
                onClick={() => clearFilter("color")}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {availableColors.length > 0 ? (
              availableColors.map((color, idx) => {
                const isSelected =
                  filters.color?.toLowerCase() === color.toLowerCase();

                return (
                  <button
                    key={idx}
                    onClick={() => handleChange("color", isSelected ? "" : color)}
                    className={`flex items-center gap-2 border-2 rounded-lg px-3 py-2 text-sm transition-all duration-200 ${
                      isSelected
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm"
                        : "border-gray-200 hover:border-indigo-300 hover:bg-gray-50"
                    }`}
                  >
                    {/* Color Circle */}
                    <span
                      className="w-4 h-4 rounded-full border border-gray-300 shadow-sm"
                      style={{ backgroundColor: color.toLowerCase() }}
                    ></span>

                    {/* Color Name */}
                    <span className="capitalize font-medium">{color}</span>
                  </button>
                );
              })
            ) : (
              <p className="text-gray-500 text-sm italic">No colors available</p>
            )}
          </div>
        </div>

        {/* Price Range */}
        <div className="filter-section">
          <div className="flex items-center justify-between mb-4">
            <label className="block text-sm font-semibold text-gray-900 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
              Price Range
            </label>
            {filters.priceRange && (
              <button
                onClick={() => clearFilter("priceRange")}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Clear
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Under ₹500", value: "0-499" },
              { label: "₹500 - ₹999", value: "500-999" },
              { label: "₹1,000 - ₹1,999", value: "1000-1999" },
              { label: "₹2,000 & Above", value: "2000+" },
            ].map((price, idx) => {
              const isSelected = filters.priceRange === price.value;

              return (
                <button
                  key={idx}
                  onClick={() =>
                    handleChange("priceRange", isSelected ? "" : price.value)
                  }
                  className={`px-3 py-2.5 text-sm rounded-lg border-2 transition-all duration-200 ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700 font-semibold shadow-sm"
                      : "border-gray-200 text-gray-700 hover:border-indigo-300 hover:bg-gray-50"
                  }`}
                >
                  {price.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stock Status */}
        <div className="filter-section">
          <div className="flex items-center justify-between mb-4">
            <label className="block text-sm font-semibold text-gray-900 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
              Stock Status
            </label>
            {filters.stock && (
              <button
                onClick={() => clearFilter("stock")}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2">
            {[
              { label: "In Stock", value: "In Stock", color: "bg-green-500" },
              { label: "Low Stock", value: "Low Stock", color: "bg-yellow-500" },
              {
                label: "Out of Stock",
                value: "Out of Stock",
                color: "bg-red-500",
              },
            ].map((stock, idx) => {
              const isSelected = filters.stock === stock.value;

              return (
                <button
                  key={idx}
                  onClick={() =>
                    handleChange("stock", isSelected ? "" : stock.value)
                  }
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg border-2 transition-all duration-200 ${
                    isSelected
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700 font-semibold shadow-sm"
                      : "border-gray-200 text-gray-700 hover:border-indigo-300 hover:bg-gray-50"
                  }`}
                >
                  <span
                    className={`w-3 h-3 rounded-full ${stock.color} ${
                      isSelected ? "ring-2 ring-indigo-300 ring-offset-2" : ""
                    }`}
                  ></span>
                  <span className="font-medium">{stock.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Size / Age */}
        <div className="filter-section">
          <div className="flex items-center justify-between mb-4">
            <label className="block text-sm font-semibold text-gray-900 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
              Size / Age
            </label>
            {filters.size && (
              <button
                onClick={() => clearFilter("size")}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {availableSizes.length > 0 ? (
              availableSizes.map((size, idx) => {
                const isSelected = filters.size === size;

                return (
                  <button
                    key={idx}
                    onClick={() => handleChange("size", isSelected ? "" : size)}
                    className={`px-4 py-2.5 text-sm rounded-lg border-2 transition-all duration-200 ${
                      isSelected
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700 font-semibold shadow-sm"
                        : "border-gray-200 text-gray-700 hover:border-indigo-300 hover:bg-gray-50"
                    }`}
                  >
                    {size}
                  </button>
                );
              })
            ) : (
              <p className="text-gray-500 text-sm italic">No sizes available</p>
            )}
          </div>
        </div>
      </div>

      {/* Active Filters Indicator */}
      {hasActiveFilters && (
        <div className="mt-6 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>Filters applied: {Object.values(filters).filter(val => val !== "").length}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Filter;