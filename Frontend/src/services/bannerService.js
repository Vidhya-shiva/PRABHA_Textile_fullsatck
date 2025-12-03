// Base API URL - adjust according to your environment
const API_BASE = `${import.meta.env.VITE_BACKEND_URL}`;

class BannerService {
  // Get all banners
  async getBanners() {
    try {
      const response = await fetch(`${API_BASE}/banners`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        return result.data;
      } else {
        throw new Error(result.message || 'Failed to fetch banners');
      }
    } catch (error) {
      console.error('Error fetching banners:', error);
      throw error;
    }
  }

  // Upload multiple banners
  async uploadBanners(banners) {
  try {
    const response = await fetch(`${API_BASE}/banners/createBanner`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ banners }),
    });

    console.log("response :", response);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();

    return result; // backend already returns { success, message, data }
  } catch (error) {
    console.error("Error uploading banners:", error);
    throw error;
  }
}


  // Update banner link
  async updateBanner(id, link) {
    try {
      const response = await fetch(`${API_BASE}/banners/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ link }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Failed to update banner');
      }

      return result.data;
    } catch (error) {
      console.error('Error updating banner:', error);
      throw error;
    }
  }

  // Delete banner
  async deleteBanner(id) {
    try {
      const response = await fetch(`${API_BASE}/banners/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Failed to delete banner');
      }

      return result.data;
    } catch (error) {
      console.error('Error deleting banner:', error);
      throw error;
    }
  }
}

export const bannerService = new BannerService();