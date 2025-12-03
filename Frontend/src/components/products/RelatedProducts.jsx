import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { fetchProductsByCollection } from "../../redux/slices/productSlice";

const RelatedProducts = ({ currentProduct }) => {
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Fetch products by same collection
  useEffect(() => {
    if (currentProduct && currentProduct.collection) {
      setIsLoading(true);
      setError(null);
      
      console.log("🔍 Fetching related products for collection:", currentProduct.collection);
      
      dispatch(fetchProductsByCollection(currentProduct.collection))
        .then((action) => {
          console.log("📦 Redux action result:", action);
          
          // Handle both fulfilled and rejected cases
          if (action.type.endsWith('/fulfilled')) {
            const products = action.payload || [];
            console.log("✅ Got products:", products);
            
            // Filter out current product
            const filtered = products.filter((p) => p.id !== currentProduct.id);
            console.log("✅ Filtered products:", filtered.length);
            
            // Take up to 6 products
            const toDisplay = filtered.slice(0, 6);
            console.log("🎯 Displaying:", toDisplay.length, "products");
            
            setRelatedProducts(toDisplay);
            setIsLoading(false);
          } else if (action.type.endsWith('/rejected')) {
            console.error("❌ Failed to fetch:", action.error);
            setError(action.error?.message || "Failed to load related products");
            setIsLoading(false);
            setRelatedProducts([]);
          }
        })
        .catch((error) => {
          console.error("❌ Error fetching related products:", error);
          setError(error.message || "Failed to load related products");
          setIsLoading(false);
          setRelatedProducts([]);
        });
    }
  }, [currentProduct?.id, currentProduct?.collection, dispatch]);

  // Function to get the first available image from a product
  const getFirstImage = (product) => {
    if (!product) return null;
    
    // Try to get image from stockDetails (matching ProductDetails structure)
    if (product.stockDetails) {
      const sizes = Object.keys(product.stockDetails);
      if (sizes.length > 0) {
        const firstSize = sizes[0];
        const colors = Object.keys(product.stockDetails[firstSize]);
        if (colors.length > 0) {
          const firstColor = colors[0];
          const images = product.stockDetails[firstSize][firstColor]?.images;
          if (images && images.length > 0) {
            return images[0];
          }
        }
      }
    }
    
    // Try to get image from images array
    if (product.images && product.images.length > 0) {
      return product.images[0];
    }
    
    // Fallback to colorImages if it exists
    if (product.colorImages && Object.keys(product.colorImages).length > 0) {
      const firstColorImages = Object.values(product.colorImages)[0];
      if (Array.isArray(firstColorImages) && firstColorImages.length > 0) {
        return firstColorImages[0];
      }
    }
    
    return null;
  };

  // Function to get the selling price
  const getSellingPrice = (product) => {
    return product.sellingPrice || product.price;
  };

  // LOADING STATE
  if (isLoading) {
    return (
      <div className="bg-white border border-gray-200 mt-8 p-6 rounded-2xl shadow-sm">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
          Related Products
        </h2>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="ml-4 text-gray-600">Loading related products...</p>
        </div>
      </div>
    );
  }

  // ERROR STATE
  if (error) {
    return (
      <div className="bg-white border border-gray-200 mt-8 p-6 rounded-2xl shadow-sm">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
          Related Products
        </h2>
        <div className="text-center py-8">
          <p className="text-red-500 mb-2">⚠️ {error}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-indigo-600 hover:text-indigo-700 font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // EMPTY STATE
  if (!relatedProducts.length) {
    return (
      <div className="bg-white border border-gray-200 mt-8 p-6 rounded-2xl shadow-sm">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
          Related Products
        </h2>
        <div className="text-center py-8">
          <p className="text-gray-500">No related products found in this collection.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 mt-8 p-6 rounded-2xl shadow-sm">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
        Related Products
        <span className="text-sm font-normal text-gray-500 ml-2">
          ({relatedProducts.length} item{relatedProducts.length !== 1 ? 's' : ''})
        </span>
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {relatedProducts.map((p) => {
          const firstImage = getFirstImage(p);

          return (
            <div
              key={p.id}
              onClick={() => {
                navigate(`/product/${p.id}`);
                window.scrollTo(0, 0);
              }}
              className="bg-gray-50 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="aspect-square bg-gray-100 overflow-hidden">
                {firstImage ? (
                  <img
                    src={firstImage}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400 text-4xl">
                    📷
                  </div>
                )}
              </div>
              <div className="p-3 text-center">
                <h3 className="text-xs sm:text-sm font-semibold text-gray-900 line-clamp-2 mb-1">
                  {p.title}
                </h3>
                <p className="text-gray-500 text-xs mt-1">{p.collection}</p>
                <span className="text-indigo-600 font-bold text-sm sm:text-base block mt-1">
                  ₹{getSellingPrice(p)}
                </span>
                {p.discount && p.discount > 0 && (
                  <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full mt-1 inline-block">
                    {p.discount}% OFF
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RelatedProducts;