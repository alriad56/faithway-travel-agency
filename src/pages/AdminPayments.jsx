
import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const AdminPayments = () => {
  const { user } = useContext(AuthContext);

  // Detect whether the current user is an Employee or Admin
  const isEmployee = window.location.pathname.startsWith("/employee");
  const basePath = isEmployee ? "/employee" : "/admin";

  const [payments, setPayments] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  // Sidebar menu
  const menuItems = isEmployee
    ? [
        { name: "Dashboard", path: "/employee" },
        { name: "Destinations", path: "/employee/destinations" },
        { name: "Packages", path: "/employee/packages" },
        { name: "Hotels", path: "/employee/hotels" },
        { name: "Bookings", path: "/employee/bookings" },
        { name: "Payments", path: "/employee/payments" },
        { name: "Customers", path: "/employee/customers" }
      ]
    : [
        { name: "Dashboard", path: "/admin" },
        { name: "Destinations", path: "/admin/destinations" },
        { name: "Packages", path: "/admin/packages" },
        { name: "Hotels", path: "/admin/hotels" },
        { name: "Bookings", path: "/admin/bookings" },
        { name: "Payments", path: "/admin/payments" },
        { name: "Customers", path: "/admin/customers" },
        { name: "Employees", path: "/admin/employees" }
      ];

  // Fetch payments and bookings
  const fetchPayments = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError("");

      const token = await user.getIdToken();

      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [paymentResponse, bookingResponse] = await Promise.all([
        fetch(`${API_URL}/admin/payments`, { headers }),
        fetch(`${API_URL}/admin/bookings`, { headers })
      ]);

      if (!paymentResponse.ok || !bookingResponse.ok) {
        throw new Error("Failed to load payment information");
      }

      const paymentData = await paymentResponse.json();
      const bookingData = await bookingResponse.json();

      setPayments(paymentData);
      setBookings(bookingData);

    } catch (error) {
      console.error("Payment Fetch Error:", error);
      setError("Could not load payments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [user]);

  // Find booking information for a payment
  const getBooking = (payment) => {
    return bookings.find(
      (booking) => booking._id === payment.bookingId
    );
  };

  // Approve or Reject payment
  const updatePayment = async (paymentId, action) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${action} this payment?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(paymentId);

      const token = await user.getIdToken();

      const response = await fetch(
        `${API_URL}/admin/payments/${paymentId}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Payment update failed");
      }

      alert(data.message);

      await fetchPayments();

    } catch (error) {
      console.error("Payment Update Error:", error);
      alert(error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // Payment status style
  const getStatusStyle = (status) => {
    if (status === "Approved") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Rejected") {
      return "bg-red-100 text-red-700";
    }

    return "bg-yellow-100 text-yellow-700";
  };

  // Format money
  const formatMoney = (amount) => {
    return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
  };

  const pendingPayments = payments.filter(
    (payment) => payment.status === "Submitted"
  ).length;

  const approvedPayments = payments.filter(
    (payment) => payment.status === "Approved"
  ).length;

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
                item.name === "Payments"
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
      <main className="flex-1 min-w-0 p-5 md:p-8">

        <h1 className="text-3xl font-bold text-[#12304A]">
          Payment Management
        </h1>

        <p className="text-gray-500 mt-2">
          Review customer payments and verify transactions.
        </p>

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-8">

          <div className="bg-white p-6 rounded-xl shadow">
            <p className="text-gray-500">Total Payments</p>
            <h2 className="text-3xl font-bold mt-2">
              {loading ? "..." : payments.length}
            </h2>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <p className="text-gray-500">Pending Verification</p>
            <h2 className="text-3xl font-bold text-yellow-600 mt-2">
              {loading ? "..." : pendingPayments}
            </h2>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <p className="text-gray-500">Approved Payments</p>
            <h2 className="text-3xl font-bold text-green-600 mt-2">
              {loading ? "..." : approvedPayments}
            </h2>
          </div>

        </div>

        {/* Payments Table */}
        <div className="mt-8 bg-white rounded-xl shadow p-6">

          <div className="flex justify-between items-center mb-6 gap-3 flex-wrap">

            <h2 className="text-xl font-bold text-[#12304A]">
              All Payments ({payments.length})
            </h2>

            <button
              onClick={fetchPayments}
              disabled={loading}
              className="bg-[#12304A] text-white px-4 py-2 rounded-lg hover:bg-[#FF795B] transition disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>

          </div>

          {loading ? (
            <p className="text-center py-10">
              Loading payments...
            </p>
          ) : error ? (
            <div className="text-center py-10">
              <p className="text-red-500 mb-4">{error}</p>

              <button
                onClick={fetchPayments}
                className="bg-[#12304A] text-white px-4 py-2 rounded-lg"
              >
                Try Again
              </button>
            </div>
          ) : payments.length === 0 ? (
            <p className="text-center text-gray-500 py-10">
              No payments submitted yet.
            </p>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full text-left border-collapse">

                <thead>
                  <tr className="bg-gray-100 text-gray-600">
                    <th className="p-4">Customer</th>
                    <th className="p-4">Booking</th>
                    <th className="p-4">Payment Type</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">TrxID</th>
                    <th className="p-4">Sender</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((payment) => {
                    const booking = getBooking(payment);

                    return (
                      <tr
                        key={payment._id}
                        className="border-b hover:bg-gray-50"
                      >

                        {/* Customer */}
                        <td className="p-4">
                          <p className="font-semibold">
                            {booking?.customer?.name || "Unknown"}
                          </p>

                          <p className="text-sm text-gray-500">
                            {booking?.customer?.email || payment.customerUid}
                          </p>

                          <p className="text-sm text-gray-500">
                            {booking?.customer?.phone || ""}
                          </p>
                        </td>

                        {/* Booking */}
                        <td className="p-4">
                          <p className="font-semibold">
                            {booking?.packageName || "Unknown Package"}
                          </p>

                          <p className="text-sm text-gray-500">
                            {booking?.destinationName || ""}
                          </p>

                          <p className="text-xs text-gray-400 mt-1">
                            ID: {payment.bookingId}
                          </p>
                        </td>

                        {/* Payment Type */}
                        <td className="p-4 capitalize">
                          {payment.paymentType}
                        </td>

                        {/* Amount */}
                        <td className="p-4 font-semibold whitespace-nowrap">
                          {formatMoney(payment.amount)}
                        </td>

                        {/* Transaction ID */}
                        <td className="p-4 font-semibold">
                          {payment.trxId}
                        </td>

                        {/* Sender */}
                        <td className="p-4 whitespace-nowrap">
                          ****{payment.senderLastTwoDigits}
                        </td>

                        {/* Status */}
                        <td className="p-4">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusStyle(payment.status)}`}
                          >
                            {payment.status}
                          </span>
                        </td>

                        {/* Action */}
                        <td className="p-4">

                          {payment.status === "Submitted" ? (
                            <div className="flex flex-col gap-2">

                              <button
                                onClick={() =>
                                  updatePayment(payment._id, "approve")
                                }
                                disabled={updatingId === payment._id}
                                className="bg-green-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-green-700 disabled:opacity-50"
                              >
                                {updatingId === payment._id
                                  ? "Updating..."
                                  : "Approve"}
                              </button>

                              <button
                                onClick={() =>
                                  updatePayment(payment._id, "reject")
                                }
                                disabled={updatingId === payment._id}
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
                    );
                  })}
                </tbody>

              </table>

            </div>
          )}

        </div>

      </main>
    </div>
  );
};

export default AdminPayments;
