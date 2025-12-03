// import React, { useEffect, useState } from "react";

// const OfferProduct = ({ productId }) => {
//   const [matchedOffers, setMatchedOffers] = useState([]);

//   useEffect(() => {
//     if (!productId) return;

//     const allOffers = JSON.parse(localStorage.getItem("adminOffers")) || [];

//     // Filter: ONLY product-matched offers
//     const filtered = allOffers.filter((offer) => {
//       if (offer.enabled === false) return false;

//       return (
//         offer.applyToProducts === true &&
//         Array.isArray(offer.appliedProductIds) &&
//         offer.appliedProductIds.includes(productId)
//       );
//     });

//     setMatchedOffers(filtered);
//   }, [productId]);

//   return (
//     <div className="p-4">
//       <h2 className="text-xl font-bold mb-4">
//         Offers for Product ID:{" "}
//         <span className="text-indigo-600 font-mono">{productId}</span>
//       </h2>

//       {matchedOffers.length === 0 && (
//         <p className="text-gray-500">No offers matched for this product.</p>
//       )}

//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         {matchedOffers.map((offer) => (
//           <div
//             key={offer.id}
//             className="border rounded-lg p-4 shadow-sm bg-white"
//           >
//             <h3 className="text-lg font-semibold">{offer.title}</h3>

//             {offer.description && (
//               <p className="text-sm text-gray-600">{offer.description}</p>
//             )}

//             <div className="mt-2 text-sm">
//               <p>
//                 <strong>Discount:</strong>{" "}
//                 {offer.discountType === "percentage"
//                   ? `${offer.discountValue}%`
//                   : `₹ ${offer.discountValue}`}
//               </p>
//               <p>
//                 <strong>Valid:</strong> {offer.startDate} → {offer.endDate}
//               </p>
//             </div>

//             {/* Images */}
//             {offer.images?.length > 0 && (
//               <div className="mt-3 grid grid-cols-3 gap-2">
//                 {offer.images.map((img, idx) => (
//                   <img
//                     key={idx}
//                     src={img.dataUrl}
//                     alt=""
//                     className="w-full h-20 object-cover rounded"
//                   />
//                 ))}
//               </div>
//             )}

//             <div className="text-xs mt-3 text-gray-500">
//               Offer ID: {offer.id}
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default OfferProduct;