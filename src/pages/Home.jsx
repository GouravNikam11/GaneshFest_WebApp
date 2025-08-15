import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaSearch, FaBars, FaTimes } from 'react-icons/fa';
import MandalCard from '../components/MandalCard';
import AdvertisementSlider from '../components/AdvertisementSlider';
import { apiService } from '../services/api';

const Home = () => {
  const [mandals, setMandals] = useState([]);
  const [advertisements, setAdvertisements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const mandalsPerPage = 20;
  const [areaFilter, setAreaFilter] = useState('');

  useEffect(() => {
    // Initial fetch
    fetchData();
    
    // Set up interval for auto-refresh every 5 seconds
    const intervalId = setInterval(() => {
      fetchData();
    }, 5000);
    
    // Cleanup interval on unmount or when dependencies change
    return () => {
      clearInterval(intervalId);
    };
  }, [searchTerm, areaFilter, currentPage]);

  const fetchData = async () => {
    try {
      const [mandalsResponse, adsResponse] = await Promise.all([
        apiService.getPublicMandals({
          search: searchTerm,
          area: areaFilter,
          page: currentPage,
          pageSize: mandalsPerPage
        }),
        apiService.getAllAdvertisements()
      ]);
      const payload = mandalsResponse.data || {};
      const mapped = (payload.mandals || []).map(m => ({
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
      }));
      setMandals(mapped);
      setAdvertisements(adsResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      // Don't break UI on error, just log it
      // State remains unchanged so UI continues to work
    } finally {
      setLoading(false);
    }
  };

  const handleLike = (mandalId, likeCountFromApi) => {
    setMandals(prevMandals =>
      prevMandals.map(mandal =>
        mandal.id === mandalId
          ? { ...mandal, isLiked: true, likeCount: likeCountFromApi }
          : mandal
      )
    );
  };

  const filteredMandals = mandals; // server-side filtering already applied

  const indexOfLastMandal = currentPage * mandalsPerPage;
  const indexOfFirstMandal = indexOfLastMandal - mandalsPerPage;
  const currentMandals = filteredMandals.slice(indexOfFirstMandal, indexOfLastMandal);
  const totalPages = 1; // server provides pages; could read from API if needed

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-festival-orange"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-festival-light">
      {/* Header */}
      <header className="festival-gradient text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-3"
            >
              <div className="text-3xl">🐘</div>
              <div>
                <h1 className="text-2xl font-bold">Ganesh Festival</h1>
                <p className="text-sm opacity-90">Celebrating Unity & Devotion</p>
              </div>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#mandals" className="hover:text-festival-gold transition-colors duration-300">
                Mandals
              </a>
              <a href="#about" className="hover:text-festival-gold transition-colors duration-300">
                About
              </a>
              <a href="#contact" className="hover:text-festival-gold transition-colors duration-300">
                Contact
              </a>
              <a
                href="/login"
                className="bg-white text-festival-orange px-4 py-2 rounded-lg font-semibold hover:bg-festival-gold transition-colors duration-300"
              >
                Admin Login
              </a>
            </nav>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-2xl"
            >
              {mobileMenuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden mt-4 space-y-4"
            >
              <a href="#mandals" className="block hover:text-festival-gold transition-colors duration-300">
                Mandals
              </a>
              <a href="#about" className="block hover:text-festival-gold transition-colors duration-300">
                About
              </a>
              <a href="#contact" className="block hover:text-festival-gold transition-colors duration-300">
                Contact
              </a>
              <a
                href="/login"
                className="block bg-white text-festival-orange px-4 py-2 rounded-lg font-semibold hover:bg-festival-gold transition-colors duration-300 text-center"
              >
                Admin Login
              </a>
            </motion.nav>
          )}
        </div>
      </header>

      {/* Top Advertisement Slider */}
      <div className="py-3 container mx-auto px-4">
        <AdvertisementSlider 
          advertisements={advertisements} 
          orientation="horizontal" 
          slidesToShow={6}
          continuous={true}
          speedMs={12000}
          itemHeightHorizontal="h-20 md:h-24"
        />
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* Left Side Advertisement */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-24">
              <h3 className="text-lg font-semibold text-festival-dark mb-4">Sponsored</h3>
              <AdvertisementSlider 
                advertisements={advertisements} 
                orientation="vertical" 
                slidesToShow={4}
                continuous={true}
                speedMs={10000}
                itemHeightVertical="h-36 md:h-40"
              />
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            {/* Search Section */}
             <div className="mb-8">
              <div className="relative max-w-md mx-auto">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search mandals by name or area..."
                  value={searchTerm}
                   onChange={(e) => { setCurrentPage(1); setSearchTerm(e.target.value); }}
                  className="festival-input pl-10"
                />
              </div>
               <div className="mt-3 max-w-md mx-auto">
                 <input
                   type="text"
                   placeholder="Filter by area"
                   value={areaFilter}
                   onChange={(e) => { setCurrentPage(1); setAreaFilter(e.target.value); }}
                   className="festival-input"
                 />
               </div>
            </div>

            {/* Mandals Section */}
            <section id="mandals" className="mb-8">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold text-festival-dark mb-6 text-center"
              >
                Discover Ganesh Mandals
              </motion.h2>

              {filteredMandals.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-600 text-lg">No mandals found matching your search.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6 mb-8">
                    {currentMandals.map((mandal, index) => (
                      <motion.div
                        key={mandal.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <MandalCard mandal={mandal} onLike={handleLike} />
                      </motion.div>
                    ))}
                  </div>

                   {/* Pagination placeholder: if your API returns totalPages, wire here */}
                </>
              )}
            </section>
          </div>

          {/* Right Side Advertisement */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-24">
              <h3 className="text-lg font-semibold text-festival-dark mb-4">Featured</h3>
              <AdvertisementSlider 
                advertisements={advertisements} 
                orientation="vertical" 
                slidesToShow={4}
                continuous={true}
                speedMs={14000}
                itemHeightVertical="h-36 md:h-40"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="festival-gradient text-white py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2024 Ganesh Festival. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home; 