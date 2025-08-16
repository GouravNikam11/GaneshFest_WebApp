import axios from 'axios';

// Base API configuration
const API_BASE_URL = 'http://localhost:5000/api'; // Change this to your .NET Web API URL

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Persistent user identifier for public like/view APIs
export const getUserIdentifier = () => {
  try {
    // Prefer logged-in user's email/id if available
    const adminUserStr = sessionStorage.getItem('adminUser');
    const advertiserUserStr = sessionStorage.getItem('advertiserUser');
    let identifier = null;

    if (adminUserStr) {
      const adminUser = JSON.parse(adminUserStr);
      identifier = adminUser?.email || adminUser?.name || null;
    } else if (advertiserUserStr) {
      const advertiserUser = JSON.parse(advertiserUserStr);
      identifier = advertiserUser?.email || advertiserUser?.name || null;
    }

    if (identifier) {
      localStorage.setItem('userIdentifier', identifier);
      return identifier;
    }

    let stored = localStorage.getItem('userIdentifier');
    if (!stored) {
      if (window?.crypto?.randomUUID) {
        stored = window.crypto.randomUUID();
      } else {
        stored = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      }
      localStorage.setItem('userIdentifier', stored);
    }
    return stored;
  } catch (e) {
    // Fallback in extreme cases
    return 'guest';
  }
};

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    // Only add Authorization header if it's not already set
    if (!config.headers.Authorization) {
    const adminToken = sessionStorage.getItem('adminToken');
    const advertiserToken = sessionStorage.getItem('advertiserToken');
    
    if (adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    } else if (advertiserToken) {
      config.headers.Authorization = `Bearer ${advertiserToken}`;
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Dummy data for development
export const dummyData = {
  mandals: [
    {
      id: 1,
      name: "Shree Ganesh Mandal",
      area: "Andheri West",
      address: "123, MG Road, Andheri West, Mumbai",
      description: "One of the oldest and most prestigious Ganesh Mandals in Mumbai. Known for its grand celebrations and cultural programs.",
      images: [
        "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=500&h=300&fit=crop",
        "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=500&h=300&fit=crop",
        "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=500&h=300&fit=crop"
      ],
      events: [
        {
          id: 1,
          date: "2024-09-15",
          description: "Ganesh Chaturthi Puja"
        },
        {
          id: 2,
          date: "2024-09-20",
          description: "Cultural Program"
        },
        {
          id: 3,
          date: "2024-09-25",
          description: "Visarjan Ceremony"
        }
      ],
      viewCount: 1250,
      likeCount: 89,
      isLiked: false
    },
    {
      id: 2,
      name: "Lalbaugcha Raja",
      area: "Lalbaug",
      address: "Lalbaug Market, Mumbai",
      description: "The most famous Ganesh Mandal in Mumbai, attracting millions of devotees every year.",
      images: [
        "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=500&h=300&fit=crop",
        "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=500&h=300&fit=crop"
      ],
      events: [
        {
          id: 1,
          date: "2024-09-15",
          description: "Ganesh Chaturthi Puja"
        },
        {
          id: 2,
          date: "2024-09-25",
          description: "Visarjan Ceremony"
        }
      ],
      viewCount: 5000,
      likeCount: 450,
      isLiked: true
    },
    {
      id: 3,
      name: "Ganesh Galli Mandal",
      area: "Dadar",
      address: "Ganesh Galli, Dadar West, Mumbai",
      description: "A traditional mandal with rich cultural heritage and community involvement.",
      images: [
        "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=500&h=300&fit=crop"
      ],
      events: [
        {
          id: 1,
          date: "2024-09-15",
          description: "Ganesh Chaturthi Puja"
        }
      ],
      viewCount: 800,
      likeCount: 67,
      isLiked: false
    }
  ],
  advertisements: [
    {
      id: 1,
      name: "Festival Shopping Mall",
      address: "Andheri West, Mumbai",
      images: [
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=200&fit=crop"
      ]
    },
    {
      id: 2,
      name: "Traditional Sweets Shop",
      address: "Dadar, Mumbai",
      images: [
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=200&fit=crop"
      ]
    },
    {
      id: 3,
      name: "Festival Decorations",
      address: "Bandra West, Mumbai",
      images: [
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=200&fit=crop",
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=200&fit=crop"
      ]
    }
  ]
};

// API functions
export const apiService = {
  // Public Mandals API (user facing)
  getPublicMandals: async ({ search = '', area = '', page = 1, pageSize = 20 } = {}) => {
    try {
      const response = await api.get('/public/PublicMandals', {
        params: { search, area, page, pageSize }
      });
      return response;
    } catch (error) {
      console.error('Error fetching public mandals:', error);
      throw error;
    }
  },

  getPublicMandalByIdWithView: async (mandalId) => {
    try {
      const userIdentifier = getUserIdentifier();
      const response = await api.get(`/public/PublicMandals/${mandalId}`, {
        params: { userIdentifier }
      });
      return response;
    } catch (error) {
      console.error('Error fetching public mandal by id:', error);
      throw error;
    }
  },

  likePublicMandal: async (mandalId) => {
    try {
      const userIdentifier = getUserIdentifier();
      const response = await api.post(`/public/PublicMandals/${mandalId}/like`, null, {
        params: { userIdentifier }
      });
      return response;
    } catch (error) {
      console.error('Error liking public mandal:', error);
      throw error;
    }
  },
  // Admin Mandal APIs (real backend)
  getAdminMandals: async ({ search = '', area = '', page = 1, pageSize = 10 } = {}) => {
    try {
      // Get admin token specifically for this API call
      const adminToken = sessionStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('Admin token not found. Please login as admin.');
      }

      const response = await api.get('/admin/Mandals', {
        params: { search, area, page, pageSize },
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      return response;
    } catch (error) {
      console.error('Error fetching admin mandals:', error);
      throw error;
    }
  },

  createAdminMandal: async ({ mandalName, description, address, area, createdBy, events = [], images = [] }) => {
    try {
      // Get admin token specifically for this API call
      const adminToken = sessionStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('Admin token not found. Please login as admin.');
      }

      const formData = new FormData();
      formData.append('mandalName', mandalName);
      formData.append('description', description);
      formData.append('address', address);
      formData.append('area', area);
      if (createdBy !== undefined && createdBy !== null) {
        formData.append('createdBy', createdBy);
      }

      // Try sending events as JSON string (typical .NET FromForm complex type handling)
      // If backend expects different shape, we can adapt.
      if (Array.isArray(events) && events.length > 0) {
        formData.append('events', JSON.stringify(events));
      }

      // Append files (array) under key `images`
      if (Array.isArray(images)) {
        images.forEach((file) => {
          if (file) {
            formData.append('images', file);
          }
        });
      }

      const response = await api.post('/admin/Mandals', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${adminToken}`
        }
      });
      return response;
    } catch (error) {
      console.error('Error creating admin mandal:', error);
      throw error;
    }
  },

  getAdminMandalById: async (mandalId) => {
    try {
      // Get admin token specifically for this API call
      const adminToken = sessionStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('Admin token not found. Please login as admin.');
      }

      const response = await api.get(`/admin/Mandals/${mandalId}`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      return response;
    } catch (error) {
      console.error('Error fetching mandal by id:', error);
      throw error;
    }
  },

  updateAdminMandal: async (mandalId, { mandalName, description, address, area, events }) => {
    try {
      // Get admin token specifically for this API call
      const adminToken = sessionStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('Admin token not found. Please login as admin.');
      }

      const body = { mandalName, description, address, area };
      // events is OPTIONAL. If caller provides undefined, do not include it in payload.
      // If caller provides an empty array, that indicates delete all events.
      if (events !== undefined) {
        const normalizedEvents = Array.isArray(events)
          ? events.map((e) => ({
              eventName: e.eventName || e.name || e.description || '',
              eventDate: e.eventDate || e.date || '',
              eventDescription: e.eventDescription || e.description || ''
            }))
          : [];
        body.events = normalizedEvents;
      }
      const response = await api.put(`/admin/Mandals/${mandalId}`, body, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      return response;
    } catch (error) {
      console.error('Error updating admin mandal:', error);
      throw error;
    }
  },

  deleteAdminMandal: async (mandalId) => {
    try {
      // Get admin token specifically for this API call
      const adminToken = sessionStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('Admin token not found. Please login as admin.');
      }

      const response = await api.delete(`/admin/Mandals/${mandalId}`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      return response;
    } catch (error) {
      console.error('Error deleting mandal:', error);
      throw error;
    }
  },

  deleteMandalImage: async (mandalId, imageId) => {
    try {
      // Get admin token specifically for this API call
      const adminToken = sessionStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('Admin token not found. Please login as admin.');
      }

      const response = await api.delete(`/admin/Mandals/${mandalId}/images/${imageId}`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      return response;
    } catch (error) {
      console.error('Error deleting mandal image:', error);
      throw error;
    }
  },

  uploadMandalImages: async (mandalId, images = []) => {
    try {
      // Get admin token specifically for this API call
      const adminToken = sessionStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('Admin token not found. Please login as admin.');
      }

      const formData = new FormData();
      images.forEach((file) => {
        if (file) formData.append('images', file);
      });
      const response = await api.post(`/admin/Mandals/${mandalId}/images`, formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${adminToken}`
        }
      });
      return response;
    } catch (error) {
      console.error('Error uploading mandal images:', error);
      throw error;
    }
  },

  // Advertiser Advertisement APIs
  createAdvertiserAdvertisement: async ({ advertisementName, address, images = [] }) => {
    try {
      const formData = new FormData();
      formData.append('advertisementName', advertisementName);
      
      if (address && address.trim()) {
        formData.append('address', address);
      }

      // Append files (array) under key `images`
      if (Array.isArray(images)) {
        images.forEach((file) => {
          if (file) {
            formData.append('images', file);
          }
        });
      }

      // Get advertiser token specifically for this API call
      const advertiserToken = sessionStorage.getItem('advertiserToken');
      if (!advertiserToken) {
        throw new Error('Advertiser token not found. Please login as advertiser.');
      }

      const response = await api.post('/advertiser/Advertisements', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${advertiserToken}`
        }
      });
      return response;
    } catch (error) {
      console.error('Error creating advertiser advertisement:', error);
      throw error;
    }
  },

  getAdvertiserAdvertisements: async ({ page = 1, pageSize = 10 } = {}) => {
    try {
      // Get advertiser token specifically for this API call
      const advertiserToken = sessionStorage.getItem('advertiserToken');
      console.log('Advertiser token from sessionStorage:', advertiserToken);
      
      if (!advertiserToken) {
        console.error('No advertiser token found in sessionStorage');
        console.log('Available sessionStorage keys:', Object.keys(sessionStorage));
        throw new Error('Advertiser token not found. Please login as advertiser.');
      }

      console.log('Making request to /advertiser/Advertisements with token:', advertiserToken.substring(0, 20) + '...');

      const response = await api.get('/advertiser/Advertisements', {
        params: { 
          page,
          pageSize
        },
        headers: { 
          'Authorization': `Bearer ${advertiserToken}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('API response received:', response.data);

      // Map the response to use advertisementName as the display name
      if (response.data && response.data.advertisements) {
        const mappedAdvertisements = response.data.advertisements.map(ad => ({
          id: ad.advertisementId,
          name: ad.advertisementName, // Use advertisementName as display name
          address: ad.address,
          createdDate: ad.createdDate,
          advertiserId: ad.advertiserId,
          advertiserName: ad.advertiserName,
          images: (ad.images || []).map(img => ({
            imageId: img.imageId,
            imagePath: img.imagePath,
            uploadedDate: img.uploadedDate
          }))
        }));

        return {
          data: {
            advertisements: mappedAdvertisements,
            totalCount: response.data.totalCount,
            page: response.data.page,
            pageSize: response.data.pageSize,
            totalPages: response.data.totalPages
          }
        };
      }

      return response;
    } catch (error) {
      console.error('Error fetching advertiser advertisements:', error);
      console.error('Error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      throw error;
    }
  },

  getAdvertisementById: async (advertisementId) => {
    try {
      // Get advertiser token specifically for this API call
      const advertiserToken = sessionStorage.getItem('advertiserToken');
      if (!advertiserToken) {
        throw new Error('Advertiser token not found. Please login as advertiser.');
      }

      const response = await api.get(`/advertiser/Advertisements/${advertisementId}`, {
        headers: { 'Authorization': `Bearer ${advertiserToken}` }
      });
      return response;
    } catch (error) {
      console.error('Error fetching advertisement by id:', error);
      throw error;
    }
  },

  // Mandal APIs
  getAllMandal: async () => {
    try {
      // Expand dummy data to simulate a larger dataset for layout/pagination testing
      const base = dummyData.mandals;
      const expanded = Array.from({ length: 24 }, (_, i) => {
        const src = base[i % base.length];
        return {
          ...src,
          id: i + 1,
          name: `${src.name} ${i + 1}`,
        };
      });
      return { data: expanded };
      // const response = await api.get('/mandals');
      // return response;
    } catch (error) {
      console.error('Error fetching mandals:', error);
      throw error;
    }
  },

  getMandalById: async (id) => {
    try {
      const mandal = dummyData.mandals.find(m => m.id === parseInt(id));
      return { data: mandal };
      // const response = await api.get(`/mandals/${id}`);
      // return response;
    } catch (error) {
      console.error('Error fetching mandal:', error);
      throw error;
    }
  },

  createMandal: async (mandalData) => {
    try {
      // Simulate API call
      const newMandal = {
        id: Date.now(),
        ...mandalData,
        viewCount: 0,
        likeCount: 0,
        isLiked: false
      };
      dummyData.mandals.push(newMandal);
      return { data: newMandal };
      // const response = await api.post('/mandals', mandalData);
      // return response;
    } catch (error) {
      console.error('Error creating mandal:', error);
      throw error;
    }
  },

  updateMandal: async (id, mandalData) => {
    try {
      const index = dummyData.mandals.findIndex(m => m.id === parseInt(id));
      if (index !== -1) {
        dummyData.mandals[index] = { ...dummyData.mandals[index], ...mandalData };
        return { data: dummyData.mandals[index] };
      }
      // const response = await api.put(`/mandals/${id}`, mandalData);
      // return response;
    } catch (error) {
      console.error('Error updating mandal:', error);
      throw error;
    }
  },

  deleteMandal: async (id) => {
    try {
      const index = dummyData.mandals.findIndex(m => m.id === parseInt(id));
      if (index !== -1) {
        dummyData.mandals.splice(index, 1);
      }
      // const response = await api.delete(`/mandals/${id}`);
      // return response;
    } catch (error) {
      console.error('Error deleting mandal:', error);
      throw error;
    }
  },

  // Advertisement APIs
  getAllAdvertisements: async () => {
    try {
      // Expand ads to ensure continuous sliders have enough items
      const response = await api.get('/public/PublicMandals/getalladvertisements', {});
      const base = response.data;
      const expanded = Array.from({ length: 12 }, (_, i) => {
        const src = base[i % base.length];
        return {
          ...src,
          id: i + 1,
          name: `${src.name} ${i + 1}`
        };
      });
      return { data: expanded };
      // const response = await api.get('/advertisements');
      // return response;
    } catch (error) {
      console.error('Error fetching advertisements:', error);
      throw error;
    }
  },

  createAdvertisement: async (adData) => {
    try {
      const newAd = {
        id: Date.now(),
        ...adData
      };
      dummyData.advertisements.push(newAd);
      return { data: newAd };
      // const response = await api.post('/advertisements', adData);
      // return response;
    } catch (error) {
      console.error('Error creating advertisement:', error);
      throw error;
    }
  },

  updateAdvertisement: async (id, adData) => {
    try {
      // Get advertiser token specifically for this API call
      const advertiserToken = sessionStorage.getItem('advertiserToken');
      if (!advertiserToken) {
        throw new Error('Advertiser token not found. Please login as advertiser.');
      }
      console.log('adData', adData);
      const response = await api.put(`/advertiser/Advertisements/${id}`, adData, {
        headers: { 'Authorization': `Bearer ${advertiserToken}` }
      });
      return response;
    } catch (error) {
      console.error('Error updating advertisement:', error);
      throw error;
    }
  },

  deleteAdvertisement: async (id) => {
    try {
      // Get advertiser token specifically for this API call
      const advertiserToken = sessionStorage.getItem('advertiserToken');
      if (!advertiserToken) {
        throw new Error('Advertiser token not found. Please login as advertiser.');
      }

      const response = await api.delete(`/advertiser/Advertisements/${id}`, {
        headers: { 'Authorization': `Bearer ${advertiserToken}` }
      });
      return response;
    } catch (error) {
      console.error('Error deleting advertisement:', error);
      throw error;
    }
  },

  addAdvertisementImage: async (advertisementId, formData) => {
    try {
      // Get advertiser token specifically for this API call
      const advertiserToken = sessionStorage.getItem('advertiserToken');
      if (!advertiserToken) {
        throw new Error('Advertiser token not found. Please login as advertiser.');
      }

      console.log('addAdvertisementImage called with:');
      console.log('advertisementId:', advertisementId);
      console.log('formData:', formData);
      console.log('FormData entries:', Array.from(formData.entries()));

      const response = await api.post(`/advertiser/Advertisements/${advertisementId}/images`, formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${advertiserToken}` 
        }
      });
      return response;
    } catch (error) {
      console.error('Error adding advertisement image:', error);
      throw error;
    }
  },

  deleteAdvertisementImage: async (advertisementId, imageId) => {
    try {
      // Get advertiser token specifically for this API call
      const advertiserToken = sessionStorage.getItem('advertiserToken');
      if (!advertiserToken) {
        throw new Error('Advertiser token not found. Please login as advertiser.');
      }

      const response = await api.delete(`/advertiser/Advertisements/${advertisementId}/images/${imageId}`, {
        headers: { 'Authorization': `Bearer ${advertiserToken}` }
      });
      return response;
    } catch (error) {
      console.error('Error deleting advertisement image:', error);
      throw error;
    }
  },

  // Authentication APIs
  adminLogin: async (credentials) => {
    try {
      const response = await api.post('/Auth/admin/login', {
        email: credentials.email,
        password: credentials.password
      });
      
      // Store token and user data in session storage
      if (response.data.token) {
        sessionStorage.setItem('adminToken', response.data.token);
        sessionStorage.setItem('adminUser', JSON.stringify({
          role: response.data.role,
          name: response.data.name,
          email: response.data.email,
          expiresAt: response.data.expiresAt
        }));
      }
      
      return response;
    } catch (error) {
      console.error('Error in admin login:', error);
      throw error;
    }
  },

  advertiserLogin: async (credentials) => {
    try {
      console.log('Attempting advertiser login with:', { email: credentials.email });
      console.log('API Base URL:', API_BASE_URL);
      console.log('Full endpoint URL:', `${API_BASE_URL}/Auth/advertiser/login`);
      
      const requestData = {
        email: credentials.email,
        password: credentials.password
      };
      
      console.log('Request data being sent:', requestData);
      
      const response = await api.post('/Auth/advertiser/login', requestData);
      
      console.log('Advertiser login response:', response.data);
      
      // Store token and user data in session storage
      if (response.data.token) {
        sessionStorage.setItem('advertiserToken', response.data.token);
        sessionStorage.setItem('advertiserUser', JSON.stringify({
          role: response.data.role,
          name: response.data.name,
          email: response.data.email,
          expiresAt: response.data.expiresAt
        }));
        console.log('Advertiser token stored successfully');
      }
      
      return response;
    } catch (error) {
      console.error('Error in advertiser login:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      console.error('Full error object:', error);
      throw error;
    }
  },

  // Like and View APIs
  likeMandal: async (id) => {
    try {
      const mandal = dummyData.mandals.find(m => m.id === parseInt(id));
      if (mandal) {
        if (!mandal.isLiked) {
          mandal.likeCount += 1;
          mandal.isLiked = true;
        }
      }
      // const response = await api.post(`/mandals/${id}/like`);
      // return response;
    } catch (error) {
      console.error('Error liking mandal:', error);
      throw error;
    }
  },

  viewMandal: async (id) => {
    try {
      const mandal = dummyData.mandals.find(m => m.id === parseInt(id));
      if (mandal) {
        mandal.viewCount += 1;
      }
      // const response = await api.post(`/mandals/${id}/view`);
      // return response;
    } catch (error) {
      console.error('Error viewing mandal:', error);
      throw error;
    }
  },

  // Session management utilities
  getAdminToken: () => {
    return sessionStorage.getItem('adminToken');
  },

  getAdminUser: () => {
    const userStr = sessionStorage.getItem('adminUser');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAdminAuthenticated: () => {
    const token = sessionStorage.getItem('adminToken');
    const user = sessionStorage.getItem('adminUser');
    
    if (!token || !user) return false;
    
    try {
      const userData = JSON.parse(user);
      const expiresAt = new Date(userData.expiresAt);
      return expiresAt > new Date();
    } catch (error) {
      return false;
    }
  },

  logoutAdmin: () => {
    // Clear all session storage values
    sessionStorage.removeItem('adminToken');
    sessionStorage.removeItem('adminUser');
    sessionStorage.removeItem('advertiserToken');
    sessionStorage.removeItem('advertiserUser');
    // Also clear localStorage if used
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
  },

  // Advertiser session management utilities
  getAdvertiserToken: () => {
    return sessionStorage.getItem('advertiserToken');
  },

  getAdvertiserUser: () => {
    const userStr = sessionStorage.getItem('advertiserUser');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAdvertiserAuthenticated: () => {
    const token = sessionStorage.getItem('advertiserToken');
    const user = sessionStorage.getItem('advertiserUser');
    
    if (!token || !user) return false;
    
    try {
      const userData = JSON.parse(user);
      const expiresAt = new Date(userData.expiresAt);
      return expiresAt > new Date();
    } catch (error) {
      return false;
    }
  },

  logoutAdvertiser: () => {
    // Clear all session storage values
    sessionStorage.removeItem('adminToken');
    sessionStorage.removeItem('adminUser');
    sessionStorage.removeItem('advertiserToken');
    sessionStorage.removeItem('advertiserUser');
    // Also clear localStorage if used
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
  },

  // General logout function to clear all authentication data
  logoutAll: () => {
    // Clear all session storage values
    sessionStorage.removeItem('adminToken');
    sessionStorage.removeItem('adminUser');
    sessionStorage.removeItem('advertiserToken');
    sessionStorage.removeItem('advertiserUser');
    // Also clear localStorage if used
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
  },

  // Debug function to check authentication status
  debugAuthStatus: () => {
    const adminToken = sessionStorage.getItem('adminToken');
    const adminUser = sessionStorage.getItem('adminUser');
    const advertiserToken = sessionStorage.getItem('advertiserToken');
    const advertiserUser = sessionStorage.getItem('advertiserUser');
    
    console.log('=== Authentication Debug Info ===');
    console.log('Admin Token:', adminToken ? `${adminToken.substring(0, 20)}...` : 'Not found');
    console.log('Admin User:', adminUser ? JSON.parse(adminUser) : 'Not found');
    console.log('Advertiser Token:', advertiserToken ? `${advertiserToken.substring(0, 20)}...` : 'Not found');
    console.log('Advertiser User:', advertiserUser ? JSON.parse(advertiserUser) : 'Not found');
    console.log('All sessionStorage keys:', Object.keys(sessionStorage));
    console.log('================================');
    
    return {
      adminToken: !!adminToken,
      adminUser: !!adminUser,
      advertiserToken: !!advertiserToken,
      advertiserUser: !!advertiserUser
    };
  }
};

export default api; 