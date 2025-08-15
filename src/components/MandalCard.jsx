import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import MandalSlider from './MandalSlider';
import LikeButton from './LikeButton';
import ViewCounter from './ViewCounter';
import { apiService } from '../services/api';

const MandalCard = ({ mandal, onLike }) => {
  const navigate = useNavigate();

  const handleLike = async (e) => {
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }
    try {
      const res = await apiService.likePublicMandal(mandal.id);
      const likeCount = res?.data?.likeCount ?? (mandal.likeCount || 0);
      if (onLike) {
        onLike(mandal.id, likeCount);
      }
    } catch (error) {
      console.error('Error liking mandal:', error);
    }
  };

  const handleCardClick = () => {
    navigate(`/mandal/${mandal.id}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -5 }}
      className="festival-card overflow-hidden cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="relative">
        <MandalSlider images={mandal.images} mandalName={mandal.name} />
        <div className="absolute top-4 left-4 bg-festival-orange text-white px-3 py-1 rounded-full text-sm font-semibold pointer-events-none select-none">
          {mandal.area}
        </div>
      </div>
      
      <div className="p-6">
        <h3 className="text-xl font-bold text-festival-dark mb-2 truncate">{mandal.name}</h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2 leading-relaxed">{mandal.description}</p>
        
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="shrink-0">
            <ViewCounter viewCount={mandal.viewCount} />
          </div>
          <div className="shrink-0 max-w-[50%]">
            <LikeButton 
              isLiked={mandal.isLiked}
              likeCount={mandal.likeCount}
              onLike={handleLike}
            />
          </div>
        </div>
        
        <div className="border-t pt-4">
          <h4 className="font-semibold text-festival-dark mb-2">Upcoming Events:</h4>
          <div className="space-y-3">
            {mandal.events.slice(0, 1).map((event) => (
              <div key={event.id} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-festival-gold rounded-full mt-2 flex-shrink-0"></div>
                  <div className="flex-1 min-w-0">
                    <h5 className="font-semibold text-festival-dark text-sm mb-1">
                      {event.description || event.name}
                    </h5>
                    <p className="text-gray-600 text-xs mb-1">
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
                </div>
              </div>
            ))}
            {mandal.events.length > 1 && (
              <p className="text-festival-orange text-sm font-medium">
                +{mandal.events.length - 1} more events
              </p>
            )}
            {mandal.events.length === 0 && (
              <p className="text-gray-500 text-sm italic">No upcoming events</p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default MandalCard; 