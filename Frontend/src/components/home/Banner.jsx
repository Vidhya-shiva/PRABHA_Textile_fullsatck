import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchBanners } from "../../redux/slices/bannerSlice.js";

const Banner = () => {
  const dispatch = useDispatch();

  const { items } = useSelector((state) => state.banners);
  const banners = Array.isArray(items) ? items : [];

  const [current, setCurrent] = useState(0);

  // ✅ Fetch banners on mount
  useEffect(() => {
    console.log("🎯 Banner component mounted, fetching banners...");
    dispatch(fetchBanners());
  }, [dispatch]);

  // ✅ FIX: Listen for banner updates from admin
  useEffect(() => {
    const handleBannerUpdate = async (event) => {
      console.log("🔔 Banner: Received update event from Admin:", event.detail);
      
      try {
        // Force fresh fetch
        await dispatch(fetchBanners()).unwrap();
        console.log("✅ Banner: Refreshed with new data");
      } catch (error) {
        console.error("❌ Banner: Failed to refresh:", error);
      }
    };

    window.addEventListener('bannersUpdated', handleBannerUpdate);
    
    return () => {
      window.removeEventListener('bannersUpdated', handleBannerUpdate);
    };
  }, [dispatch]);

  // Auto slide
  useEffect(() => {
    if (banners.length === 0) return;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [banners]);

  // No banners UI
  if (banners.length === 0) {
    return (
      <div className="w-full h-[25vh] sm:h-[50vh] flex items-center justify-center bg-gray-100">
        <h2 className="text-gray-500 text-lg sm:text-2xl font-semibold text-center px-4">
          No banner uploaded yet
        </h2>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[25vh] sm:h-[50vh] md:h-[70vh] overflow-hidden">
      {/* SLIDES */}
      {banners.map((banner, index) => (
        <div
          key={banner._id}
          className={`absolute top-0 left-0 w-full h-full transition-opacity duration-1000 ${
            index === current ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <a
            href={banner.link || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full h-full"
          >
            <img
              src={banner.image}
              alt={`Banner ${index + 1}`}
              className="w-full h-full object-contain sm:object-cover"
            />
          </a>
        </div>
      ))}

      {/* DOTS */}
      <div className="absolute bottom-3 sm:bottom-6 left-1/2 -translate-x-1/2 flex gap-2 sm:gap-3">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all ${
              index === current ? "bg-white scale-125" : "bg-white/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default Banner;