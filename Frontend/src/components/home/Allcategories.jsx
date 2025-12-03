import React from "react";
import { products } from "../../constants/database"; // adjust the import path if needed
import { useNavigate } from "react-router-dom";

const Allcategories = () => {
  const navigate = useNavigate();

  // ✅ Flatten all type-level data from db.js
  const allTypes = products.flatMap((genderItem) =>
    genderItem.categories.flatMap((cat) =>
      cat.subCategories.flatMap((sub) =>
        sub.types.map((type) => ({
          name: typeof type === "string" ? type : type.name,
          image:
            typeof type === "string"
              ? sub.image // fallback to subcategory image
              : type.image || sub.image,
          gender: genderItem.gender,
          category: cat.name,
          subCategory: sub.name,
        }))
      )
    )
  );

  return (
    <section className="py-10 px-4 sm:px-6 md:px-20 bg-gray-50 min-h-screen overflow-x-hidden">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-gray-900 mb-3">
          Explore All Categories
        </h1>
        <p className="text-gray-500 text-base sm:text-lg max-w-2xl mx-auto">
          Browse through our finest textile collections for every occasion.
        </p>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-4 sm:gap-6 justify-center place-items-center w-full">
        {allTypes.map((item, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-md hover:shadow-lg transition-transform duration-300 hover:scale-105 overflow-hidden relative group w-[140px] sm:w-[160px] md:w-[180px] h-[250px] sm:h-[280px] md:h-[320px]"
          >
            <div
              className="w-full h-[160px] sm:h-[200px] md:h-[240px] overflow-hidden cursor-pointer relative"
              onClick={() =>
                navigate(
                  `/category/${item.gender.toLowerCase()}/${item.category.toLowerCase()}/${item.subCategory.toLowerCase()}/${item.name.toLowerCase()}`
                )
              }
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />

              {/* Hover Button Overlay - positioned bottom */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end justify-center pb-3 sm:pb-4">
                <button
                  onClick={() =>
                    navigate(
                      `/category/${item.gender.toLowerCase()}/${item.category.toLowerCase()}/${item.subCategory.toLowerCase()}/${item.name.toLowerCase()}`
                    )
                  }
                  className="px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-600 text-white text-xs sm:text-sm rounded-md hover:bg-blue-700 transition-all"
                >
                  View More
                </button>
              </div>
            </div>

            {/* Text Section */}
            <div className="p-3 sm:p-4 text-center">
              <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-1 sm:mb-2 line-clamp-2">
                {item.name}
              </h3>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Allcategories;
