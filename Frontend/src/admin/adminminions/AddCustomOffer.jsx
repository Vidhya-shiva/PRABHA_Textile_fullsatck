import React, { useState } from "react";

const AddCustomOffer = ({ onAdd }) => {
  const [offer, setOffer] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const trimmed = offer.trim();
    if (!trimmed) return alert("Offer name required");
    onAdd({ offer: trimmed });
    setOffer("");
  };

  return (
    <form onSubmit={submit} className="flex gap-2 items-center">
      <input
        type="text"
        value={offer}
        onChange={(e) => setOffer(e.target.value)}
        placeholder="e.g. Flash Sale"
        className="border p-2 rounded w-60"
      />
      <button
        type="submit"
        className="bg-indigo-600 text-white px-3 py-2 rounded hover:bg-indigo-700"
      >
        Add
      </button>
    </form>
  );
};

export default AddCustomOffer;
