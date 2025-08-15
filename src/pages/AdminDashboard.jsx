import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlus, FaEdit, FaTrash, FaSignOutAlt, FaSearch, FaEye, FaHeart } from 'react-icons/fa';
import { apiService } from '../services/api';

const AdminDashboard = () => {
  const [mandals, setMandals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingMandal, setEditingMandal] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [areaFilter, setAreaFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [toast, setToast] = useState({ type: '', message: '', visible: false });
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [updateEvents, setUpdateEvents] = useState(true);

  const [formData, setFormData] = useState({
    mandalName: '',
    area: '',
    address: '',
    description: '',
    events: [],
    existingImages: [],
    imagePreviews: [],
    imageFiles: []
  });

  useEffect(() => {
    fetchMandals();
  }, [searchTerm, areaFilter, currentPage, pageSize]);

  // Auto-hide success popup after 2 seconds and navigate to dashboard
  useEffect(() => {
    if (showSuccessPopup) {
      const timer = setTimeout(() => {
        setShowSuccessPopup(false);
        // Navigate to admin dashboard after popup closes
        window.location.href = '/admin/dashboard ';
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showSuccessPopup]);

  const fetchMandals = async () => {
    try {
      setLoading(true);
      const response = await apiService.getAdminMandals({
        search: searchTerm,
        area: areaFilter,
        page: currentPage,
        pageSize: pageSize
      });

      const payload = response.data;
      setMandals(payload.mandals || []);
      setTotalPages(payload.totalPages || 1);
    } catch (error) {
      console.error('Error fetching mandals:', error);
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

  const handleEventChange = (index, field, value) => {
    const newEvents = [...formData.events];
    newEvents[index] = { ...newEvents[index], [field]: value };
    setFormData({ ...formData, events: newEvents });
  };

  const addEvent = () => {
    setFormData({
      ...formData,
      events: [...formData.events, { id: Date.now(), date: '', description: '' }]
    });
  };

  const removeEvent = (index) => {
    const newEvents = formData.events.filter((_, i) => i !== index);
    setFormData({ ...formData, events: newEvents });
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
    debugger;
    e.preventDefault();
    try {
      if (editingMandal) {
        // 1) Update basic details via PUT
        const payload = {
          mandalName: formData.mandalName,
          description: formData.description,
          address: formData.address,
          area: formData.area
        };
        // Events are optional; include only if admin chooses to update them
        if (updateEvents) {
          payload.events = (formData.events || []).map((e) => ({
            eventName: e.eventName || e.name || e.description || '',
            eventDate: e.eventDate || e.date || '',
            eventDescription: e.eventDescription || e.description || ''
          }));
        }
        await apiService.updateAdminMandal(editingMandal.mandalId, payload);

        // 2) Delete images marked for deletion
        const toDelete = (formData.existingImages || []).filter(i => i.markedForDeletion && i.imageId);
        for (const img of toDelete) {
          await apiService.deleteMandalImage(editingMandal.mandalId, img.imageId);
        }

        // 3) Upload newly added images, if any
        if (formData.imageFiles && formData.imageFiles.length > 0) {
          await apiService.uploadMandalImages(editingMandal.mandalId, formData.imageFiles);
        }
      } else {
        await apiService.createAdminMandal({
          mandalName: formData.mandalName,
          description: formData.description,
          address: formData.address,
          area: formData.area,
          createdBy: 1,
          events: formData.events,
          images: formData.imageFiles
        });
      }
      await fetchMandals();
      resetForm();
      setShowForm(false);
      setShowSuccessPopup(true); // Show success popup on successful save
    } catch (error) {
      console.error('Error saving mandal:', error);
    }
  };

  const handleEdit = (mandal) => {
    setEditingMandal(mandal);
    setFormData({
      mandalName: mandal.mandalName,
      area: mandal.area,
      address: mandal.address,
      description: mandal.description,
      // Map API events { eventId, eventName, eventDate, eventDescription }
      // to UI form shape { id, date, description }
      events: (Array.isArray(mandal.events) ? mandal.events : []).map(ev => ({
        id: ev.eventId ?? ev.id ?? Date.now(),
        date: typeof ev.eventDate === 'string' && ev.eventDate.includes('T')
          ? ev.eventDate.split('T')[0]
          : (ev.eventDate || ev.date || ''),
        description: ev.eventDescription || ev.description || ev.eventName || ''
      })),
      existingImages: (mandal.images || []).map(img => ({
        imageId: img.imageId,
        imagePath: img.imagePath,
        markedForDeletion: false
      })),
      imagePreviews: [],
      imageFiles: []
    });
    setShowForm(true);
    setUpdateEvents(false); // default to not touching events unless chosen
  };

  const handleDelete = async (id) => {
    try {
      await apiService.deleteAdminMandal(id);
      setToast({ type: 'success', message: 'Mandal deleted successfully.', visible: true });
      await fetchMandals();
    } catch (error) {
      console.error('Error deleting mandal:', error);
      setToast({ type: 'error', message: 'Failed to delete mandal. Please try again.', visible: true });
    } finally {
      setConfirmDeleteId(null);
      setTimeout(() => setToast({ type: '', message: '', visible: false }), 2000);
    }
  };

  const resetForm = () => {
    setFormData({
      mandalName: '',
      area: '',
      address: '',
      description: '',
      events: [{ id: 1, date: '', description: '' }],
      existingImages: [],
      imagePreviews: [],
      imageFiles: []
    });
    setEditingMandal(null);
  };

  const currentMandals = mandals;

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
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                <p className="text-sm opacity-90">Manage Ganesh Mandals</p>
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
              Add New Mandal
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search mandals..."
                value={searchTerm}
                onChange={(e) => { setCurrentPage(1); setSearchTerm(e.target.value); }}
                className="festival-input pl-10 w-64"
              />
            </div>
            <input
              type="text"
              placeholder="Filter by area"
              value={areaFilter}
              onChange={(e) => { setCurrentPage(1); setAreaFilter(e.target.value); }}
              className="festival-input w-48"
            />
            <select
              value={pageSize}
              onChange={(e) => { setCurrentPage(1); setPageSize(parseInt(e.target.value, 10)); }}
              className="festival-input w-28"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
          </div>
        </div>

        {/* Mandal Form */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-xl p-6 mb-8"
          >
            <h2 className="text-2xl font-bold text-festival-dark mb-6">
              {editingMandal ? 'Edit Mandal' : 'Add New Mandal'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Mandal Name *
                  </label>
                  <input
                    type="text"
                    name="mandalName"
                    value={formData.mandalName}
                    onChange={handleInputChange}
                    className="festival-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Area *
                  </label>
                  <input
                    type="text"
                    name="area"
                    value={formData.area}
                    onChange={handleInputChange}
                    className="festival-input"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Address *
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="festival-input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="festival-input h-32 resize-none"
                  required
                />
              </div>

              {/* Events Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <label className="block text-sm font-semibold text-gray-700">
                    Events
                  </label>
                  <button
                    type="button"
                    onClick={addEvent}
                    className="text-festival-orange hover:text-festival-maroon font-semibold"
                  >
                    + Add Event
                  </button>
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      checked={updateEvents}
                      onChange={(e) => setUpdateEvents(e.target.checked)}
                    />
                    Update events with this save
                  </label>
                  {updateEvents && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, events: [] })}
                      className="text-red-600 hover:text-red-700 font-semibold"
                    >
                      Clear All Events
                    </button>
                  )}
                </div>
                <div className="space-y-4">
                  {formData.events.map((event, index) => (
                    <div key={event.id} className="flex gap-4 items-start">
                      <div className="flex-1">
                        <input
                          type="date"
                          value={event.date}
                          onChange={(e) => handleEventChange(index, 'date', e.target.value)}
                          className="festival-input"
                          required={false}
                        />
                      </div>
                      <div className="flex-1">
                        <input
                          type="text"
                          placeholder="Event description"
                          value={event.description}
                          onChange={(e) => handleEventChange(index, 'description', e.target.value)}
                          className="festival-input"
                          required={false}
                        />
                      </div>
                      {formData.events.length > 0 && (
                        <button
                          type="button"
                          onClick={() => removeEvent(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <FaTrash />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Images Section */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Existing Images
                </label>
                {formData.existingImages && formData.existingImages.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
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
                ) : (
                  <p className="text-gray-500 mb-4">No existing images.</p>
                )}

                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Add New Images
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="festival-input"
                />
                {formData.imagePreviews.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    {formData.imagePreviews.map((image, index) => (
                      <div key={index} className="relative">
                        <img
                          src={image}
                          alt={`Preview ${index + 1}`}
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
                )}
              </div>

              <div className="flex gap-4">
                <button type="submit" className="festival-button">
                  {editingMandal ? 'Update Mandal' : 'Create Mandal'}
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

        {/* Mandals Table */}
        <div className="bg-white rounded-lg shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="festival-gradient text-white">
                <tr>
                  <th className="px-6 py-3 text-left">Name</th>
                  <th className="px-6 py-3 text-left">Area</th>
                  <th className="px-6 py-3 text-left">Events</th>
                  <th className="px-6 py-3 text-left">Views</th>
                  <th className="px-6 py-3 text-left">Likes</th>
                  <th className="px-6 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentMandals.map((mandal) => (
                  <tr key={mandal.mandalId} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-semibold text-festival-dark">{mandal.mandalName}</div>
                        <div className="text-sm text-gray-600">{mandal.address}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-festival-orange text-white px-2 py-1 rounded-full text-sm">
                        {mandal.area}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-600">{(mandal.events || []).length} events</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FaEye className="text-gray-400" />
                        <span>{mandal.viewCount}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FaHeart className="text-red-400" />
                        <span>{mandal.likeCount}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={async () => {
                            try {
                              const res = await apiService.getAdminMandalById(mandal.mandalId);
                              const data = res.data;
                              handleEdit(data);
                            } catch (e) {
                              console.error('Failed to load mandal', e);
                            }
                          }}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(mandal.mandalId)}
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

        {/* Confirmation Modal */}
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
                    <p className="text-gray-600 text-sm mb-4">This will permanently delete the Mandal and all related data. This action cannot be undone.</p>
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

        {/* Toast */}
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

        {/* Success Popup */}
        <AnimatePresence>
          {showSuccessPopup && (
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
                  <div className="shrink-0 w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-2xl">✓</div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-festival-dark mb-1">Success!</h3>
                    <p className="text-gray-600 text-sm mb-4">Mandal has been updated successfully.</p>
                    <div className="flex justify-end">
                      <button
                        onClick={() => setShowSuccessPopup(false)}
                        className="px-4 py-2 rounded-lg bg-festival-orange hover:bg-festival-maroon text-white font-semibold"
                      >
                        OK
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminDashboard; 