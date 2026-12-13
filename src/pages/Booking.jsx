
import { useEffect, useState, useContext } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api";

const Booking = () => {
  const { user } = useContext(AuthContext);
  const [searchParams] = useSearchParams();

  const packageId = searchParams.get("package");

  const [pkg, setPkg] = useState(null);
  const [hotels, setHotels] = useState([]);

  const [loading, setLoading] = useState(true);
  const [hotelLoading, setHotelLoading] = useState(false);

  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    name: user?.displayName || "",
    email: user?.email || "",
    phone: "",
    travelDate: "",
    travelers: "1",
    hotelId: ""
  });

  // Load package details
  useEffect(() => {
    const fetchPackage = async () => {
      try {
        if (!packageId) {
          throw new Error("No package selected");
        }

        const response = await fetch(
          `${API_URL}/packages/${packageId}`
        );

        if (!response.ok) {
          throw new Error("Package not found");
        }

        const data = await response.json();
        setPkg(data);

      } catch (error) {
        console.log(error);
        setMessage(error.message);

      } finally {
        setLoading(false);
      }
    };

    fetchPackage();
  }, [packageId]);

  // Update customer information from Firebase
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.displayName || prev.name,
        email: user.email || prev.email
      }));
    }
  }, [user]);

  // Load hotels for selected destination
  useEffect(() => {
    const fetchHotels = async () => {
      if (!pkg?.destinationId) return;

      try {
        setHotelLoading(true);

        const response = await fetch(
          `${API_URL}/hotels?destinationId=${pkg.destinationId}`
        );

        if (!response.ok) {
          throw new Error("Failed to load hotels");
        }

        const data = await response.json();
        setHotels(data);

      } catch (error) {
        console.log(error);
        setHotels([]);

      } finally {
        setHotelLoading(false);
      }
    };

    fetchHotels();
  }, [pkg]);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Calculate package total
  const totalPrice = pkg
    ? pkg.price * Number(formData.travelers)
    : 0;

  // Submit booking
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!user) {
      setMessage("Please login before booking.");
      return;
    }

    if (!formData.travelDate) {
      setMessage("Please select your travel date.");
      return;
    }

    try {
      const token = await user.getIdToken();

      const selectedHotel = hotels.find(
        (hotel) => String(hotel.id) === formData.hotelId
      );

      const bookingData = {
        packageId: pkg.id,
        packageName: pkg.name,
        destinationId: pkg.destinationId,
        destinationName: pkg.destinationName,

        hotelId: selectedHotel ? selectedHotel.id : null,
        hotelName: selectedHotel ? selectedHotel.name : "",

        customer: {
          uid: user.uid,
          name: formData.name,
          email: formData.email,
          phone: formData.phone
        },

        travelDate: formData.travelDate,
        travelers: Number(formData.travelers),

        packagePrice: pkg.price,
        totalAmount: totalPrice
      };

      const response = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(bookingData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      setMessage("Booking submitted successfully!");

    } catch (error) {
      console.log(error);
      setMessage(error.message);
    }
  };

  if (loading) {
    return (
      <p className="text-center py-10">
        Loading booking information...
      </p>
    );
  }

  if (!pkg) {
    return (
      <div className="text-center py-10">
        <p className="text-red-500 mb-4">
          {message || "Package not found"}
        </p>

        <Link to="/packages" className="text-blue-600 underline">
          Back to Packages
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold mb-4">
          Login Required
        </h2>

        <p className="text-gray-600 mb-5">
          Please login before booking this package.
        </p>

        <Link
          to="/login"
          className="bg-[#12304A] text-white px-6 py-3 rounded-lg"
        >
          Login Now
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-5 py-10">

      <h1 className="text-3xl font-bold text-[#12304A] mb-8">
        Complete Your Booking
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* Package Information */}
        <div className="bg-gray-50 rounded-xl p-5">

          {pkg.image && (
            <img
              src={pkg.image}
              alt={pkg.name}
              className="w-full h-56 object-cover rounded-lg mb-5"
            />
          )}

          <h2 className="text-2xl font-bold mb-3">
            {pkg.name}
          </h2>

          <p className="text-gray-600 mb-2">
            Destination: {pkg.destinationName}
          </p>

          <p className="text-gray-600 mb-2">
            Duration: {pkg.duration}
          </p>

          <p className="text-gray-600 mb-4">
            Price per traveler: ৳{pkg.price}
          </p>

          <div className="border-t pt-4">
            <p className="text-gray-500">
              Total Package Price
            </p>

            <h2 className="text-3xl font-bold text-[#FF795B]">
              ৳{totalPrice.toLocaleString("en-BD")}
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              {formData.travelers} Traveler(s)
            </p>
          </div>

        </div>

        {/* Booking Form */}
        <div>

          <h2 className="text-xl font-bold mb-5">
            Your Booking Information
          </h2>

          {message && (
            <p className="mb-4 text-blue-600">
              {message}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Customer Name */}
            <div>
              <label className="block font-medium mb-2">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full border p-3 rounded-lg"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block font-medium mb-2">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                readOnly
                className="w-full border p-3 rounded-lg bg-gray-100"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block font-medium mb-2">
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="01XXXXXXXXX"
                required
                className="w-full border p-3 rounded-lg"
              />
            </div>

            {/* Travel Date */}
            <div>
              <label className="block font-medium mb-2">
                Travel Date
              </label>

              <input
                type="date"
                name="travelDate"
                value={formData.travelDate}
                onChange={handleChange}
                min={new Date().toISOString().split("T")[0]}
                required
                className="w-full border p-3 rounded-lg"
              />
            </div>

            {/* Travelers */}
            <div>
              <label className="block font-medium mb-2">
                Number of Travelers
              </label>

              <input
                type="number"
                name="travelers"
                value={formData.travelers}
                onChange={handleChange}
                min="1"
                max={pkg.maxTravelers}
                required
                className="w-full border p-3 rounded-lg"
              />

              <p className="text-sm text-gray-500 mt-1">
                Maximum {pkg.maxTravelers} travelers
              </p>
            </div>

            {/* Hotel Selection */}
            <div>
              <label className="block font-medium mb-2">
                Select Hotel (Optional)
              </label>

              <select
                name="hotelId"
                value={formData.hotelId}
                onChange={handleChange}
                disabled={hotelLoading}
                className="w-full border p-3 rounded-lg disabled:bg-gray-100"
              >
                <option value="">
                  {hotelLoading
                    ? "Loading hotels..."
                    : hotels.length === 0
                    ? "No hotels available"
                    : "No hotel selected"}
                </option>

                {hotels.map((hotel) => (
                  <option key={hotel.id} value={hotel.id}>
                    {hotel.name} - ৳{hotel.pricePerNight}/night
                  </option>
                ))}
              </select>

              <p className="text-sm text-gray-500 mt-1">
                You can book the package without selecting a hotel.
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full bg-[#FF795B] text-white py-3 rounded-lg font-semibold hover:opacity-90"
            >
              Confirm Booking
            </button>

          </form>

        </div>
      </div>

    </div>
  );
};

export default Booking;
