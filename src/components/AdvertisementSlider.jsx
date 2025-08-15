import React from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { motion } from 'framer-motion';

const AdvertisementSlider = ({ 
  advertisements, 
  orientation = 'horizontal', 
  className = '',
  slidesToShow = 1,
  continuous = true,
  speedMs = 8000,
  itemHeightVertical = 'h-40 md:h-48',
  itemHeightHorizontal = 'h-24 md:h-28'
}) => {
  const isVertical = orientation === 'vertical';

  // Duplicate slides for smoother seamless effect in continuous mode
  const slides = continuous && advertisements?.length > 0 
    ? [...advertisements, ...advertisements]
    : advertisements;

  const settings = {
    dots: false,
    infinite: true,
    speed: continuous ? speedMs : 1000,
    slidesToShow: slidesToShow,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: continuous ? 0 : 4000,
    cssEase: continuous ? 'linear' : 'ease',
    pauseOnHover: false,
    arrows: false,
    vertical: isVertical,
    verticalSwiping: isVertical,
    responsive: [
      {
        breakpoint: 1536,
        settings: {
          slidesToShow: isVertical ? slidesToShow : Math.max(4, slidesToShow),
          vertical: isVertical,
          verticalSwiping: isVertical
        }
      },
      {
        breakpoint: 1280,
        settings: {
          slidesToShow: isVertical ? slidesToShow : Math.max(3, Math.min(3, slidesToShow)),
          vertical: isVertical,
          verticalSwiping: isVertical
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: isVertical ? Math.min(2, slidesToShow) : Math.min(2, slidesToShow),
          vertical: false,
          verticalSwiping: false
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          vertical: false,
          verticalSwiping: false
        }
      }
    ]
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`advertisement-slider ${className}`}
    >
      <Slider {...settings}>
        {slides.map((ad, index) => (
          <div key={ad.id || index} className="px-2">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="relative overflow-hidden rounded-lg shadow-lg cursor-pointer"
            >
              <img
                src={ad.images[0]}
                alt={ad.name}
              className={`w-full object-cover ${isVertical ? itemHeightVertical : itemHeightHorizontal}`}
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=200&fit=crop';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
              <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                <h4 className="font-semibold text-sm md:text-base truncate">{ad.name}</h4>
                <p className="text-xs md:text-sm opacity-90 truncate">{ad.address}</p>
              </div>
            </motion.div>
          </div>
        ))}
      </Slider>
      
      {/* Rely on slick default track layout to avoid layout issues */}
    </motion.div>
  );
};

export default AdvertisementSlider; 