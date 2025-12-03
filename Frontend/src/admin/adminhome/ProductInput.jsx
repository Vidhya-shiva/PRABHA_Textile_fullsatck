import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import PriceSection from "../adminminions/PriceSection";
import StockDetails from "../adminminions/StockDetails";
import { fetchCollections } from "../../redux/slices/collectionSlice";
import { 
  createProduct, 
  updateProduct, 
  fetchProductById,
  clearError,
  clearSuccess
} from "../../redux/slices/productSlice";
import { 
  fetchInstructions 
} from "../../redux/slices/instructionSlice";

const ProductInput = ({ editMode = false, setActivePage, selectedProductId = null }) => {
  const dispatch = useDispatch();

  // ✅ FIXED: All values have defaults to prevent controlled/uncontrolled warning
  const [formData, setFormData] = useState({
    id: "",
    collection: "",
    title: "",
    price: "",
    stock: "",
    instructionId: "",
    colors: "",
    age: "",
    size: "",
    description: "",
    colorImages: {},
    discount: "",
    sellingPrice: "",
    sareeType: "",
    sleeveType: "",
    stockDetails: {},
    isActive: true,
  });

  const [selectedInstruction, setSelectedInstruction] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const { items: collections = [], loading: collectionsLoading, error: collectionsError } = useSelector(
    (state) => state.collections || {}
  );

  const { loading: productLoading, error: productError, success: productSuccess } = useSelector(
    (state) => state.products || {}
  );

  const { items: instructionList = [], loading: instructionsLoading, error: instructionsError } = useSelector(
    (state) => state.instructions || {}
  );

  // Fetch instructions on mount
  useEffect(() => {
    console.log("📄 Fetching instructions from API...");
    dispatch(fetchInstructions({ isActive: true }));
  }, [dispatch]);

  // Fetch collections
  useEffect(() => {
    dispatch(fetchCollections());
  }, [dispatch]);

  // EDIT MODE - Load existing product
  useEffect(() => {
    if (editMode && selectedProductId) {
      console.log("📄 Loading product for edit:", selectedProductId);
      dispatch(fetchProductById(selectedProductId))
        .then((action) => {
          if (action.payload) {
            console.log("✅ Product loaded:", action.payload);
            // ✅ FIXED: Ensure all fields have default values
            const loadedData = {
              id: action.payload.id || "",
              collection: action.payload.collection || "",
              title: action.payload.title || "",
              price: action.payload.price || "",
              stock: action.payload.stock || "",
              instructionId: action.payload.instructionId || "",
              colors: action.payload.colors || "",
              age: action.payload.age || "",
              size: action.payload.size || "",
              description: action.payload.description || "",
              colorImages: action.payload.colorImages || {},
              discount: action.payload.discount || "",
              sellingPrice: action.payload.sellingPrice || "",
              sareeType: action.payload.sareeType || "",
              sleeveType: action.payload.sleeveType || "",
              stockDetails: action.payload.stockDetails || {},
              isActive: action.payload.isActive !== undefined ? action.payload.isActive : true,
            };
            setFormData(loadedData);
            setSearchQuery(loadedData.collection);
          } else {
            console.error("❌ Product not found:", selectedProductId);
            alert("⚠️ Product not found!");
            setActivePage("products");
          }
        })
        .catch((error) => {
          console.error("❌ Error loading product:", error);
          alert("⚠️ Failed to load product!");
          setActivePage("products");
        });
    }
  }, [editMode, selectedProductId, dispatch, setActivePage]);

  // Instruction handler
  useEffect(() => {
    if (formData.instructionId) {
      const found = instructionList.find((i) => i.id === formData.instructionId);
      setSelectedInstruction(found || null);
    } else {
      setSelectedInstruction(null);
    }
  }, [formData.instructionId, instructionList]);

  // Handle success/error messages
  useEffect(() => {
    if (productSuccess) {
      alert(editMode ? "✅ Product updated successfully!" : "✅ Product added successfully!");
      dispatch(clearSuccess());
      setActivePage("products");
    }
    if (productError) {
      console.error("❌ Product error:", productError);
      const errorMessage = typeof productError === 'string' 
        ? productError 
        : productError?.message || JSON.stringify(productError) || "Something went wrong";
      alert(`❌ Error: ${errorMessage}`);
      dispatch(clearError());
    }
  }, [productSuccess, productError, editMode, setActivePage, dispatch]);

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Generate Unique Product ID
  const generateProductId = () => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `PRD-${timestamp}-${random}`;
  };

  // ✅ FIXED: Validation for empty quantity
  const validateStockDetails = (stockDetails) => {
    for (const size in stockDetails) {
      for (const color in stockDetails[size]) {
        const quantity = stockDetails[size][color]?.quantity;
        if (quantity === "" || quantity === undefined || quantity === null) {
          return `Please enter quantity for Size: ${size}, Color: ${color}`;
        }
        if (isNaN(quantity) || parseInt(quantity) < 0) {
          return `Invalid quantity for Size: ${size}, Color: ${color}`;
        }
      }
    }
    return null;
  };

  // SUBMIT - Create or Update
  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation
    if (!formData.collection) {
      alert("Please select a Collection.");
      return;
    }

    if (!formData.title || !formData.title.trim()) {
      alert("Please enter a product title.");
      return;
    }

    if (!formData.stock) {
      alert("Please select stock status.");
      return;
    }

    const stockDetails = formData.stockDetails || {};

    // ✅ FIXED: Validate stock details
    if (formData.stock === "In Stock") {
      const validationError = validateStockDetails(stockDetails);
      if (validationError) {
        alert(validationError);
        return;
      }
    }

    const allSizes = Object.keys(stockDetails);
    const allColors = [
      ...new Set(allSizes.flatMap((sz) => Object.keys(stockDetails[sz] || {}))),
    ];

    const colorImages = {};
    allSizes.forEach((sz) => {
      Object.entries(stockDetails[sz] || {}).forEach(([clr, data]) => {
        if (!colorImages[clr]) colorImages[clr] = [];
        if (data.images && Array.isArray(data.images)) {
          colorImages[clr].push(...data.images);
        }
      });
    });

    // ✅ FIXED: Clean stockDetails - ensure quantity is a number
    const cleanedStockDetails = {};
    Object.keys(stockDetails).forEach(size => {
      cleanedStockDetails[size] = {};
      Object.keys(stockDetails[size]).forEach(color => {
        const data = stockDetails[size][color];
        cleanedStockDetails[size][color] = {
          codename: data.codename || color,
          images: data.images || [],
          quantity: parseInt(data.quantity) || 0 // ✅ Convert to number
        };
      });
    });

    const formattedProduct = {
      ...formData,
      colors: allColors.join(", "),
      size: allSizes.join(", "),
      colorImages,
      stockDetails: cleanedStockDetails, // ✅ Use cleaned version
      instructionId: formData.instructionId || "",
      isActive: formData.isActive !== undefined ? formData.isActive : true,
    };

    console.log("📦 Submitting product:", formattedProduct);

    if (editMode) {
      console.log("📝 Updating product:", formData.id);
      if (!formData.id) {
        alert("❌ Error: Product ID is missing!");
        return;
      }
      dispatch(updateProduct({ 
        id: formData.id, 
        productData: formattedProduct 
      }));
    } else {
      const newId = generateProductId();
      const newProduct = { ...formattedProduct, id: newId };
      console.log("➕ Creating new product:", newId, "Collection:", newProduct.collection);
      dispatch(createProduct(newProduct));
    }
  };

  const handleCancel = () => setActivePage("products");

  // Update suggestions
  const filteredCollections = collections.filter((col) =>
    col.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pickSuggestion = (col) => {
    setFormData((prev) => ({ ...prev, collection: col.name }));
    setSearchQuery(col.name);
    setShowSuggestions(false);
  };

  // Dynamic Flags
  const isKids = formData.collection === "Kids & Pattu Pavadi Set";
  const isDhotiOrCombo =
    formData.collection === "Dhoti Set" || formData.collection === "Couple Combo";
  const isSaree = !isKids && !isDhotiOrCombo;

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* HEADER */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {editMode ? "Edit Product" : "Add New Product"}
          </h1>
          <p className="text-sm text-gray-500">
            {editMode
              ? "Modify existing product details."
              : "Create a new product and upload details."}
          </p>
          {editMode && selectedProductId && (
            <p className="text-xs text-indigo-600 mt-1">Editing: {selectedProductId}</p>
          )}
        </div>
        <button
          onClick={handleCancel}
          className="mt-3 sm:mt-0 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition"
        >
          ← Back to Products
        </button>
      </div>

      {/* FORM */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="bg-white shadow-md rounded-xl p-6">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Collection */}
              <div className="relative">
                <label className="block font-medium mb-1">Collection</label>
                <input
                  type="text"
                  name="collection"
                  value={formData.collection || ""} // ✅ FIXED: Always string
                  onChange={(e) => {
                    handleChange(e);
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  className="w-full border rounded-lg p-2"
                  placeholder="Search collection..."
                  required
                  disabled={editMode}
                  autoComplete="off"
                />

                {/* Suggestions dropdown */}
                {!editMode && showSuggestions && filteredCollections.length > 0 && (
                  <ul className="absolute z-10 bg-white border rounded-lg w-full mt-1 shadow-lg max-h-48 overflow-y-auto">
                    {filteredCollections.map((col) => (
                      <li
                        key={col._id}
                        onMouseDown={(ev) => {
                          ev.preventDefault();
                          pickSuggestion(col);
                        }}
                        className="p-2 cursor-pointer hover:bg-indigo-100"
                      >
                        {col.name}
                      </li>
                    ))}
                  </ul>
                )}

                {collectionsLoading && <p className="text-sm text-gray-500 mt-1">Loading collections...</p>}
                {collectionsError && (
                  <p className="text-sm text-red-500 mt-1">
                    Error: {typeof collectionsError === 'string' ? collectionsError : collectionsError?.message || "Failed to load collections"}
                  </p>
                )}
                {!collectionsLoading && !collectionsError && collections.length === 0 && (
                  <p className="text-sm text-red-500 mt-1">
                    No collections available. Please add and enable collections in the Admin Panel.
                  </p>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="block font-medium mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title || ""} // ✅ FIXED
                  onChange={handleChange}
                  className="w-full border rounded-lg p-2"
                  placeholder="Full product name"
                  required
                />
              </div>

              {/* Stock */}
              <div>
                <label className="block font-medium mb-1">Stock Status</label>
                <select
                  name="stock"
                  value={formData.stock || ""} // ✅ FIXED
                  onChange={handleChange}
                  className="w-full border rounded-lg p-2"
                  required
                >
                  <option value="">Select</option>
                  <option value="In Stock">In Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>

              {/* Instruction */}
              <div>
                <label className="block font-medium mb-1">Select Instruction</label>
                <select
                  name="instructionId"
                  value={formData.instructionId || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, instructionId: e.target.value }))
                  }
                  className="w-full border rounded-lg p-2"
                  disabled={instructionsLoading}
                >
                  <option value="">
                    {instructionsLoading ? "Loading instructions..." : "Select Instruction ID"}
                  </option>
                  {instructionList && instructionList.length > 0 ? (
                    instructionList.map((ins) => (
                      <option key={ins.id} value={ins.id}>
                        {ins.id} - {ins.heading || "Untitled"}
                      </option>
                    ))
                  ) : (
                    !instructionsLoading && (
                      <option value="" disabled>
                        No instructions available
                      </option>
                    )
                  )}
                </select>
                {instructionsError && (
                  <p className="text-sm text-red-500 mt-1">
                    Error: {typeof instructionsError === 'string' ? instructionsError : instructionsError?.message || "Failed to load instructions"}
                  </p>
                )}
                {!instructionsLoading && !instructionsError && instructionList.length === 0 && (
                  <p className="text-sm text-gray-500 mt-1">
                    No instructions found. Please add instructions in the Instruction Management page.
                  </p>
                )}
              </div>
            </div>

            {/* Price Section */}
            <PriceSection formData={formData} setFormData={setFormData} />

            {/* Stock Details */}
            {formData.stock === "In Stock" && (
              <StockDetails
                formData={formData}
                setFormData={setFormData}
                showAge={isKids}
                showSizes={isDhotiOrCombo}
                showSareeMeters={isSaree}
              />
            )}

            {/* Description */}
            <div>
              <label className="block font-medium mb-1">Description</label>
              <textarea
                name="description"
                value={formData.description || ""} // ✅ FIXED
                onChange={handleChange}
                className="w-full border rounded-lg p-2"
                rows="4"
                placeholder="Write a short description..."
              ></textarea>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 bg-gray-500 text-white py-3 rounded-lg font-semibold hover:bg-gray-600 transition duration-300"
                disabled={productLoading}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition duration-300 disabled:bg-indigo-400"
                disabled={productLoading}
              >
                {productLoading ? "Saving..." : editMode ? "Update Product" : "Add Product"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductInput;