import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import SectionTitle from '../components/SectionTitle';
import DestinationCard from '../components/DestinationCard';


const Destinations = () => {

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


  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState(initialSearch);

  const categories = ['All', 'Beach', 'Mountain', 'Historical'];

  const filtered = useMemo(() => {
    return destinations.filter((d) => {
      const matchesCategory =
        activeCategory === 'All' || d.category === activeCategory;
      const matchesSearch =
        !searchTerm ||
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [destinations, activeCategory, searchTerm]);

  return (
    <div>

      {/* Page Header */}
      <section className="bg-[#12304A] text-white py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">Destinations</h1>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            From the beaches of Cox&apos;s Bazar to the hills of Sajek and beyond — find your next adventure.
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="max-w-7xl mx-auto">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-10">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    activeCategory === cat
                      ? 'bg-[#12304A] text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Search destinations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#3B82C4] text-sm w-full sm:w-64"
            />
          </div>

          {loading ? (
  <p className="text-center py-16">Loading destinations...</p>
) : error ? (
  <p className="text-center py-16 text-red-500">{error}</p>
) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg">No destinations found matching your criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((dest) => (
                <DestinationCard key={dest.id} destination={dest} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Destinations;
