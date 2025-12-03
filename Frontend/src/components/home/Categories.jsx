import React, { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaAngleLeft, FaAngleRight } from "react-icons/fa6";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_BACKEND_URL}`;

const Categories = () => {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredCard, setHoveredCard] = useState(null);

  // Fetch enabled collections
  useEffect(() => {
    const loadCollections = async () => {
      try {
        const response = await axios.get(`${API_URL}/collections/enabled`);
        
        if (response.data.success) {
          const sortedCollections = response.data.data
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 10);

          setCollections(sortedCollections);
        }
      } catch (error) {
        console.error("Error loading collections:", error);
      } finally {
        setLoading(false);
      }
    };

    loadCollections();
  }, []);

  const scroll = (direction) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: direction === "left" ? -500 : 500,
        behavior: "smooth",
      });
    }
  };

  // Auto scroll
  useEffect(() => {
    const interval = setInterval(() => {
      if (scrollRef.current && collections.length > 0) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;

        if (scrollLeft + clientWidth >= scrollWidth - 10) {
          scrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          scrollRef.current.scrollBy({ left: 500, behavior: "smooth" });
        }
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [collections.length]);

  return (
    <section className="relative py-16 px-4 sm:px-10 md:px-20 bg-gradient-to-b from-white to-gray-50">
      
      {/* Background Decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-50 rounded-full blur-3xl opacity-30 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-50 rounded-full blur-3xl opacity-30 pointer-events-none"></div>

      <div className="relative z-10">

        {/* Header */}
        <div className="flex justify-between items-end mb-12 border-b border-gray-200 pb-6">
          <div>
            <p className="text-sm text-gray-500 mb-2 tracking-wider uppercase">Curated for You</p>
            <h2 className="text-3xl md:text-5xl text-gray-900 font-bold tracking-tight">
              Featured Collections
            </h2>
          </div>
          <button
            onClick={() => navigate("/collection")}
            className="px-6 py-2.5 text-sm font-semibold text-gray-700 border-2 border-gray-300 hover:border-gray-900 hover:bg-gray-900 hover:text-white transition-all duration-300 rounded-md"
          >
            VIEW ALL
          </button>
        </div>

        {/* Slider */}
        <div className="relative">
          
          {/* Left Arrow */}
          <button
            onClick={() => scroll("left")}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-5 z-20 bg-white border-2 border-gray-300 p-3 rounded-full shadow-lg hover:scale-110 transition"
          >
            <FaAngleLeft className="text-gray-700 w-5 h-5" />
          </button>

          {/* Scrollable Cards */}
          <div
            ref={scrollRef}
            className="flex gap-8 overflow-x-auto scroll-smooth scrollbar-hide px-2 snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {collections.length > 0 ? (
              collections.map((item) => (
                <div
                  key={item._id}
                  onClick={() => navigate(`/collection/${item.name.toLowerCase().replace(/\s+/g, "-")}`)}
                  onMouseEnter={() => setHoveredCard(item._id)}
                  onMouseLeave={() => setHoveredCard(null)}
                  className="flex-shrink-0 flex flex-col items-center cursor-pointer group snap-center"
                >
                  {/* Circular Image */}
                  <div className="w-[160px] h-[160px] md:w-[180px] md:h-[180px] rounded-full overflow-hidden bg-gray-100 border-4 border-white shadow-lg hover:shadow-2xl transition-all transform hover:scale-105 relative">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        loading="lazy"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                        <div className="text-center text-gray-400">
                          <div className="text-4xl">📦</div>
                        </div>
                      </div>
                    )}

                    {/* Hover Overlay */}
                    <div className={`absolute inset-0 bg-black/30 transition-opacity flex items-center justify-center ${hoveredCard === item._id ? 'opacity-100' : 'opacity-0'}`}>
                      <p className="text-white text-sm font-semibold">View →</p>
                    </div>
                  </div>

                  {/* Collection Name */}
                  <div className="mt-4 text-center">
                    <p className="text-sm md:text-base text-gray-900 font-semibold">{item.name}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex-shrink-0 w-full text-center py-16">
                <div className="text-8xl mb-6">📂</div>
                <p className="text-2xl text-gray-700 font-semibold mb-2">No collections available</p>
                <p className="text-base text-gray-500">Enable collections in Admin Panel to see them here</p>
              </div>
            )}
          </div>

          {/* Right Arrow */}
          <button
            onClick={() => scroll("right")}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-5 z-20 bg-white border-2 border-gray-300 p-3 rounded-full shadow-lg hover:scale-110 transition"
          >
            <FaAngleRight className="text-gray-700 w-5 h-5" />
          </button>
        </div>

        <div className="mt-12 flex justify-center">
          <div className="h-px w-32 bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
        </div>

      </div>
    </section>
  );
};

export default Categories;