// components/Experience.js
import React, { useEffect } from "react";
import { FaYoutube, FaInstagram } from "react-icons/fa";
import { useSelector, useDispatch } from "react-redux";
import { fetchMedia } from "../../redux/slices/mediaSlice.js";

const Experience = () => {
  const dispatch = useDispatch();
  const {
    youtube = [],
    reels = [],
    status,
  } = useSelector((state) => state.media);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchMedia());
    }
  }, [status, dispatch]);

  // Reusable Media Section
  const MediaSection = ({ title, icon, items = [], type }) => {
    const [selectedIndex, setSelectedIndex] = React.useState(0);

    const safeItems = Array.isArray(items) ? items : [];

    const getEmbedUrl = (url) => {
      if (!url) return "";
      if (url.includes("youtube.com/watch?v=")) {
        const id = url.split("v=")[1]?.split("&")[0];
        return `https://www.youtube.com/embed/${id}`;
      }
      if (url.includes("youtu.be/")) {
        const id = url.split("youtu.be/")[1]?.split("?")[0];
        return `https://www.youtube.com/embed/${id}`;
      }
      if (url.includes("instagram.com/reel/")) {
        const id = url.split("/reel/")[1]?.split("/")[0];
        return `https://www.instagram.com/reel/${id}/embed`;
      }
      return url;
    };

    return (
      <div className="relative group h-[500px] md:h-[600px] overflow-hidden bg-gray-100 cursor-pointer">
        {/* Main Video Player */}
        {safeItems.length > 0 ? (
          <div className="w-full h-full">
            <div
              className="w-full h-full relative cursor-pointer"
              onClick={() =>
                window.open(safeItems[selectedIndex]?.url, "_blank")
              }
            >
              <img
                src={safeItems[selectedIndex]?.banner || "/fallback-banner.jpg"}
                alt={title}
                className="w-full h-full object-cover shadow-lg transition-transform duration-300 hover:scale-105"
              />

              {/* Play Overlay */}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300">
                <span className="text-white text-xl font-semibold">
                  View {type}
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* SAFE fallback — no crash */
          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
            <p className="text-gray-500 text-lg">No {type} content available</p>
          </div>
        )}

        {/* Thumbnail Section */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-sm px-4 py-3 rounded-lg text-center w-[80%]">
          {safeItems.length > 1 && (
            <div className="flex justify-center gap-2 my-2 overflow-x-auto py-1">
              {safeItems.map((item, idx) => (
                <img
                  key={idx}
                  src={item.banner || item.image || "/default-banner.jpg"}
                  alt={`Banner ${idx + 1}`}
                  className={`w-24 h-14 object-cover rounded-md border-2 transition-all duration-300 ${
                    selectedIndex === idx
                      ? "border-red-500 scale-105"
                      : "border-transparent opacity-80 hover:opacity-100"
                  }`}
                  onClick={() => setSelectedIndex(idx)}
                />
              ))}
            </div>
          )}
        </div>

        {/* LIVE badge */}
        {safeItems.length > 0 && safeItems[selectedIndex]?.isLive && (
          <div className="absolute top-4 right-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2">
            <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
            LIVE
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="w-full relative">
      <h2 className="md:text-4xl text-right mb-10 mt-6 pr-6 md:pr-12 text-lg sm:text-xl tracking-[0.15em] text-gray-800 font-medium uppercase">
        Live & Media Experience
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2">
        <MediaSection
          title="YouTube Videos"
          icon={<FaYoutube className="text-red-600" />}
          items={youtube}
          type="YouTube"
        />
        <MediaSection
          title="Instagram Reels"
          icon={<FaInstagram className="text-pink-500" />}
          items={reels}
          type="Instagram Reels"
        />
      </div>
    </section>
  );
};

export default Experience;
