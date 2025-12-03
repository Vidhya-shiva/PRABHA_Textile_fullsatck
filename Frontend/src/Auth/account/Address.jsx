import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MapPin, Trash2, Save, Loader } from "lucide-react";
import {
  fetchAddress,
  saveAddress,
  deleteAddress,
  clearAddressError,
  clearAddressSuccess,
} from "../../redux/slices/addressSlice.js";

const Address = () => {
  const dispatch = useDispatch();
  const { address, loading, error, success } = useSelector((state) => state.address);
  const { user } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    street: "",
    village: "",
    po: "",
    taluk: "",
    district: "",
    state: "",
    pincode: "",
    country: "",
  });

  // Load saved address on mount
  useEffect(() => {
    if (user) {
      dispatch(fetchAddress());
    }
  }, [dispatch, user]);

  // Update form when address is fetched
  useEffect(() => {
    if (address) {
      setForm({
        street: address.street || "",
        village: address.village || "",
        po: address.po || "",
        taluk: address.taluk || "",
        district: address.district || "",
        state: address.state || "",
        pincode: address.pincode || "",
        country: address.country || "",
      });
    }
  }, [address]);

  // Show success/error messages
  useEffect(() => {
    if (success) {
      alert("✅ Address saved successfully!");
      dispatch(clearAddressSuccess());
    }
    if (error) {
      alert(`⚠️ ${error}`);
      dispatch(clearAddressError());
    }
  }, [success, error, dispatch]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = (e) => {
    e.preventDefault();

    const { street, village, district, state, pincode, country } = form;
    if (!street || !village || !district || !state || !pincode || !country) {
      alert("⚠️ Please fill in all required fields.");
      return;
    }

    dispatch(saveAddress(form));
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this address?")) {
      dispatch(deleteAddress());
      setForm({
        street: "",
        village: "",
        po: "",
        taluk: "",
        district: "",
        state: "",
        pincode: "",
        country: "",
      });
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-6 flex items-center justify-between">
        <span className="flex items-center">
          <MapPin className="mr-2" size={20} />
          Saved Address
        </span>
      </h2>

      {loading && (
        <div className="flex justify-center items-center py-8">
          <Loader className="animate-spin" size={32} />
        </div>
      )}

      {!loading && (
        <form
          onSubmit={handleSave}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 bg-gray-50 p-4 rounded-lg border"
        >
          {[
            { label: "Street", name: "street", required: true },
            { label: "Village", name: "village", required: true },
            { label: "Post Office", name: "po", required: false },
            { label: "Taluk", name: "taluk", required: false },
            { label: "District", name: "district", required: true },
            { label: "State", name: "state", required: true },
            { label: "Pincode", name: "pincode", required: true },
            { label: "Country", name: "country", required: true },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-gray-700 mb-1">
                {field.label} {field.required && <span className="text-red-500">*</span>}
              </label>
              <input
                type="text"
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                placeholder={`Enter ${field.label}`}
                className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                required={field.required}
              />
            </div>
          ))}

          <div className="md:col-span-2 flex justify-between items-center">
            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition flex items-center disabled:opacity-50"
            >
              <Save size={16} className="mr-2" />
              {address ? "Update Address" : "Save Address"}
            </button>

            {address && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={loading}
                className="text-red-600 hover:text-red-800 flex items-center disabled:opacity-50"
              >
                <Trash2 size={16} className="mr-2" />
                Delete Address
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
};

export default Address;