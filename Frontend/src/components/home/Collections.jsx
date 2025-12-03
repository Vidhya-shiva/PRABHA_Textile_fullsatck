import React from "react";
import { useNavigate } from "react-router-dom";
import collection from "../../assets/others/green.jpeg";
import offer from "../../assets/others/pink2.jpeg";

const CollectionShowcase = () => {
  const navigate = useNavigate();

  const collections = [
    {
      title: "Trending Now",
      subtitle: "Shop Now",
      image: collection,
      textColor: "text-black",
      route: "/prabhaHotCollection", // 👈 navigate here on click
    },
    {
      title: "Exclusive Launches",
      subtitle: "Shop Now",
      image: offer,
      textColor: "text-black",
      route: "/newarrivals", // 👈 navigate here on click
    },
  ];

  return (
    <section className="w-full relative">
      {/* ✅ Section Title - Right Corner */}
      <h2 className="md:text-4xl text-right mb-10 mt-6 pr-6 md:pr-12 text-lg sm:text-xl tracking-[0.15em] text-gray-800 font-medium uppercase">
        What’s Hot Now in Prabha tex
      </h2>

      {/* ✅ Clickable Collection Banners */}
      <div className="grid grid-cols-1 md:grid-cols-2">
        {collections.map((item, index) => (
          <div
            key={index}
            onClick={() => navigate(item.route)} // 👈 navigate on click
            className="relative group h-[500px] md:h-[600px] overflow-hidden bg-gray-100 cursor-pointer"
          >
            {/* Image */}
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
              className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-105 block"
            />

            {/* Overlay content */}
            <div
              className={`absolute inset-0 flex flex-col justify-end items-center pb-12 text-center ${item.textColor}`}
            >
              <h2 className="text-2xl text-white md:text-3xl font-semibold tracking-wide mb-2">
                {item.title}
              </h2>
              <button className="text-sm text-white font-medium border-b border-current hover:opacity-80 transition-opacity duration-300">
                {item.subtitle}
              </button>
            </div>

            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CollectionShowcase;
