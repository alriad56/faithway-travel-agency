import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SectionTitle from '../components/SectionTitle';
import DestinationCard from '../components/DestinationCard';



const Home = () => {

  const [destinations, setDestinations] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');

useEffect(() => {
  const fetchDestinations = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/destinations`);

      if (!response.ok) {
        throw new Error('Failed to fetch destinations');
      }

      const data = await response.json();
      setDestinations(data);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  fetchDestinations();
}, []);


  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/destinations?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const popularDestinations = destinations.slice(0, 4);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative h-[85vh] min-h-[560px] flex items-center">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1608958435020-e8a7109ba809?q=80&w=1332&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D')",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#12304A]/85 via-[#12304A]/60 to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-4">
              Discover Bangladesh &amp; Beyond
            </h1>
            <p className="text-lg sm:text-xl text-white/90 mb-8 leading-relaxed">
              From the longest sea beach to cloud-kissed hills — craft unforgettable journeys with FaithWay Travel Agency.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearch}
              className="bg-white rounded-2xl p-2 flex flex-col sm:flex-row gap-2 shadow-xl max-w-xl"
            >
              <input
                type="text"
                placeholder="Search destinations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#3B82C4] text-sm"
              />
              <button type="submit" className="btn-primary !rounded-xl whitespace-nowrap">
                Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="section-padding bg-[#F5F7FA]">
        <div className="max-w-7xl mx-auto">
          <SectionTitle
            title="Popular Destinations"
            subtitle="Explore the most loved places across Bangladesh and selected international spots."
          />
         {loading ? (
  <p className="text-center py-10">Loading destinations...</p>
) : error ? (
  <p className="text-center py-10 text-red-500">{error}</p>
) : (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
    {popularDestinations.map((dest) => (
      <DestinationCard key={dest.id} destination={dest} />
    ))}
  </div>
)}
          <div className="text-center mt-10">
            <Link to="/destinations" className="btn-outline">
              View All Destinations
            </Link>
          </div>
        </div>
      </section>

     

     

     

    
    </div>
  );
};

export default Home;
