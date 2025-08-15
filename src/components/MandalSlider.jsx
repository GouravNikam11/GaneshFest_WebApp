import React, { useEffect } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { motion } from 'framer-motion';

const MandalSlider = ({ 
  images = [], 
  mandalName = '',
  heightClass = 'h-64 md:h-80',
  showDots = true,
  showArrows = true
}) => {
  const settings = {
    dots: showDots,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    pauseOnHover: true,
    arrows: showArrows,
    responsive: [
      {
        breakpoint: 768,
        settings: {
          arrows: false,
          dots: true
        }
      }
    ]
  };

  // Recalculate slick layout after images change to avoid width glitches
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        window.dispatchEvent(new Event('resize'));
      } catch (err) {}
    }, 100);
    return () => clearTimeout(id);
  }, [images && images.length]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative"
    >
      <Slider key={`${mandalName}-${images.length}`} {...settings} className="mandal-slider w-full">
        {images.map((image, index) => (
          <div key={index} className="relative">
            <img
              src={image}
              alt={`${mandalName} ${index + 1}`}
              className={`w-full ${heightClass} object-cover rounded-lg`}
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=500&h=300&fit=crop';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-lg"></div>
          </div>
        ))}
      </Slider>
      
      <style>{`
        .mandal-slider .slick-dots {
          bottom: 10px;
        }
        .mandal-slider .slick-dots li button:before {
          color: white;
          font-size: 12px;
        }
        .mandal-slider .slick-prev,
        .mandal-slider .slick-next {
          z-index: 10;
        }
        .mandal-slider .slick-prev {
          left: 10px;
        }
        .mandal-slider .slick-next {
          right: 10px;
        }
      `}</style>
    </motion.div>
  );
};

export default MandalSlider; 