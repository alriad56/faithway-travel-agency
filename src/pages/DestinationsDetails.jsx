import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const DestinationDetails = () => {
  const { id } = useParams();

  const [destination, setDestination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDestination = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/destinations/${id}`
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

    fetchDestination();
  }, [id]);

  if (loading) {
    return <p className="text-center py-20">Loading...</p>;
  }

  if (error) {
    return <p className="text-center py-20 text-red-500">{error}</p>;
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <img
        src={destination.image}
        alt={destination.name}
        className="w-full h-96 object-cover rounded-2xl"
      />

      <h1 className="text-3xl font-bold mt-6">
        {destination.name}
      </h1>

      <p className="text-gray-500 mt-2">
        {destination.country} · {destination.category}
      </p>

      <p className="mt-4 text-gray-700">
        {destination.description}
      </p>
    </div>
  );
};

export default DestinationDetails;