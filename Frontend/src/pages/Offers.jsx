import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchOfferCollections } from "../redux/slices/collectionSlice.js";
import TimingBanner from "../components/minions/TimingBanner";

const Offers = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // 🆕 Get offer collections from Redux
  const { offerItems: offers, loading } = useSelector((state) => state.collections);

  useEffect(() => {
    // Fetch offer collections on mount
    dispatch(fetchOfferCollections());
  }, [dispatch]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-sm sm:text-base">Loading offers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-10">
      {/* TIMING BANNER */}
      <TimingBanner className="mt-3 sm:mt-5" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-10 sm:py-12">
        
        <div className="text-center mb-10 sm:mb-12 px-2">
          <h1 className="text-xl sm:text-4xl tracking-[0.15em] text-gray-900 font-medium uppercase mb-2 sm:mb-4">
            Special Offers & Deals
          </h1>
          <p className="text-sm sm:text-lg text-gray-600 max-w-2xl mx-auto">
            Discover amazing discounts and limited-time promotions tailored just for you
          </p>
        </div>

        {/* OFFERS GRID */}
        {offers.length === 0 ? (
          <div className="text-center py-10 sm:py-16 px-4">
            <div className="bg-white shadow-sm p-6 sm:p-12 max-w-md mx-auto rounded-lg">
              <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-6 bg-gray-100 flex items-center justify-center rounded-full">
                <svg className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
                  />
                </svg>
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">
                No Offers Available
              </h3>
              <p className="text-gray-500 text-sm sm:text-base mb-4 sm:mb-6">
                Check back later for exciting promotions and discounts
              </p>
              <button 
                onClick={() => navigate("/collection")}
                className="bg-blue-600 text-white px-5 py-2 text-sm sm:text-base rounded hover:bg-blue-700 transition duration-200"
              >
                Browse Collections
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {offers.map((offer, index) => (
              <div
                key={offer._id || index}
                onClick={() =>
                  navigate(
                    `/collection/${offer.name.toLowerCase().replace(/\s+/g, "-")}`
                  )
                }
                className="cursor-pointer bg-white shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 rounded-lg"
              >
                <div className="relative">
                  <div className="w-full h-40 sm:h-48 bg-gradient-to-br from-blue-50 to-purple-50">
                    {offer.image ? (
                      <img
                        src={offer.image}
                        alt={offer.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="text-center">
                          <svg className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1}
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          <span className="text-gray-400 text-xs sm:text-sm">No Image</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="absolute top-3 right-3 sm:top-4 sm:right-4 px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold bg-purple-600 text-white">
                    🎉 Special Offer
                  </div>
                </div>

                <div className="p-4 sm:p-6">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 capitalize">
                    {offer.name}
                  </h3>
                  <p className="text-sm text-gray-500 mt-2">
                    Exclusive deals on {offer.name} collection
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Offers;