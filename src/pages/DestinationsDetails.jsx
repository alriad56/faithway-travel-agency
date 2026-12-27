
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const DestinationDetails = () => {
  const { id } = useParams();

  const [destination, setDestination] = useState(null);
  const [hotels, setHotels] = useState([]);
  const [packages, setPackages] = useState([]);

  const [loading, setLoading] = useState(true);
  const [hotelLoading, setHotelLoading] = useState(true);
  const [packageLoading, setPackageLoading] = useState(true);

  const [error, setError] = useState('');
  const [hotelError, setHotelError] = useState('');
  const [packageError, setPackageError] = useState('');

  useEffect(() => {
    const fetchDestination = async () => {
      try {
        const response = await fetch(
          `${API_URL}/destinations/${id}`
        );

        if (!response.ok) {
          throw new Error('Destination not found');
        }

        const data = await response.json();
        setDestination(data);

      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    const fetchHotels = async () => {
      try {
        const response = await fetch(
          `${API_URL}/hotels?destinationId=${id}`
        );

        if (!response.ok) {
          throw new Error('Failed to load hotels');
        }

        const data = await response.json();
        setHotels(data);

      } catch (error) {
        setHotelError(error.message);
      } finally {
        setHotelLoading(false);
      }
    };

    const fetchPackages = async () => {
      try {
        const response = await fetch(
          `${API_URL}/packages`
        );

        if (!response.ok) {
          throw new Error('Failed to load packages');
        }

        const data = await response.json();

        const filteredPackages = data.filter(
          (item) => String(item.destinationId) === String(id)
        );

        setPackages(filteredPackages);

      } catch (error) {
        setPackageError(error.message);
      } finally {
        setPackageLoading(false);
      }
    };

    fetchDestination();
    fetchHotels();
    fetchPackages();

  }, [id]);

  if (loading) {
    return <p className="text-center py-20">Loading...</p>;
  }

  if (error) {
    return (
      <p className="text-center py-20 text-red-500">
        {error}
      </p>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">

      {/* Destination Information */}
      <img
        src={destination.image}
        alt={destination.name}
        className="w-full h-96 object-cover rounded-2xl"
      />

      <h1 className="text-3xl font-bold mt-6 text-[#12304A]">
        {destination.name}
      </h1>

      <p className="text-gray-500 mt-2">
        {destination.country} · {destination.category}
      </p>

      <p className="mt-4 text-gray-700 leading-7">
        {destination.description}
      </p>

      {/* Hotels Section */}
      <section className="mt-16">

        <h2 className="text-3xl font-bold text-[#12304A] mb-2">
          Hotels in {destination.name}
        </h2>

        <p className="text-gray-500 mb-8">
          Find a comfortable place to stay.
        </p>

        {hotelLoading ? (
          <p>Loading hotels...</p>
        ) : hotelError ? (
          <p className="text-red-500">{hotelError}</p>
        ) : hotels.length === 0 ? (
          <p className="text-gray-500">
            No hotels available for this destination yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {hotels.map((hotel) => (
              <div
                key={hotel.id}
                className="bg-white rounded-2xl shadow-md overflow-hidden"
              >
                <img
                  src={hotel.image}
                  alt={hotel.name}
                  className="w-full h-56 object-cover"
                />

                <div className="p-5">
                  <h3 className="text-xl font-bold text-[#12304A]">
                    {hotel.name}
                  </h3>

                  <p className="text-sm text-gray-500 mt-2">
                    {hotel.location}
                  </p>

                  <p className="text-gray-600 mt-3">
                    {hotel.description}
                  </p>

                  <p className="text-lg font-bold text-[#FF795B] mt-4">
                    ৳{hotel.pricePerNight} / night
                  </p>

                  {hotel.facilities?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {hotel.facilities.map((facility, index) => (
                        <span
                          key={index}
                          className="bg-gray-100 text-gray-600 text-xs px-3 py-2 rounded-full"
                        >
                          {facility}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

          </div>
        )}

      </section>

      {/* Packages Section */}
      <section className="mt-16">

        <h2 className="text-3xl font-bold text-[#12304A] mb-2">
          Travel Packages
        </h2>

        <p className="text-gray-500 mb-8">
          Explore our available packages for {destination.name}.
        </p>

        {packageLoading ? (
          <p>Loading packages...</p>
        ) : packageError ? (
          <p className="text-red-500">{packageError}</p>
        ) : packages.length === 0 ? (
          <p className="text-gray-500">
            No packages available for this destination yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {packages.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl shadow-md overflow-hidden"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-56 object-cover"
                />

                <div className="p-5">

                  <h3 className="text-xl font-bold text-[#12304A]">
                    {item.name}
                  </h3>

                  <p className="text-gray-500 mt-2">
                    {item.duration}
                  </p>

                  <p className="text-gray-600 mt-3 line-clamp-2">
                    {item.description}
                  </p>

                  <p className="text-xl font-bold text-[#FF795B] mt-4">
                    ৳{item.price}
                  </p>

                  <Link
                    to={`/packages/${item.id}`}
                    className="inline-block mt-4 bg-[#12304A] text-white px-5 py-2 rounded-lg hover:bg-[#FF795B] transition"
                  >
                    View Package
                  </Link>

                </div>
              </div>
            ))}

          </div>
        )}

      </section>

    </div>
  );
};

export default DestinationDetails;
