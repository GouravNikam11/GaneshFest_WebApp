import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaPlus, FaEdit, FaTrash, FaSignOutAlt, FaSearch } from 'react-icons/fa';
import { apiService } from '../services/api';
import { AnimatePresence } from 'framer-motion';

const AdvertiserDashboard = () => {
  const [advertisements, setAdvertisements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAd, setEditingAd] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const adsPerPage = 10;

  const [formData, setFormData] = useState({
    advertisementName: '',
    address: '',
    imageFiles: [],
    imagePreviews: []
  });

  useEffect(() => {
    fetchAdvertisements();
  }, []);

  const fetchAdvertisements = async () => {
    try {
      const response = await apiService.getAdvertiserAdvertisements();
      // Fix: Extract advertisements array from the correct response structure
      if (response.data && response.data.advertisements) {
        setAdvertisements(response.data.advertisements);
      } else {
        console.error('Unexpected response structure:', response);
        setAdvertisements([]);
      }
    } catch (error) {
      console.error('Error fetching advertisements:', error);
      setAdvertisements([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    window.location.href = '/';
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files || []);
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setFormData({
      ...formData,
      imagePreviews: [...formData.imagePreviews, ...newPreviews],
      imageFiles: [...formData.imageFiles, ...files]
    });
  };

  const removeImage = (index) => {
    const newPreviews = formData.imagePreviews.filter((_, i) => i !== index);
    const newFiles = formData.imageFiles.filter((_, i) => i !== index);
    setFormData({ ...formData, imagePreviews: newPreviews, imageFiles: newFiles });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAd) {
        // Update existing advertisement
        await apiService.updateAdvertisement(editingAd.advertisementId || editingAd.id, {
          advertisementName: formData.advertisementName,
          address: formData.address
          // Note: Image updates would need separate API calls for now
        });
        setToast({ visible: true, message: 'Advertisement updated successfully!', type: 'success' });
      } else {
        // Create new advertisement
        await apiService.createAdvertiserAdvertisement({
          advertisementName: formData.advertisementName,
          address: formData.address,
          images: formData.imageFiles
        });
        setToast({ visible: true, message: 'Advertisement created successfully!', type: 'success' });
      }
      fetchAdvertisements();
      resetForm();
      setShowForm(false);
      
      // Auto-hide toast after 3 seconds
      setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
    } catch (error) {
      console.error('Error saving advertisement:', error);
      setToast({ visible: true, message: `Error: ${error.message}`, type: 'error' });
      setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 5000);
    }
  };

  const handleEdit = async (ad) => {
    try {
      setEditLoading(true);
      // Fetch the full advertisement data by ID
      const response = await apiService.getAdvertisementById(ad.id);
      const advertisementData = response.data;
      
      setEditingAd(advertisementData);
      setFormData({
        advertisementName: advertisementData.advertisementName || advertisementData.name || '',
        address: advertisementData.address || '',
        imageFiles: [],
        imagePreviews: (advertisementData.images || []).map(img => 
          typeof img === 'string' ? img : img.imagePath
        )
      });
      setShowForm(true);
    } catch (error) {
      console.error('Error fetching advertisement for edit:', error);
      // Fallback to using the existing ad data if API call fails
      setEditingAd(ad);
      setFormData({
        advertisementName: ad.advertisementName || ad.name || '',
        address: ad.address || '',
        imageFiles: [],
        imagePreviews: (ad.images || []).map(img => 
          typeof img === 'string' ? img : img.imagePath
        )
      });
      setShowForm(true);
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiService.deleteAdvertisement(id);
      fetchAdvertisements();
      setConfirmDeleteId(null); // Clear the confirmation popup
    } catch (error) {
      console.error('Error deleting advertisement:', error);
      setConfirmDeleteId(null); // Clear the confirmation popup even on error
    }
  };

  const resetForm = () => {
    setFormData({
      advertisementName: '',
      address: '',
      imageFiles: [],
      imagePreviews: []
    });
    setEditingAd(null);
  };

  // Ensure advertisements is always an array to prevent filter errors
  const safeAdvertisements = Array.isArray(advertisements) ? advertisements : [];
  
  // Add safety checks for advertisement properties
  const safeAdvertisementsWithDefaults = safeAdvertisements.map(ad => ({
    id: ad.id || ad.advertisementId || 'unknown',
    advertisementName: ad.advertisementName || ad.name || 'Unnamed Advertisement',
    address: ad.address || 'No address provided',
    images: Array.isArray(ad.images) ? ad.images : [],
    ...ad // Keep all other properties
  }));
  
  const filteredAds = safeAdvertisementsWithDefaults.filter(ad =>
    (ad.advertisementName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (ad.address || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastAd = currentPage * adsPerPage;
  const indexOfFirstAd = indexOfLastAd - adsPerPage;
  const currentAds = filteredAds.slice(indexOfFirstAd, indexOfLastAd);
  const totalPages = Math.ceil(filteredAds.length / adsPerPage);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-festival-orange"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-festival-light to-orange-100">
      {/* Header */}
      <header className="festival-gradient text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-3xl">🐘</div>
              <div>
                <h1 className="text-2xl font-bold">Advertiser Dashboard</h1>
                <p className="text-sm opacity-90">Manage Advertisements</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-white text-festival-orange px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-300"
            >
              <FaSignOutAlt />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Controls */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="festival-button flex items-center gap-2"
            >
              <FaPlus />
              Add New Advertisement
            </button>
          </div>
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search advertisements..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="festival-input pl-10 w-64"
            />
          </div>
        </div>

        {/* Advertisement Form */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-xl p-6 mb-8"
          >
            <h2 className="text-2xl font-bold text-festival-dark mb-6">
              {editingAd ? (
                <div className="flex items-center gap-3">
                  Edit Advertisement
                  {editLoading && (
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-festival-orange"></div>
                  )}
                </div>
              ) : (
                'Add New Advertisement'
              )}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Advertisement Name *
                  </label>
                  <input
                    type="text"
                    name="advertisementName"
                    value={formData.advertisementName}
                    onChange={handleInputChange}
                    className="festival-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="festival-input"
                  />
                </div>
              </div>

              {/* Images Section */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Images {editingAd ? '(Current + New)' : '*'}
                </label>
                
                {/* Show existing images when editing */}
                {editingAd && formData.imagePreviews.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">Current Images:</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {formData.imagePreviews.map((image, index) => (
                        <div key={index} className="relative">
                          <img
                            src={image}
                            alt={`Current ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                          <div className="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                            Current
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="festival-input"
                  required={!editingAd && formData.imageFiles.length === 0}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {editingAd ? 'Select new images to add to existing ones' : 'Select one or more images'}
                </p>
                
                {/* Show new image previews */}
                {formData.imageFiles.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 mb-2">New Images to Upload:</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {formData.imageFiles.map((file, index) => (
                        <div key={index} className="relative">
                          <img
                            src={URL.createObjectURL(file)}
                            alt={`New ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <button type="submit" className="festival-button">
                  {editingAd ? 'Update Advertisement' : 'Create Advertisement'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Advertisements Table */}
        <div className="bg-white rounded-lg shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="festival-gradient text-white">
                <tr>
                  <th className="px-6 py-3 text-left">Name</th>
                  <th className="px-6 py-3 text-left">Address</th>
                  <th className="px-6 py-3 text-left">Images</th>
                  <th className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentAds.map((ad) => (
                  <tr key={ad.id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-festival-dark">{ad.advertisementName || ad.name}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-600">{ad.address || 'N/A'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {(ad.images || []).slice(0, 3).map((image, index) => (
                          <img
                            key={index}
                            src={typeof image === 'string' ? image : image.imagePath}
                            alt={`Ad ${index + 1}`}
                            className="w-12 h-12 object-cover rounded-lg"
                          />
                        ))}
                        {(ad.images || []).length > 3 && (
                          <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center text-xs text-gray-500">
                            +{(ad.images || []).length - 3}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEdit(ad)}
                          disabled={editLoading}
                          className={`text-blue-600 hover:text-blue-800 ${editLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          {editLoading ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                          ) : (
                            <FaEdit />
                          )}
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(ad.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center space-x-2 p-4">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
                    currentPage === page
                      ? 'bg-festival-orange text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {confirmDeleteId !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
            >
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 30, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6"
              >
                <div className="flex items-start gap-4">
                  <div className="shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-2xl">!</div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-festival-dark mb-1">Are you sure?</h3>
                    <p className="text-gray-600 text-sm mb-4">This will permanently delete the Advertisement and all related data. This action cannot be undone.</p>
                    <div className="flex justify-end gap-3">
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleDelete(confirmDeleteId)}
                        className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toast Notifications */}
        <AnimatePresence>
          {toast.visible && (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-3 rounded-lg shadow-lg z-50 text-white ${
                toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
              }`}
            >
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdvertiserDashboard; 