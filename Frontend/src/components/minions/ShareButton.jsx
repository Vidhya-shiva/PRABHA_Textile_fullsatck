import React from "react";
import { FaShareAlt } from "react-icons/fa";

const ShareButton = ({ title }) => {
  const handleShare = async () => {
    const shareData = {
      title: title || "Check this out!",
      text: "Found something interesting for you!",
      url: window.location.href, // dynamic current page URL
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        console.log("Shared successfully");
      } else {
        // Fallback for browsers that don't support Web Share API
        navigator.clipboard.writeText(window.location.href);
        alert("Link copied to clipboard!");
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  return (
    <button
      onClick={handleShare}
      className="flex items-center gap-2 md:p-3 duration-300 text-blue-700 justify-center text-lg sm:text-2xl bg-white/80 backdrop-blur-sm rounded-full p-2 sm:p-3 shadow-md hover:scale-110 transition-all"
    >
      <FaShareAlt />
    </button>
  );
};

export default ShareButton;