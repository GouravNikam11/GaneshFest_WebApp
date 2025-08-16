import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaPlus, FaEdit, FaTrash, FaSignOutAlt, FaSearch, FaSave, FaExclamationTriangle } from 'react-icons/fa';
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
  const [showUpdateConfirmation, setShowUpdateConfirmation] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const adsPerPage = 10;

  const [formData, setFormData] = useState({
    advertisementName: '',
    address: '',
    imageFiles: [],
    imagePreviews: [],
    existingImages: []
  });

  useEffect(() => {
    fetchAdvertisements();
  }, []);

  // Reset to first page when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Helper function to highlight search terms
  const highlightSearchTerm = (text, searchTerm) => {
    if (!searchTerm || !text) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<mark class="bg-yellow-200 px-1 rounded">$1</mark>');
  };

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

  const handleUpdateConfirmation = () => {
    console.log('Update confirmation triggered');
    console.log('Current formData:', formData);
    console.log('Image files count:', formData.imageFiles.length);
    console.log('Image files:', formData.imageFiles);
    setShowUpdateConfirmation(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (editingAd) {
      // Show confirmation popup for updates
      handleUpdateConfirmation();
      return;
    }

    // Create new advertisement
    try {
      await apiService.createAdvertiserAdvertisement({
        advertisementName: formData.advertisementName,
        address: formData.address,
        images: formData.imageFiles
      });
      setToast({ visible: true, message: 'Advertisement created successfully!', type: 'success' });
      fetchAdvertisements();
      resetForm();
      setShowForm(false);
      
      // Auto-hide toast after 3 seconds
      setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
    } catch (error) {
      console.error('Error creating advertisement:', error);
      setToast({ visible: true, message: `Error: ${error.message}`, type: 'error' });
      setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 5000);
    }
  };

  const executeUpdate = async () => {
    if (!editingAd) return;

    setUpdateLoading(true);
    setShowUpdateConfirmation(false);

    try {
      const advertisementId = editingAd.advertisementId || editingAd.id;
      
      // 1. Update advertisement details (PUT API)
      const updatePayload = {
        advertisementName: formData.advertisementName,
        address: formData.address
      };

      const updatePromise = apiService.updateAdvertisement(advertisementId, updatePayload);

      // 2. Add new images (POST API) - in parallel
      console.log('formData.imageFiles:', formData.imageFiles);
      console.log('formData.imageFiles.length:', formData.imageFiles.length);
      
      let addImagesPromises = [];
      if (formData.imageFiles && formData.imageFiles.length > 0) {
        addImagesPromises = formData.imageFiles.map(async (file) => {
          console.log('Processing image file:', file);
          const imageFormData = new FormData();
          imageFormData.append('images', file);
          console.log('Image FormData entries:', Array.from(imageFormData.entries()));
          return apiService.addAdvertisementImage(advertisementId, imageFormData);
        });
      }

      // 3. Delete marked images (DELETE API) - in parallel
      let deleteImagesPromises = [];
      if (formData.existingImages && formData.existingImages.filter(img => img.markedForDeletion).length > 0) {
        deleteImagesPromises = formData.existingImages
          .filter(img => img.markedForDeletion)
          .map(async (img) => {
            return apiService.deleteAdvertisementImage(advertisementId, img.imageId);
          });
      }

      // Execute all operations in parallel
      const allPromises = [updatePromise];
      if (addImagesPromises.length > 0) {
        allPromises.push(...addImagesPromises);
      }
      if (deleteImagesPromises.length > 0) {
        allPromises.push(...deleteImagesPromises);
      }

      const results = await Promise.all(allPromises);
      const updateResult = results[0];
      const imageResults = results.slice(1);

      // Check if any operations failed
      const allResults = [updateResult, ...imageResults];
      const hasErrors = allResults.some(result => !result || result.error);

      if (hasErrors) {
        throw new Error('Some operations failed. Please check the details.');
      }

      // Refresh data and reset form
      await fetchAdvertisements();
      resetForm();
      setShowForm(false);
      setEditingAd(null);

      setToast({ 
        visible: true, 
        message: 'Advertisement updated successfully with all changes!', 
        type: 'success' 
      });

      setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);

    } catch (error) {
      console.error('Error updating advertisement:', error);
      setToast({ 
        visible: true, 
        message: `Update failed: ${error.message}`, 
        type: 'error' 
      });
      setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 5000);
    } finally {
      setUpdateLoading(false);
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
        imagePreviews: [], // Start with empty array for new uploads
        existingImages: (advertisementData.images || []).map(img => ({
          imageId: img.imageId,
          imagePath: typeof img === 'string' ? img : img.imagePath,
          markedForDeletion: false
        }))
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
        imagePreviews: [], // Start with empty array for new uploads
        existingImages: (ad.images || []).map(img => ({
          imageId: img.imageId,
          imagePath: typeof img === 'string' ? img : img.imagePath,
          markedForDeletion: false
        }))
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
      imagePreviews: [],
      existingImages: []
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
  
  // Debug search functionality
  console.log('Search term:', searchTerm);
  console.log('Total advertisements:', safeAdvertisementsWithDefaults.length);
  console.log('Sample advertisement data:', safeAdvertisementsWithDefaults[0]);
  
  const filteredAds = safeAdvertisementsWithDefaults.filter(ad => {
    const nameMatch = (ad.advertisementName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const addressMatch = (ad.address || '').toLowerCase().includes(searchTerm.toLowerCase());
    const isMatch = nameMatch || addressMatch;
    
    if (searchTerm && isMatch) {
      console.log('Match found:', { 
        name: ad.advertisementName, 
        address: ad.address, 
        searchTerm,
        nameMatch,
        addressMatch
      });
    }
    
    return isMatch;
  });
  
  console.log('Filtered advertisements count:', filteredAds.length);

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
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                title="Clear search"
              >
                ×
              </button>
            )}
            {searchTerm && (
              <div className="absolute -bottom-6 left-0 text-sm text-gray-600">
                {filteredAds.length} result{filteredAds.length !== 1 ? 's' : ''} found
                {searchTerm && (
                  <span className="ml-2 text-gray-500">
                    for "{searchTerm}"
                  </span>
                )}
              </div>
            )}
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
                {editingAd && formData.existingImages && formData.existingImages.length > 0 ? (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-semibold text-gray-700">
                        Existing Images
                      </label>
                      {formData.existingImages.filter(img => img.markedForDeletion).length > 0 && (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">
                          {formData.existingImages.filter(img => img.markedForDeletion).length} marked for deletion
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {formData.existingImages.map((img, index) => (
                        <div key={img.imageId || index} className={`relative ${img.markedForDeletion ? 'opacity-50' : ''}`}>
                          <img
                            src={img.imagePath}
                            alt={`Existing ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...formData.existingImages];
                              updated[index] = {
                                ...updated[index],
                                markedForDeletion: !updated[index].markedForDeletion
                              };
                              setFormData({ ...formData, existingImages: updated });
                            }}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm"
                            title={img.markedForDeletion ? 'Undo delete' : 'Mark for delete'}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : editingAd ? (
                  <div className="mb-4">
                    <p className="text-gray-500 mb-4">No existing images.</p>
                  </div>
                ) : null}
                
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  {editingAd ? 'Add New Images' : 'Images *'}
                </label>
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
                {formData.imagePreviews.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 mb-2">New Images to Upload:</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {formData.imagePreviews.map((image, index) => (
                      <div key={index} className="relative">
                        <img
                          src={image}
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
                <button type="submit" className="festival-button flex items-center gap-2">
                  {editingAd ? (
                    <>
                      <FaSave />
                      Update Advertisement
                    </>
                  ) : (
                    <>
                      <FaPlus />
                      Create Advertisement
                    </>
                  )}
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
          {/* Search Summary */}
          {searchTerm && (
            <div className="px-6 py-4 bg-gray-50 border-b">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  <span className="font-medium">{filteredAds.length}</span> advertisement{filteredAds.length !== 1 ? 's' : ''} found for "{searchTerm}"
                </div>
                <button
                  onClick={() => setSearchTerm('')}
                  className="text-festival-orange hover:text-festival-dark text-sm underline"
                >
                  Clear search
                </button>
              </div>
            </div>
          )}
          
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
                {currentAds.length > 0 ? (
                  currentAds.map((ad) => (
                    <tr key={ad.id} className="border-b hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-festival-dark" dangerouslySetInnerHTML={{ __html: highlightSearchTerm(ad.advertisementName || ad.name, searchTerm) }}></div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-600" dangerouslySetInnerHTML={{ __html: highlightSearchTerm(ad.address || 'N/A', searchTerm) }}></span>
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
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                      {searchTerm ? (
                        <div>
                          <p className="text-lg font-medium mb-2">No advertisements found</p>
                          <p className="text-sm">Try adjusting your search terms or clear the search to see all advertisements.</p>
                          <button
                            onClick={() => setSearchTerm('')}
                            className="mt-3 text-festival-orange hover:text-festival-dark underline"
                          >
                            Clear search
                          </button>
                        </div>
                      ) : (
                        <div>
                          <p className="text-lg font-medium mb-2">No advertisements available</p>
                          <p className="text-sm">Create your first advertisement to get started.</p>
                        </div>
                      )}
                    </td>
                  </tr>
                )}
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

        {/* Update Confirmation Modal */}
        <AnimatePresence>
          {showUpdateConfirmation && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
            >
              <motion.div
                initial={{ y: 30, opacity: 0, scale: 0.95 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 30, opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6"
              >
                <div className="flex items-start gap-4">
                  <div className="shrink-0 w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-2xl">
                    <FaExclamationTriangle />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-festival-dark mb-2">Confirm Changes</h3>
                    <div className="space-y-2 mb-6 text-sm text-gray-600">
                      <p>• Update advertisement details</p>
                      {formData.imageFiles.length > 0 && (
                        <p>• Add {formData.imageFiles.length} new image(s)</p>
                      )}
                      {formData.existingImages.filter(img => img.markedForDeletion).length > 0 && (
                        <p>• Delete {formData.existingImages.filter(img => img.markedForDeletion).length} image(s)</p>
                      )}
                    </div>
                    <div className="flex justify-end gap-3">
                      <button
                        onClick={() => setShowUpdateConfirmation(false)}
                        disabled={updateLoading}
                        className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 font-semibold disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={executeUpdate}
                        disabled={updateLoading}
                        className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-2 disabled:opacity-50"
                      >
                        {updateLoading ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            Updating...
                          </>
                        ) : (
                          <>
                            <FaSave />
                            Confirm Update
                          </>
                        )}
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
                toast.type === 'success' ? 'bg-green-600' : 
                toast.type === 'error' ? 'bg-red-600' : 
                toast.type === 'info' ? 'bg-blue-600' : 'bg-gray-600'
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