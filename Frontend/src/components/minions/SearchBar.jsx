import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { smartSearch } from "../../redux/slices/productSlice.js";

// ---------------- Desktop / Navbar Search ----------------
const SearchBar = ({ variant = "default", onSearch }) => {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [productData, setProductData] = useState([]);
  const [collectionData, setCollectionData] = useState([]);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // ✅ Load data from localStorage for suggestions
  useEffect(() => {
    const storedProducts = JSON.parse(localStorage.getItem("textileData")) || [];
    const storedCollections = JSON.parse(localStorage.getItem("collectionData")) || [];
    setProductData(storedProducts);
    setCollectionData(storedCollections);
  }, []);

  // 🔍 FIXED: Handle form submission with smart search
  const handleSubmit = async (e) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }
    
    if (!query.trim()) return;

    console.log("🔍 Searching for:", query.trim());

    try {
      // Use the smart search API from Redux
      const resultAction = await dispatch(smartSearch(query.trim()));
      
      console.log("📦 Search result action:", resultAction);

      // Check if the request was successful
      if (smartSearch.fulfilled.match(resultAction)) {
        const result = resultAction.payload;
        
        console.log("✅ Search result:", result);

        if (result.type === 'product') {
          // 1. Product ID/Title found -> Go to Product Detail Page
          console.log("➡️ Navigating to product:", result.result.id);
          navigate(`/product/${result.result.id}`);
        } else if (result.type === 'collection') {
          // 2. Collection name found -> Go to Collection Page
          console.log("➡️ Navigating to collection:", result.result.normalizedName);
          // ✅ FIXED: Convert underscores to hyphens for URL
          const collectionRoute = result.result.normalizedName.replace(/_/g, '-').toLowerCase();
          navigate(`/collection/${collectionRoute}`);
        } else if (result.type === 'products') {
          // 3. Multiple products found -> Go to Search Results Page
          console.log("➡️ Navigating to search results");
          navigate(`/search?q=${encodeURIComponent(query.trim())}`);
        } else if (result.type === 'no-results') {
          // 4. No results found
          console.log("❌ No results found");
          alert("No products or collections found matching your search");
        }
      } else {
        console.error("❌ Search failed:", resultAction.error);
        alert("Search failed. Please try again.");
      }
    } catch (error) {
      console.error("❌ Search error:", error);
      alert("An error occurred during search");
    }
    
    setQuery("");
    setIsFocused(false);
  };

  const handleClear = () => setQuery("");

  // ✅ Dynamic suggestions
  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    const lower = query.toLowerCase();
    const uniqueSet = new Set();

    // Product suggestions
    productData.forEach((item) => {
      if (item.title?.toLowerCase().includes(lower))
        uniqueSet.add(`${item.title} (Product)`);
      if (item.id?.toString().toLowerCase().includes(lower))
        uniqueSet.add(`${item.id} (ID)`);
    });

    // Collection suggestions
    collectionData.forEach((item) => {
      if (item.name?.toLowerCase().includes(lower))
        uniqueSet.add(`${item.name} (Collection)`);
    });

    setSuggestions([...uniqueSet].slice(0, 6));
  }, [query, productData, collectionData]);

  const variants = {
    default: "w-full max-w-2xl",
    compact: "w-80",
    full: "w-full",
    navbar: "w-full md:w-96",
  };

  return (
    <div className={`relative ${variants[variant]}`}>
      <div className="relative">
        <div
          className={`relative flex items-center transition-all duration-200 ${
            isFocused
              ? "ring-2 ring-blue-500 ring-opacity-50"
              : "ring-1 ring-gray-300"
          } bg-white rounded-lg shadow-sm hover:shadow-md`}
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleSubmit(e);
              }
            }}
            placeholder="Search by product ID, name, or collection..."
            className="w-full pl-5 pr-12 py-3 text-gray-900 placeholder-gray-500 bg-transparent border-0 focus:outline-none focus:ring-0 rounded-lg"
          />

          <div className="absolute right-1 flex items-center space-x-1">
            {query && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors duration-200"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={!query.trim()}
              className="p-2 text-gray-400 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 rounded-md hover:bg-blue-50"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {isFocused && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-60 overflow-y-auto">
          <div className="py-2">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onMouseDown={(e) => {
                  e.preventDefault();
                  const clean = suggestion.replace(/\s\([^)]*\)$/, "");
                  setQuery(clean);
                  setTimeout(() => {
                    handleSubmit();
                  }, 100);
                }}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-150"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;