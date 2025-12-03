import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Search, Package, Trash2, Pencil, Filter, RefreshCw, Info, X } from "lucide-react";
import { 
  fetchProducts, 
  deleteProduct,
  clearError,
  clearSuccess 
} from "../../redux/slices/productSlice";
import { 
  fetchInstructions 
} from "../../redux/slices/instructionSlice";

// ✅ DEBOUNCE UTILITY
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// ✅ OPTIMIZED LOADING SKELETON (Fewer rows for faster render)
const TableSkeleton = () => (
  <>
    {[...Array(5)].map((_, i) => (
      <tr key={i} className="animate-pulse border">
        <td className="p-3 border"><div className="h-4 bg-gray-200 rounded w-8"></div></td>
        <td className="p-3 border"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
        <td className="p-3 border"><div className="h-4 bg-gray-200 rounded w-32"></div></td>
        <td className="p-3 border"><div className="h-4 bg-gray-200 rounded w-20"></div></td>
        <td className="p-3 border"><div className="h-4 bg-gray-200 rounded w-16"></div></td>
        <td className="p-3 border"><div className="h-4 bg-gray-200 rounded w-16"></div></td>
        <td className="p-3 border"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
        <td className="p-3 border"><div className="h-4 bg-gray-200 rounded w-12"></div></td>
        <td className="p-3 border"><div className="h-4 bg-gray-200 rounded w-16"></div></td>
        <td className="p-3 border"><div className="h-4 bg-gray-200 rounded w-32"></div></td>
      </tr>
    ))}
  </>
);

