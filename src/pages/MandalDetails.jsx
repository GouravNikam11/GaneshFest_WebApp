import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaMapMarkerAlt, FaCalendarAlt } from 'react-icons/fa';
import MandalSlider from '../components/MandalSlider';
import LikeButton from '../components/LikeButton';
import ViewCounter from '../components/ViewCounter';
import AdvertisementSlider from '../components/AdvertisementSlider';
import { apiService } from '../services/api';

const MandalDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mandal, setMandal] = useState(null);
  const [advertisements, setAdvertisements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMandalDetails = useCallback(async () => {
    try {
      setLoading(true);
      const [mandalResponse, adsResponse] = await Promise.all([
        apiService.getPublicMandalByIdWithView(id),
        apiService.getAllAdvertisements()
      ]);
      
      // Map API data if using public structure
      const m = mandalResponse.data;
      const mapped = {
        id: m.mandalId,
        name: m.mandalName,
        description: m.description,
        address: m.address,
        area: m.area,
        images: (m.images || []).map(img => img.imagePath),
        events: (m.events || []).map(event => ({
          id: event.eventId || event.id,
          name: event.eventName || event.name,
          description: event.eventDescription || event.description,
          date: event.eventDate || event.date
        })),
        viewCount: m.viewCount || 0,
        likeCount: m.likeCount || 0,
        isLiked: false
      };
      setMandal(mapped);
      setAdvertisements(adsResponse.data);
    } catch (error) {
      console.error('Error fetching mandal details:', error);
      setError('Failed to load mandal details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchMandalDetails();
  }, [id, fetchMandalDetails]);

  const handleLike = async () => {
    try {
      const res = await apiService.likePublicMandal(id);
      // Use API's authoritative like count
      const likeCount = res?.data?.likeCount ?? (mandal?.likeCount || 0);
      const isLiked = res?.data?.isLiked ?? true;
      setMandal(prev => ({
        ...prev,
        isLiked,
        likeCount
      }));
    } catch (error) {
      console.error('Error liking mandal:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-festival-orange"></div>
      </div>
    );
  }

  if (error || !mandal) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">{error || 'Mandal not found'}</p>
          <button
            onClick={() => navigate('/')}
            className="festival-button"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-festival-light">
      {/* Top Advertisement Slider */}
      <div className="py-3">
        <AdvertisementSlider 
          advertisements={advertisements} 
          orientation="horizontal" 
          slidesToShow={3}
          continuous={true}
          speedMs={12000}
        />
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-6 items-start">
          {/* Left Side Advertisement */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-4">
              <h3 className="text-lg font-semibold text-festival-dark mb-4">Sponsored</h3>
              <AdvertisementSlider 
                advertisements={advertisements} 
                orientation="vertical" 
                slidesToShow={3}
                continuous={true}
                speedMs={10000}
              />
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 min-w-0">
            {/* Back Button */}
            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-festival-orange hover:text-festival-maroon font-semibold mb-6 transition-colors duration-300"
            >
              <FaArrowLeft />
              Back to Mandals
            </motion.button>

            {/* Mandal Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-lg shadow-xl overflow-hidden"
            >
              {/* Image Slider */}
              <div className="relative">
                <MandalSlider 
                  images={Array.isArray(mandal.images) ? mandal.images : []} 
                  mandalName={mandal.name} 
                  heightClass="h-72 md:h-[28rem]"
                  showDots={true}
                  showArrows={true}
                />
                <div className="absolute top-4 left-4 bg-festival-orange text-white px-3 py-1 rounded-full text-sm font-semibold">
                  {mandal.area}
                </div>
              </div>

              {/* Content */}
              <div className="p-6 md:p-8">
                {/* Header */}
                <div className="mb-6">
                  <h1 className="text-3xl font-bold text-festival-dark mb-2">{mandal.name}</h1>
                  <div className="flex items-center gap-4 text-gray-600 mb-4">
                    <div className="flex items-center gap-2">
                      <FaMapMarkerAlt className="text-festival-orange" />
                      <span>{mandal.address}</span>
                    </div>
                  </div>
                  <p className="text-gray-700 leading-relaxed">{mandal.description}</p>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-4 mb-8">
                  <ViewCounter viewCount={mandal.viewCount} />
                  <LikeButton 
                    isLiked={mandal.isLiked}
                    likeCount={mandal.likeCount}
                    onLike={handleLike}
                  />
                </div>

                {/* Events Section */}
                 <div className="border-t pt-6">
                  <h2 className="text-2xl font-bold text-festival-dark mb-4 flex items-center gap-2">
                    <FaCalendarAlt className="text-festival-orange" />
                    Events Schedule
                  </h2>
                  <div className="grid gap-4">
                    {(Array.isArray(mandal.events) ? mandal.events : []).map((event) => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-gray-50 rounded-lg p-4 border-l-4 border-festival-orange"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold text-festival-dark">{event.description || event.name}</h3>
                            <p className="text-gray-600 text-sm">
                              {event.date ? (() => {
                                try {
                                  const date = new Date(event.date);
                                  return isNaN(date.getTime()) ? 'Date TBD' : date.toLocaleDateString('en-US', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  });
                                } catch {
                                  return 'Date TBD';
                                }
                              })() : 'Date TBD'}
                            </p>
                          </div>
                          <div className="text-festival-orange">
                            <FaCalendarAlt />
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Contact Information */}
                <div className="border-t pt-6 mt-8">
                  <h2 className="text-2xl font-bold text-festival-dark mb-4">Contact Information</h2>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h3 className="font-semibold text-festival-dark mb-2">Location</h3>
                        <p className="text-gray-700">{mandal.address}</p>
                      </div>
                      <div>
                        <h3 className="font-semibold text-festival-dark mb-2">Area</h3>
                        <p className="text-gray-700">{mandal.area}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Side Advertisement */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-4">
              <h3 className="text-lg font-semibold text-festival-dark mb-4">Featured</h3>
              <AdvertisementSlider 
                advertisements={advertisements} 
                orientation="vertical" 
                slidesToShow={3}
                continuous={true}
                speedMs={14000}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MandalDetails; 