import React from 'react';
import { FaHeart } from 'react-icons/fa';
import { motion } from 'framer-motion';

const LikeButton = ({ isLiked, likeCount, onLike, disabled = false }) => {
  const formatCompactNumber = (value) => {
    if (value === null || value === undefined) return '0';
    const abs = Math.abs(value);
    if (abs >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(abs < 10_000_000_000 ? 1 : 0)}B`;
    if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(abs < 10_000_000 ? 1 : 0)}M`;
    if (abs >= 1_000) return `${(value / 1_000).toFixed(abs < 10_000 ? 1 : 0)}k`;
    return `${value}`;
  };
  return (
    <motion.button
      onClick={onLike}
      disabled={disabled}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-300 whitespace-nowrap ${
        isLiked 
          ? 'bg-red-500 text-white shadow-lg' 
          : 'bg-white text-gray-600 hover:bg-red-50 border border-gray-200'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      whileHover={!disabled ? { scale: 1.05 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
    >
      <motion.div
        className="shrink-0"
        animate={isLiked ? { scale: [1, 1.2, 1] } : {}}
        transition={{ duration: 0.3 }}
      >
        <FaHeart className={`text-base md:text-lg ${isLiked ? 'text-white' : 'text-red-400'}`} />
      </motion.div>
      <span className="font-semibold tabular-nums tracking-tight">{formatCompactNumber(likeCount)}</span>
    </motion.button>
  );
};

export default LikeButton; 