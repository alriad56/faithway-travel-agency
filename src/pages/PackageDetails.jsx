
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const PackageDetails = () => {
  const { id } = useParams();

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPackage = async () => {
      try {
        const response = await fetch(
         `${import.meta.env.VITE_API_URL}/api/packages/${id}`
        );

        if (!response.ok) {
          throw new Error("Package not found");
        }

        const data = await response.json();
        setPkg(data);

      } catch (error) {
        console.log(error);
        setError(error.message);

      } finally {
        setLoading(false);
      }
    };

    fetchPackage();
  }, [id]);

  if (loading) {
    return (
      <p className="text-center py-10">
        Loading package details...
      </p>
    );
  }

  if (error || !pkg) {
    return (
      <p className="text-center text-red-500 py-10">
        {error || "Package not found"}
      </p>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">

      {/* Package Image */}
      {pkg.image ? (
        <img
          src={pkg.image}
          alt={pkg.name}
          className="w-full h-80 object-cover rounded-xl mb-8"
        />
      ) : (
        <div className="w-full h-80 bg-gray-200 rounded-xl flex items-center justify-center text-gray-500 mb-8">
          No Image Available
        </div>
      )}

      {/* Package Information */}
      <h1 className="text-3xl font-bold text-[#12304A] mb-3">
        {pkg.name}
      </h1>

      <div className="flex flex-wrap gap-4 text-gray-600 mb-6">
        <p>Destination: {pkg.destinationName}</p>
        <p>Duration: {pkg.duration}</p>
        <p>Category: {pkg.category}</p>
      </div>

      {/* Price */}
      <div className="bg-gray-100 p-5 rounded-xl mb-8">
        <p className="text-gray-500">Package Price</p>
        <h2 className="text-3xl font-bold text-[#FF795B]">
          ৳{pkg.price}
        </h2>
        <p className="text-gray-600 mt-2">
          Maximum Travelers: {pkg.maxTravelers}
        </p>
      </div>

      {/* Description */}
      <section className="mb-10">
        <h2 className="text-2xl font-bold mb-4">
          About This Package
        </h2>

        <p className="text-gray-600 leading-7 whitespace-pre-line">
          {pkg.description}
        </p>
      </section>

      {/* Itinerary */}
      {pkg.itinerary?.length > 0 && (
        <section className="mb-10">
          <h2 className="text-2xl font-bold mb-5">
            Tour Itinerary
          </h2>

          <div className="space-y-4">
            {pkg.itinerary.map((item, index) => (
              <div
                key={index}
                className="border rounded-lg p-5"
              >
                <h3 className="font-bold text-lg mb-2">
                  {item.title || `Day ${item.day}`}
                </h3>

                <p className="text-gray-600">
                  {item.details}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Facilities */}
      {pkg.facilities?.length > 0 && (
        <section className="mb-10">
          <h2 className="text-2xl font-bold mb-5">
            Included Facilities
          </h2>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pkg.facilities.map((facility, index) => (
              <li
                key={index}
                className="bg-gray-100 p-4 rounded-lg"
              >
                ✓ {facility}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Booking Button */}
      <div className="mt-10">
        <Link
          to={`/booking?package=${pkg.id}`}
          className="inline-block bg-[#FF795B] text-white px-8 py-3 rounded-lg font-semibold hover:opacity-90"
        >
          Book This Package
        </Link>
      </div>

      <div className="mt-6">
        <Link
          to="/packages"
          className="text-[#12304A] underline"
        >
          ← Back to Packages
        </Link>
      </div>

    </div>
  );
};

export default PackageDetails;
