
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Packages = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/packages"
        );

        if (!response.ok) {
          throw new Error("Failed to load packages");
        }

        const data = await response.json();
        setPackages(data);

      } catch (error) {
        console.log(error);
        setError("Failed to load packages. Please try again.");

      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  if (loading) {
    return (
      <p className="text-center py-10">
        Loading packages...
      </p>
    );
  }

  if (error) {
    return (
      <p className="text-center text-red-500 py-10">
        {error}
      </p>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-5 py-10">

      <h1 className="text-3xl font-bold text-center mb-3">
        Travel Packages
      </h1>

      <p className="text-center text-gray-500 mb-10">
        Explore our available travel packages.
      </p>

      {packages.length === 0 ? (
        <p className="text-center text-gray-500">
          No packages available right now.
        </p>
      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {packages.map((pkg) => (

            <div
              key={pkg.id}
              className="border rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition"
            >

              {pkg.image ? (
                <img
                  src={pkg.image}
                  alt={pkg.name}
                  className="w-full h-52 object-cover"
                />
              ) : (
                <div className="w-full h-52 bg-gray-200 flex items-center justify-center text-gray-500">
                  No Image Available
                </div>
              )}

              <div className="p-5">

                <h2 className="text-xl font-bold mb-2">
                  {pkg.name}
                </h2>

                <p className="text-gray-600 mb-2">
                  Destination: {pkg.destinationName}
                </p>

                <p className="text-gray-600 mb-2">
                  Duration: {pkg.duration}
                </p>

                <p className="text-gray-700 mb-3">
                  {pkg.description}
                </p>

                <p className="text-lg font-bold text-blue-600 mb-4">
                  ৳{pkg.price}
                </p>

                <Link
                  to={`/packages/${pkg.id}`}
                  className="inline-block bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700"
                >
                  View Details
                </Link>

              </div>

            </div>

          ))}

        </div>
      )}

    </div>
  );
};

export default Packages;