const GlobalProducts = ({ setActivePage, setSelectedProductId }) => {
  const dispatch = useDispatch();
  
  const { items: products = [], loading, error, success, totalCount } = useSelector(
    (state) => state.products || {}
  );

  const { items: instructions = [], loading: instructionsLoading } = useSelector(
    (state) => state.instructions || {}
  );

  const [filters, setFilters] = useState({
    stock: "",
    collection: "",
    productId: "",
    instructionId: "",
  });

  // ✅ DEBOUNCE SEARCH INPUTS (Increased to 300ms for faster typing)
  const debouncedProductId = useDebounce(filters.productId, 300);
  const debouncedInstructionId = useDebounce(filters.instructionId, 300);

  const [availableCollections, setAvailableCollections] = useState([]);
  const [showInstructionModal, setShowInstructionModal] = useState(false);
  const [selectedInstruction, setSelectedInstruction] = useState(null);
  const [instructionsLoaded, setInstructionsLoaded] = useState(false);

  // ✅ PAGINATION STATE (Increased per page for better performance)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 100; // Increased from 50

  // ✅ MEMOIZED INSTRUCTIONS MAP (Only recalculate when instructions change)
  const instructionsMap = useMemo(() => {
    const map = {};
    instructions.forEach(instruction => {
      map[instruction.id] = instruction;
    });
    return map;
  }, [instructions]);

  // ✅ FETCH PRODUCTS ONLY ONCE ON MOUNT (Check if already loaded)
  useEffect(() => {
    // Only fetch if products array is empty
    if (products.length === 0 && !loading) {
      console.log("📄 Fetching products from API...");
      dispatch(fetchProducts({ isActive: true }));
    } else {
      console.log("✅ Products already loaded, skipping fetch");
    }
  }, []); // Empty dependency - run only once

  // ✅ LAZY LOAD INSTRUCTIONS (Only when needed)
  const loadInstructionsIfNeeded = useCallback(() => {
    if (!instructionsLoaded && instructions.length === 0 && !instructionsLoading) {
      console.log("📄 Fetching instructions from API...");
      dispatch(fetchInstructions({ isActive: true }));
      setInstructionsLoaded(true);
    }
  }, [instructionsLoaded, instructions.length, instructionsLoading, dispatch]);

  // ✅ LOAD INSTRUCTIONS WHEN USER INTERACTS WITH INSTRUCTION FILTER
  useEffect(() => {
    if (filters.instructionId && filters.instructionId.length > 0) {
      loadInstructionsIfNeeded();
    }
  }, [filters.instructionId, loadInstructionsIfNeeded]);

  // ✅ HANDLE SUCCESS/ERROR MESSAGES (No auto-refresh, just alert)
  useEffect(() => {
    if (success) {
      alert("✅ Operation completed successfully!");
      dispatch(clearSuccess());
      // Manual refresh instead of auto
    }
    if (error) {
      alert(`❌ Error: ${error.message || "Something went wrong"}`);
      dispatch(clearError());
    }
  }, [success, error, dispatch]);

  // ✅ LOAD COLLECTIONS FROM REDUX
  const { items: collections = [] } = useSelector((state) => state.collections || {});

  useEffect(() => {
    const enabledCollections = collections
      .filter(col => col.enabled !== false)
      .map(col => col.name);
    setAvailableCollections(enabledCollections);
  }, [collections]);

  // ✅ OPTIMIZED FILTERED PRODUCTS (Memoized with proper dependencies)
  const filtered = useMemo(() => {
    if (!products || products.length === 0) return [];
    
    let result = products;

    if (filters.stock) {
      result = result.filter(
        (item) => item?.stock?.toLowerCase() === filters.stock.toLowerCase()
      );
    }

    if (filters.collection) {
      result = result.filter(
        (item) => item?.collection?.toLowerCase().includes(filters.collection.toLowerCase())
      );
    }

    if (debouncedProductId) {
      result = result.filter((item) =>
        item?.id?.toLowerCase().includes(debouncedProductId.toLowerCase())
      );
    }

    if (debouncedInstructionId) {
      result = result.filter((item) =>
        (item?.instructionId || "")
          .toLowerCase()
          .includes(debouncedInstructionId.toLowerCase())
      );
    }

    return result;
  }, [products, filters.stock, filters.collection, debouncedProductId, debouncedInstructionId]);

  // ✅ PAGINATION LOGIC (Optimized)
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filtered.slice(startIndex, endIndex);
  }, [filtered, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  // ✅ RESET PAGE WHEN FILTERS CHANGE
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  // ✅ HANDLE FILTER CHANGES (Optimized)
  const handleFilterChange = useCallback((e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  }, []);

  // ✅ DELETE PRODUCT
  const handleDelete = useCallback((id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    console.log("🗑️ Deleting product:", id);
    dispatch(deleteProduct(id));
  }, [dispatch]);

  // ✅ EDIT PRODUCT
  const handleEdit = useCallback((id) => {
    console.log("✏️ Editing product:", id);
    setSelectedProductId(id);
    setActivePage("edit-product");
  }, [setSelectedProductId, setActivePage]);

  // ✅ MANUAL REFRESH
  const handleRefresh = useCallback(() => {
    console.log("🔄 Refreshing products...");
    dispatch(fetchProducts({ isActive: true }));
    if (instructionsLoaded) {
      dispatch(fetchInstructions({ isActive: true }));
    }
  }, [dispatch, instructionsLoaded]);

  // ✅ SHOW INSTRUCTION MODAL
  const handleShowInstruction = useCallback((instructionId) => {
    loadInstructionsIfNeeded();
    const instruction = instructionsMap[instructionId];
    if (instruction) {
      setSelectedInstruction(instruction);
      setShowInstructionModal(true);
    } else {
      alert("Instruction not found!");
    }
  }, [instructionsMap, loadInstructionsIfNeeded]);

  // ✅ OPTIMIZED HELPER FUNCTIONS
  const getTotalQuantity = useCallback((product) => {
    if (!product?.stockDetails || product.stock !== "In Stock") return 0;

    return Object.values(product.stockDetails).reduce((sum, sizeData) => {
      if (typeof sizeData === "object") {
        const colorSum = Object.values(sizeData).reduce(
          (acc, colorData) =>
            acc + (colorData.quantity ? parseInt(colorData.quantity) : 0),
          0
        );
        return sum + colorSum;
      }
      return sum;
    }, 0);
  }, []);

  const getStockTypeInfo = useCallback((product) => {
    if (!product) return { type: "Size", data: "—" };

    const isKids = product.collection === "Kids & Pattu Pavadi Set";
    const isDhotiOrCombo =
      product.collection === "Dhoti Set" ||
      product.collection === "Couple Combo";
    const isSaree = !isKids && !isDhotiOrCombo;

    if (isKids)
      return {
        type: "Age",
        data: Object.keys(product.stockDetails || {}).join(", "),
      };
    if (isDhotiOrCombo)
      return {
        type: "Size",
        data: Object.keys(product.stockDetails || {}).join(", "),
      };
    if (isSaree)
      return {
        type: "Meter",
        data: Object.keys(product.stockDetails || {})
          .map((m) => `${m}m`)
          .join(", "),
      };

    return {
      type: "Size",
      data: Object.keys(product.stockDetails || {}).join(", "),
    };
  }, []);

  const getInstructionDisplay = useCallback((instructionId) => {
    if (!instructionId) return null;
    
    const instruction = instructionsMap[instructionId];
    if (!instruction) {
      return {
        id: instructionId,
        heading: "Not Found",
        found: false
      };
    }

    return {
      id: instruction.id,
      heading: instruction.heading || "No Heading",
      found: true,
      fullData: instruction
    };
  }, [instructionsMap]);

  // ✅ SHOW INITIAL LOADING STATE
  const isInitialLoading = loading && products.length === 0;

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* HEADER */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div className="flex items-center gap-2 mb-2 sm:mb-0">
          <div className="flex flex-col">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
              Product Management
            </h1>
            <p className="text-sm text-gray-500">
              Manage and view all products in your inventory
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition flex items-center gap-2 disabled:opacity-50"
            title="Refresh products"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setActivePage("add-product")}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition flex items-center gap-2"
          >
            <Package className="w-4 h-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* FILTERS */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Stock Status
            </label>
            <select
              name="stock"
              value={filters.stock}
              onChange={handleFilterChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Stock</option>
              <option value="In Stock">In Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Collection
            </label>
            <select
              name="collection"
              value={filters.collection}
              onChange={handleFilterChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Collections</option>
              {availableCollections.map((col, index) => (
                <option key={index} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Product ID
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                name="productId"
                value={filters.productId}
                onChange={handleFilterChange}
                placeholder="Search by ID..."
                className="w-full pl-9 border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Instruction ID
            </label>
            <div className="relative">
              <Filter className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                name="instructionId"
                value={filters.instructionId}
                onChange={handleFilterChange}
                placeholder="Search instruction..."
                className="w-full pl-9 border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {isInitialLoading ? (
              <span className="text-indigo-600 animate-pulse">Loading products...</span>
            ) : (
              <>
                Showing {paginatedProducts.length} of {filtered.length} products
                {loading && <span className="ml-2 text-indigo-600">(Updating...)</span>}
              </>
            )}
          </div>
          
          {/* PAGINATION CONTROLS */}
          {!isInitialLoading && totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ERROR STATE */}
      {error && !loading && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center bg-red-50 p-6 rounded-lg max-w-md">
            <p className="text-red-600 font-semibold">Failed to load products</p>
            <p className="text-sm text-red-500 mt-2">{error.message || "Unknown error"}</p>
            <button
              onClick={handleRefresh}
              className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* TABLE */}
      {!error && (
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <div className="overflow-x-auto border border-gray-200 bg-white shadow-sm">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-indigo-100 text-gray-800 sticky top-0">
                <tr>
                  <th className="p-3 border font-semibold">#</th>
                  <th className="p-3 border font-semibold">Product ID</th>
                  <th className="p-3 border font-semibold">Title</th>
                  <th className="p-3 border font-semibold">Collection</th>
                  <th className="p-3 border font-semibold">Stock</th>
                  <th className="p-3 border font-semibold">Price</th>
                  <th className="p-3 border font-semibold">Sizes/Ages/Meters</th>
                  <th className="p-3 border font-semibold">Quantity</th>
                  <th className="p-3 border font-semibold">Instruction</th>
                  <th className="p-3 border font-semibold text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {isInitialLoading ? (
                  <TableSkeleton />
                ) : paginatedProducts.length > 0 ? (
                  paginatedProducts.map((item, index) => {
                    if (!item) return null;
                    
                    const stockTypeInfo = getStockTypeInfo(item);
                    const totalQuantity = getTotalQuantity(item);
                    const instructionInfo = getInstructionDisplay(item.instructionId);
                    const globalIndex = (currentPage - 1) * itemsPerPage + index + 1;

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-gray-50 transition duration-150 border"
                      >
                        <td className="p-3 text-gray-700 font-medium border">
                          {globalIndex}
                        </td>
                        <td className="p-3 font-semibold text-indigo-600 border">
                          {item.id}
                        </td>
                        <td className="p-3 border">
                          <div className="font-medium text-gray-800">
                            {item.title || "—"}
                          </div>
                        </td>
                        <td className="p-3 border">
                          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                            {item.collection || "—"}
                          </span>
                        </td>
                        <td className="p-3 border">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              item.stock === "In Stock"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {item.stock || "—"}
                          </span>
                        </td>
                        <td className="p-3 border">
                          <div className="font-semibold text-gray-900">
                            ₹{item.sellingPrice || item.price || 0}
                          </div>
                          {item.discount && item.discount > 0 && (
                            <div className="text-xs text-green-600">
                              {item.discount}% off
                            </div>
                          )}
                        </td>
                        <td className="p-3 text-sm text-gray-600 border">
                          <div className="font-medium">{stockTypeInfo.type}:</div>
                          <div className="text-xs mt-1">
                            {stockTypeInfo.data || "—"}
                          </div>
                        </td>
                        <td className="p-3 text-center border">
                          {totalQuantity > 0 ? (
                            <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">
                              {totalQuantity}
                            </span>
                          ) : (
                            <span className="text-gray-400 text-xs">—</span>
                          )}
                        </td>
                        <td className="p-3 border">
                          {instructionInfo ? (
                            <div className="flex items-center gap-1">
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                instructionInfo.found 
                                  ? "bg-purple-100 text-purple-800" 
                                  : "bg-gray-100 text-gray-600"
                              }`}>
                                {instructionInfo.id}
                              </span>
                              {instructionInfo.found && (
                                <button
                                  onClick={() => handleShowInstruction(instructionInfo.id)}
                                  className="text-purple-600 hover:text-purple-800 transition"
                                  title="View instruction details"
                                >
                                  <Info className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400 text-xs">—</span>
                          )}
                        </td>
                        <td className="p-3 text-center space-x-1 border">
                          <button
                            onClick={() => handleEdit(item.id)}
                            className="inline-flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 rounded-md text-xs hover:bg-blue-700 transition font-medium"
                            title="Edit Product"
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="inline-flex items-center gap-1 bg-red-500 text-white px-3 py-1.5 rounded-md text-xs hover:bg-red-600 transition font-medium"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3 h-3" /> Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="10" className="text-center text-gray-500 p-8">
                      <div className="flex flex-col items-center justify-center">
                        <Package className="w-12 h-12 text-gray-300 mb-3" />
                        <p className="text-lg font-medium text-gray-500">
                          No products found
                        </p>
                        <p className="text-sm text-gray-400 mt-1">
                          {products.length === 0
                            ? "Get started by adding your first product"
                            : "Try adjusting your filters to see more results"}
                        </p>
                        {products.length === 0 && (
                          <button
                            onClick={() => setActivePage("add-product")}
                            className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition"
                          >
                            + Add Your First Product
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* INSTRUCTION MODAL */}
      {showInstructionModal && selectedInstruction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="bg-purple-600 text-white p-6 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Instruction Details</h2>
                <p className="text-purple-100 text-sm mt-1">ID: {selectedInstruction.id}</p>
              </div>
              <button
                onClick={() => setShowInstructionModal(false)}
                className="text-white hover:bg-purple-700 rounded-full p-2 transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  {selectedInstruction.heading}
                </h3>
                <div className="h-1 w-20 bg-purple-600 rounded"></div>
              </div>

              {selectedInstruction.subheadings && selectedInstruction.subheadings.length > 0 ? (
                <div className="space-y-4">
                  {selectedInstruction.subheadings.map((sub, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4 border-l-4 border-purple-500">
                      <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                        <span className="bg-purple-600 text-white text-xs px-2 py-1 rounded">
                          {index + 1}
                        </span>
                        {sub.subheading}
                      </h4>
                      {sub.description && (
                        <p className="text-gray-600 text-sm leading-relaxed pl-8">
                          {sub.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 italic">No subheadings available.</p>
              )}

              {selectedInstruction.createdAt && (
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    Created: {new Date(selectedInstruction.createdAt).toLocaleString()}
                  </p>
                  {selectedInstruction.updatedAt && (
                    <p className="text-xs text-gray-500 mt-1">
                      Updated: {new Date(selectedInstruction.updatedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="bg-gray-50 px-6 py-4 flex justify-end">
              <button
                onClick={() => setShowInstructionModal(false)}
                className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GlobalProducts;