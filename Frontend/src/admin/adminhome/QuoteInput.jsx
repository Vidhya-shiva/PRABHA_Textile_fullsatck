import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  fetchQuotes,
  addQuote,
  deleteQuote,
  updateQuote,
  clearAllQuotes,
} from "../../redux/slices/quoteSlice.js";

import { Plus, Trash2, Edit3, Save, X } from "lucide-react";

const QuoteInput = () => {
  const dispatch = useDispatch();
  const { list: quotes } = useSelector((state) => state.quotes);

  const [newQuote, setNewQuote] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);
  const [editText, setEditText] = useState("");

  // Load from Backend on Mount
  useEffect(() => {
    dispatch(fetchQuotes());
  }, [dispatch]);

  // Add Quote
  const handleAdd = () => {
    if (!newQuote.trim()) return;
    dispatch(addQuote(newQuote.trim()));
    setNewQuote("");
  };

  // Begin Edit
  const startEditing = (index) => {
    setEditingIndex(index);
    setEditText(quotes[index].text);
  };

  // Save Edit (Redux)
  const saveEdit = () => {
    const quote = quotes[editingIndex];
    dispatch(updateQuote({ id: quote._id, text: editText.trim() }));
    setEditingIndex(null);
    setEditText("");
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setEditText("");
  };

  // Delete Quote
  const handleDelete = (id) => {
    dispatch(deleteQuote(id));
  };

  // Clear all
  const clearAll = () => {
    dispatch(clearAllQuotes());
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* HEADER */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manage Navbar Quotes</h1>
          <p className="text-sm text-gray-500">
            Add, edit, or delete quotes — updates reflect automatically on your website.
          </p>
        </div>
        <div className="flex items-center gap-3 mt-3 sm:mt-0">
          <span className="text-sm text-gray-600">
            {quotes.length} quote{quotes.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* MAIN */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="bg-white shadow-md rounded-xl p-6">

          {/* Add Quote Form */}
          <div className="mb-6">
            <label className="block font-medium mb-2">Add New Quote</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter a new quote..."
                value={newQuote}
                onChange={(e) => setNewQuote(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 
                  focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <button
                onClick={handleAdd}
                disabled={!newQuote.trim()}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg 
                hover:bg-indigo-700 disabled:bg-gray-400 flex items-center gap-2 font-medium transition-colors"
              >
                <Plus size={18} /> Add
              </button>
            </div>
          </div>

          {/* Quotes List */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Current Quotes
            </h2>

            {quotes.length > 0 ? (
              <div className="space-y-3">
                {quotes.map((quote, index) => (
                  <div
                    key={quote._id}
                    className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 hover:shadow-sm transition-shadow"
                  >
                    {editingIndex === index ? (
                      // EDIT MODE
                      <div className="flex items-center gap-2 flex-1">
                        <input
                          type="text"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 
                          focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          autoFocus
                        />
                        <button
                          onClick={saveEdit}
                          className="text-green-600 hover:text-green-800 p-2 rounded-lg hover:bg-green-50 transition-colors"
                        >
                          <Save size={18} />
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    ) : (
                      // VIEW MODE
                      <>
                        <span className="text-gray-700 flex-1 text-sm">{quote.text}</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => startEditing(index)}
                            className="text-blue-500 hover:text-blue-700 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(quote._id)}
                            className="text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-gray-500 text-sm">No quotes added yet.</p>
                <p className="text-gray-400 text-xs mt-1">
                  Add your first quote using the form above
                </p>
              </div>
            )}
          </div>

          {/* Clear All Button */}
          {quotes.length > 0 && (
            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
              <button
                onClick={clearAll}
                className="text-sm text-gray-600 hover:text-gray-800 underline"
              >
                Clear all quotes
              </button>
            </div>
          )}

          {/* Live Preview */}
          {quotes.length > 0 && (
            <div className="mt-8 border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Live Preview</h3>

              <div className="bg-indigo-600 text-white rounded-lg px-4 py-3 text-sm font-medium">
                <div className="flex flex-wrap gap-4 justify-center">
                  {quotes.map((q) => (
                    <span key={q._id} className="flex items-center gap-2">
                      {q.text}
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-xs text-gray-500 mt-2 text-center">
                This is how your quotes will appear in the navbar
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuoteInput;