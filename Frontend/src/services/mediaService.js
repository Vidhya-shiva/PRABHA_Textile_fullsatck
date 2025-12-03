// services/mediaService.js
import axios from "axios";

const API_URL = `${import.meta.env.VITE_BACKEND_URL}/media`;

// Get all media items
const getAllMedia = async (token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.get(API_URL, config);
  return response.data.data;
};

// Upload a new media item
// Note the corrected parameter order: (mediaData, token)
const uploadMedia = async (mediaData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  const response = await axios.post(API_URL, mediaData, config);
  return response.data.data;
};

// Update an existing media item
const updateMedia = async (id, mediaData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  const response = await axios.put(`${API_URL}/${id}`, mediaData, config);
  return response.data.data;
};

// Delete a media item
const deleteMedia = async (id, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  await axios.delete(`${API_URL}/${id}`, config);
  return id; // Return the id for the Redux reducer
};

const mediaService = {
  getAllMedia,
  uploadMedia,
  updateMedia,
  deleteMedia,
};

export default mediaService;