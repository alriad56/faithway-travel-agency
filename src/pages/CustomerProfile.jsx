
import { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const CustomerProfile = () => {
  const { user } = useContext(AuthContext);

  const [drafts, setDrafts] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchCustomerData = async () => {
      if (!user) return;

      try {
        setLoading(true);

        const token = await user.getIdToken();

        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [draftResponse, bookingResponse] = await Promise.all([
          fetch(`${API_URL}/bookings/drafts`, { headers }),
          fetch(`${API_URL}/bookings/my`, { headers })
        ]);

        const draftData = await draftResponse.json();
        const bookingData = await bookingResponse.json();

        if (!draftResponse.ok) {
          throw new Error(draftData.message || "Failed to load drafts");
        }

        if (!bookingResponse.ok) {
          throw new Error(bookingData.message || "Failed to load bookings");
        }

        setDrafts(Array.isArray(draftData) ? draftData : draftData.drafts || []);
        setBookings(Array.isArray(bookingData) ? bookingData : bookingData.bookings || []);

      } catch (error) {
        console.log(error);
        setMessage(error.message);

      } finally {
        setLoading(false);
      }
    };

    fetchCustomerData();
  }, [user]);

  const getBookingStatus = (status) => {
    const colors = {
      Pending: "bg-yellow-100 text-yellow-700",
      Confirmed: "bg-green-100 text-green-700",
      Rejected: "bg-red-100 text-red-700"
    };

    return colors[status] || "bg-gray-100 text-gray-700";
  };

  const getPaymentStatus = (status) => {
    const colors = {
      Unpaid: "bg-red-100 text-red-700",
      Submitted: "bg-yellow-100 text-yellow-700",
      "Partially Paid": "bg-orange-100 text-orange-700",
      Paid: "bg-green-100 text-green-700"
    };

    return colors[status] || "bg-gray-100 text-gray-700";
  };

  if (loading) {
    return (
      <p className="text-center py-16 text-gray-600">
        Loading your profile...
      </p>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 py-12">

      {/* Profile Header */}
      <div className="bg-[#12304A] text-white rounded-xl p-8 mb-10">

        <h1 className="text-3xl font-bold mb-2">
          My Profile
        </h1>

        <p className="text-gray-200">
          Welcome, {user?.displayName || "Customer"}
        </p>

        <p className="text-gray-300 text-sm mt-1">
          {user?.email}
        </p>

      </div>

      {message && (
        <p className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
          {message}
        </p>
      )}

      {/* Draft Bookings */}
      <section className="mb-12">

        <h2 className="text-2xl font-bold text-[#12304A] mb-5">
          My Draft Bookings
        </h2>

        {drafts.length === 0 ? (
          <div className="bg-gray-50 rounded-xl p-8 text-center">
            <p className="text-gray-600 mb-4">
              You don't have any unfinished bookings.
            </p>

            <Link
              to="/packages"
              className="inline-block bg-[#12304A] text-white px-6 py-3 rounded-lg"
            >
              Explore Packages
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {drafts.map((draft) => (
              <div
                key={draft._id}
                className="border rounded-xl p-6 shadow-sm"
              >

                <div className="flex justify-between items-center mb-4">
                  <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
                    Draft
                  </span>

                  <span className="text-sm text-gray-500">
                    Incomplete
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[#12304A] mb-2">
                  {draft.packageName || "Travel Package"}
                </h3>

                <p className="text-gray-600 mb-2">
                  Destination: {draft.destinationName || "N/A"}
                </p>

                <p className="text-gray-600 mb-5">
                  Travelers: {draft.travelers || 1}
                </p>

                <Link
                  to={`/booking?package=${draft.packageId}&draft=${draft._id}`}
                  className="block text-center bg-[#FF795B] text-white py-3 rounded-lg font-semibold hover:opacity-90"
                >
                  Resume Booking
                </Link>

              </div>
            ))}

          </div>
        )}

      </section>

      {/* Submitted Bookings */}
      <section>

        <h2 className="text-2xl font-bold text-[#12304A] mb-5">
          My Bookings
        </h2>

        {bookings.length === 0 ? (
          <div className="bg-gray-50 rounded-xl p-8 text-center">
            <p className="text-gray-600 mb-4">
              You haven't submitted any bookings yet.
            </p>

            <Link
              to="/packages"
              className="inline-block bg-[#12304A] text-white px-6 py-3 rounded-lg"
            >
              Browse Packages
            </Link>
          </div>
        ) : (
          <div className="space-y-5">

            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="border rounded-xl p-6 shadow-sm"
              >

                <div className="flex flex-wrap justify-between gap-3 mb-4">

                  <h3 className="text-xl font-bold text-[#12304A]">
                    {booking.packageName || "Travel Booking"}
                  </h3>

                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getBookingStatus(booking.status)}`}>
                    {booking.status || "Pending"}
                  </span>

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-gray-600">

                  <p>
                    Destination: {booking.destinationName || "N/A"}
                  </p>

                  <p>
                    Travel Date: {booking.travelDate || "Not specified"}
                  </p>

                  <p>
                    Travelers: {booking.travelers || 1}
                  </p>

                  <p>
                    Total Amount: ৳{Number(booking.totalAmount || 0).toLocaleString("en-BD")}
                  </p>

                </div>

                <div className="border-t mt-5 pt-4 flex flex-wrap justify-between items-center gap-3">

                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      Payment Status
                    </p>

                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getPaymentStatus(booking.paymentSummary?.status)}`}>
                      {booking.paymentSummary?.status || "Unpaid"}
                    </span>
                  </div>

                  <Link
                    to={`/payment-instructions/${booking._id}`}
                    className="text-[#12304A] font-semibold underline"
                  >
                    View Payment Details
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

export default CustomerProfile;
