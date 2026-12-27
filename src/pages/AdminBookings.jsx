
import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const AdminBookings = () => {
  const { user } = useContext(AuthContext);

  const isEmployee = window.location.pathname.startsWith("/employee");
  const basePath = isEmployee ? "/employee" : "/admin";

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError("");

      const token = await user.getIdToken();

      const response = await fetch(`${API_URL}/admin/bookings`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("Failed to load bookings");
      }

      const data = await response.json();
      setBookings(data);

    } catch (error) {
      console.error(error);
      setError("Could not load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user]);

  const updateStatus = async (id, status) => {
    const action = status === "Confirmed" ? "confirm" : "reject";

    const isConfirmed = window.confirm(
      `Are you sure you want to ${action} this booking?`
    );

    if (!isConfirmed) return;

    try {
      setUpdatingId(id);

      const token = await user.getIdToken();

      const response = await fetch(
        `${API_URL}/admin/bookings/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update booking");
      }

      alert(data.message);
      await fetchBookings();

    } catch (error) {
      console.error(error);
      alert(error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusStyle = (status) => {
    if (status === "Confirmed") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Rejected") {
      return "bg-red-100 text-red-700";
    }

    return "bg-yellow-100 text-yellow-700";
  };

  const menuItems = [
    { name: "Dashboard", path: basePath },
    { name: "Destinations", path: `${basePath}/destinations` },
    { name: "Packages", path: `${basePath}/packages` },
    { name: "Hotels", path: `${basePath}/hotels` },
    { name: "Bookings", path: `${basePath}/bookings` },
    { name: "Customers", path: `${basePath}/customers` }
  ];

  if (!isEmployee) {
    menuItems.push({
      name: "Employees",
      path: "/admin/employees"
    });
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">

      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#12304A] text-white p-6 shrink-0">

        <h2 className="text-2xl font-bold mb-8">
          {isEmployee ? "FaithWay Employee" : "FaithWay Admin"}
        </h2>

        <nav className="space-y-3">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`block p-3 rounded-lg transition ${
                item.name === "Bookings"
                  ? "bg-[#FF795B]"
                  : "hover:bg-[#FF795B]"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </nav>

      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 md:p-8 min-w-0">

        <h1 className="text-3xl font-bold text-[#12304A]">
          Booking Management
        </h1>

        <p className="text-gray-500 mt-2">
          Manage customer bookings and confirm reservations.
        </p>

        <div className="mt-8 bg-white rounded-xl shadow p-6">

          <div className="flex justify-between items-center mb-6 gap-3 flex-wrap">

            <h2 className="text-xl font-bold text-[#12304A]">
              All Bookings ({bookings.length})
            </h2>

            <button
              onClick={fetchBookings}
              className="bg-[#12304A] text-white px-4 py-2 rounded-lg hover:bg-[#FF795B] transition"
            >
              Refresh
            </button>

          </div>

          {loading ? (
            <p className="text-center py-10">
              Loading bookings...
            </p>
          ) : error ? (
            <div className="text-center py-10">
              <p className="text-red-500 mb-4">{error}</p>

              <button
                onClick={fetchBookings}
                className="bg-[#12304A] text-white px-4 py-2 rounded-lg"
              >
                Try Again
              </button>
            </div>
          ) : bookings.length === 0 ? (
            <p className="text-center text-gray-500 py-10">
              No bookings found.
            </p>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full text-left border-collapse">

                <thead>
                  <tr className="bg-gray-100 text-gray-600">
                    <th className="p-4">Customer</th>
                    <th className="p-4">Package</th>
                    <th className="p-4">Travel Date</th>
                    <th className="p-4">Travelers</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {bookings.map((booking) => (
                    <tr
                      key={booking._id}
                      className="border-b hover:bg-gray-50"
                    >

                      <td className="p-4">
                        <p className="font-semibold">
                          {booking.customer?.name}
                        </p>

                        <p className="text-sm text-gray-500">
                          {booking.customer?.email}
                        </p>

                        <p className="text-sm text-gray-500">
                          {booking.customer?.phone}
                        </p>
                      </td>

                      <td className="p-4">
                        <p className="font-semibold">
                          {booking.packageName}
                        </p>

                        <p className="text-sm text-gray-500">
                          {booking.destinationName}
                        </p>

                        <p className="text-sm text-gray-500">
                          Hotel: {booking.hotelName || "Not selected"}
                        </p>
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        {booking.travelDate}
                      </td>

                      <td className="p-4">
                        {booking.travelers}
                      </td>

                      <td className="p-4 font-semibold whitespace-nowrap">
                        ৳{Number(booking.totalAmount).toLocaleString("en-BD")}
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusStyle(booking.status)}`}
                        >
                          {booking.status}
                        </span>
                      </td>

                      <td className="p-4">
                        {booking.status === "Pending" ? (
                          <div className="flex flex-col gap-2">

                            <button
                              onClick={() =>
                                updateStatus(booking._id, "Confirmed")
                              }
                              disabled={updatingId === booking._id}
                              className="bg-green-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-green-700 disabled:opacity-50"
                            >
                              {updatingId === booking._id
                                ? "Updating..."
                                : "Confirm"}
                            </button>

                            <button
                              onClick={() =>
                                updateStatus(booking._id, "Rejected")
                              }
                              disabled={updatingId === booking._id}
                              className="bg-red-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-red-700 disabled:opacity-50"
                            >
                              Reject
                            </button>

                          </div>
                        ) : (
                          <span className="text-gray-500 text-sm">
                            No action available
                          </span>
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

        </div>

      </main>
    </div>
  );
};

export default AdminBookings;
