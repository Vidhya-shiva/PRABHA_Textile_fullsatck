import React, { useState } from "react";

const AddCustomCollection = ({ onAdd }) => {
  const [collection, setCollection] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!collection.trim()) {
      alert("⚠️ Please enter a collection name before adding.");
      return;
    }

    onAdd({ collection: collection.trim() });
    setCollection("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-gray-50 border border-gray-200 p-4 rounded-lg space-y-3"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        <input
          type="text"
          placeholder="Enter new collection name"
          value={collection}
          onChange={(e) => setCollection(e.target.value)}
          className="border rounded-lg p-2 text-sm"
        />
        <button
          type="submit"
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm"
        >
          Add Collection
        </button>
      </div>
    </form>
  );
};

export default AddCustomCollection;