import React from 'react';
import { FaEye } from 'react-icons/fa';

const ViewCounter = ({ viewCount }) => {
  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-gray-200 shadow-sm">
      <FaEye className="text-gray-500 text-lg" />
      <span className="font-semibold text-gray-700">{viewCount}</span>
    </div>
  );
};

export default ViewCounter; 