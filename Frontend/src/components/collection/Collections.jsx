import React, { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchEnabledCollections, fetchCollectionByName } from "../../redux/slices/collectionSlice";

const Collection = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { name } = useParams();

  const { enabledItems: collections, currentCollection, loading } = useSelector(
    (state) => state.collections
  );

  // Format display name (remove underscores)
  const formatName = (str) => str.replace(/_/g, " ");

  useEffect(() => {
    if (name) {
      // Fetch specific collection by name
      dispatch(fetchCollectionByName(name.replace(/-/g, " ")));
    } else {
      // Fetch all enabled collections
      dispatch(fetchEnabledCollections());
    }
  }, [dispatch, name]);

  // If loading
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading collections...</p>
        </div>
      </div>
    );
  }

  // If a specific collection is opened
  if (name && currentCollection) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          {currentCollection.image && (
            <img
              src={currentCollection.image}
              alt={currentCollection.name}
              className="w-full max-w-md mx-auto rounded-lg shadow-lg mb-6"
            />
          )}
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {currentCollection.name}
          </h1>
          <p className="text-gray-500 mb-6">
            Products under this collection will appear here.
          </p>
          {currentCollection.offerEnabled && (
            <div className="inline-block bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              🎉 Special Offer Available
            </div>
          )}
          <button
            onClick={() => navigate("/collection")}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
          >
            ← Back to All Collections
          </button>
        </div>
      </div>
    );
  }

  // Show all enabled collections in 4 columns
  return (
    <section className="relative py-12 px-4 sm:px-10 md:px-20 bg-white">
      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <h2 className="md:text-4xl text-lg sm:text-xl tracking-[0.15em] text-gray-800 font-medium uppercase">
          Active Collections
        </h2>
      </div>

      {/* Grid Container - 4 columns */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {collections.length > 0 ? (
          collections.map((col) => (
            <div
              key={col._id}
              onClick={() =>
                navigate(`/collection/${col.name.toLowerCase().replace(/\s+/g, "-")}`)
              }
              className="cursor-pointer group"
            >
              <div className="w-full aspect-[3/4] overflow-hidden bg-gray-50 relative">
                {col.image ? (
                  <img
                    src={col.image}
                    alt={col.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                    <div className="text-center text-gray-400">
                      <div className="text-4xl mb-2">📁</div>
                      <div className="text-sm">{col.name}</div>
                    </div>
                  </div>
                )}
                
                {/* Offer Badge */}
                {col.offerEnabled && (
                  <div className="absolute top-2 right-2 bg-purple-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
                    🎉 Offer
                  </div>
                )}
              </div>

              <div className="mt-4 text-left space-y-1">
                <p className="text-xs tracking-wide text-gray-500 uppercase">
                  Collection
                </p>
                <p className="text-sm sm:text-base text-gray-900 font-light">
                  {col.name}
                </p>
              </div>
            </div>
          ))
        ) : (
          // Empty state when no collections are available
          <div className="col-span-4 text-center py-12">
            <div className="text-6xl mb-4">📂</div>
            <p className="text-lg text-gray-500 mb-2">
              No active collections found
            </p>
            <p className="text-sm text-gray-400">
              Please enable some collections in the Admin Panel.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Collection;