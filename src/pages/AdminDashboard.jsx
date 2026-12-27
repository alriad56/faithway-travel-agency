
import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const COLORS = ["#12304A", "#FF795B", "#FACC15", "#22C55E"];

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);

  const [stats, setStats] = useState({
    totalDestinations: 0,
    totalPackages: 0,
    totalBookings: 0
  });

  const [loading, setLoading] = useState(true);

  // Analytics states
  const [period, setPeriod] = useState("monthly");
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);

  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState("");

  // Format money
  const formatMoney = (amount) => {
    return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
  };

  // Fetch Dashboard Statistics
  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      try {
        const token = await user.getIdToken();

        const response = await fetch(`${API_URL}/admin/stats`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error("Failed to load dashboard statistics");
        }

        const data = await response.json();
        setStats(data);

      } catch (error) {
        console.log("Dashboard Stats Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();

    // Refresh every 30 seconds
    const interval = setInterval(fetchStats, 30000);

    return () => clearInterval(interval);

  }, [user]);

  // Fetch Analytics Report
  useEffect(() => {
    if (!user) return;

    const fetchAnalytics = async () => {
      setAnalyticsLoading(true);
      setAnalyticsError("");

      try {
        const token = await user.getIdToken();

        let url = `${API_URL}/admin/analytics?period=${period}&year=${year}`;

        if (period === "monthly") {
          url += `&month=${month}`;
        }

        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error("Failed to load analytics report");
        }

        const data = await response.json();
        setAnalytics(data);

      } catch (error) {
        console.log("Analytics Error:", error);
        setAnalyticsError("Unable to load analytics report.");
      } finally {
        setAnalyticsLoading(false);
      }
    };

    fetchAnalytics();

    // Refresh every 30 seconds
    const interval = setInterval(fetchAnalytics, 30000);

    return () => clearInterval(interval);

  }, [user, period, year, month]);

  // Pie Chart Data
  const bookingStatusData = analytics
    ? [
        {
          name: "Confirmed",
          value: analytics.summary.confirmedBookings || 0
        },
        {
          name: "Pending",
          value: analytics.summary.pendingBookings || 0
        },
        {
          name: "Rejected",
          value: analytics.summary.rejectedBookings || 0
        }
      ].filter((item) => item.value > 0)
    : [];

  // Popular Packages Chart Data
  const packageChartData = analytics
    ? analytics.popularPackages.map((item) => ({
        name: item._id || "Unknown",
        bookings: item.totalBookings || 0
      }))
    : [];

  // Popular Destinations Chart Data
  const destinationChartData = analytics
    ? analytics.popularDestinations.map((item) => ({
        name: item._id || "Unknown",
        bookings: item.totalBookings || 0
      }))
    : [];

  // Popular Hotels Chart Data
  const hotelChartData = analytics
    ? analytics.popularHotels.map((item) => ({
        name: item._id || "Unknown",
        bookings: item.totalBookings || 0
      }))
    : [];

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">

      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#12304A] text-white p-6 md:min-h-screen shrink-0">

        <h2 className="text-2xl font-bold mb-8">
          FaithWay Admin
        </h2>

        <nav className="space-y-3">

          <Link
            to="/admin"
            className="block bg-[#FF795B] p-3 rounded-lg"
          >
            Dashboard
          </Link>

          <Link
            to="/admin/destinations"
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Destinations
          </Link>

          <Link
            to="/admin/packages"
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Packages
          </Link>

          <Link
            to="/admin/hotels"
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Hotels
          </Link>

          <Link
            to="/admin/bookings"
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Bookings
          </Link>
          <Link
  to="/admin/payments"
  className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
>
  Payments
</Link>
          <Link
            to="/admin/customers"
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Customers
          </Link>

          <Link
            to="/admin/employees"
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Employees
          </Link>

        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 md:p-8">

        <h1 className="text-3xl font-bold text-[#12304A]">
          Dashboard Overview
        </h1>

        <p className="text-gray-500 mt-2">
          Welcome to FaithWay Admin Panel.
        </p>

        {/* Dashboard Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-gray-500">
              Total Destinations
            </h3>

            <p className="text-3xl font-bold mt-3">
              {loading ? "..." : stats.totalDestinations}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-gray-500">
              Total Packages
            </h3>

            <p className="text-3xl font-bold mt-3">
              {loading ? "..." : stats.totalPackages}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-gray-500">
              Total Bookings
            </h3>

            <p className="text-3xl font-bold mt-3">
              {loading ? "..." : stats.totalBookings}
            </p>
          </div>

        </div>

        {/* Analytics Section */}
        <section className="mt-12">

          <h2 className="text-2xl font-bold text-[#12304A]">
            Business Analytics Report
          </h2>

          <p className="text-gray-500 mt-2">
            Analyze your booking performance and business activities.
          </p>

          {/* Filters */}
          <div className="bg-white p-5 rounded-xl shadow mt-6 flex flex-wrap gap-5 items-end">

            <div>
              <label className="block text-sm font-medium mb-2">
                Report Type
              </label>

              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="border rounded-lg p-2 w-full"
              >
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Year
              </label>

              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="border rounded-lg p-2 w-full"
              >
                {Array.from(
                  { length: 7 },
                  (_, i) => new Date().getFullYear() - 5 + i
                ).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {period === "monthly" && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Month
                </label>

                <select
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  className="border rounded-lg p-2 w-full"
                >
                  {[
                    "January", "February", "March", "April",
                    "May", "June", "July", "August",
                    "September", "October", "November", "December"
                  ].map((name, index) => (
                    <option key={index} value={index + 1}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            )}

          </div>

          {/* Analytics Results */}
          <div className="mt-6">

            {analyticsLoading && !analytics ? (
              <p className="text-gray-500">
                Loading analytics report...
              </p>
            ) : analyticsError && !analytics ? (
              <p className="text-red-600">
                {analyticsError}
              </p>
            ) : analytics ? (
              <>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

                  <div className="bg-white p-5 rounded-xl shadow">
                    <p className="text-gray-500">Total Bookings</p>
                    <h3 className="text-2xl font-bold mt-2">
                      {analytics.summary.totalBookings}
                    </h3>
                  </div>

                  <div className="bg-white p-5 rounded-xl shadow">
                    <p className="text-gray-500">Confirmed Bookings</p>
                    <h3 className="text-2xl font-bold text-green-600 mt-2">
                      {analytics.summary.confirmedBookings}
                    </h3>
                  </div>

                  <div className="bg-white p-5 rounded-xl shadow">
                    <p className="text-gray-500">Pending Bookings</p>
                    <h3 className="text-2xl font-bold text-yellow-600 mt-2">
                      {analytics.summary.pendingBookings}
                    </h3>
                  </div>

                  <div className="bg-white p-5 rounded-xl shadow">
                    <p className="text-gray-500">Rejected Bookings</p>
                    <h3 className="text-2xl font-bold text-red-600 mt-2">
                      {analytics.summary.rejectedBookings}
                    </h3>
                  </div>

                  <div className="bg-white p-5 rounded-xl shadow">
                    <p className="text-gray-500">Confirmed Booking Value</p>
                    <h3 className="text-2xl font-bold mt-2">
                      {formatMoney(analytics.summary.confirmedBookingValue)}
                    </h3>
                  </div>

                  <div className="bg-white p-5 rounded-xl shadow">
                    <p className="text-gray-500">Average Booking Value</p>
                    <h3 className="text-2xl font-bold mt-2">
                      {formatMoney(analytics.summary.averageBookingValue)}
                    </h3>
                  </div>

                  <div className="bg-white p-5 rounded-xl shadow">
                    <p className="text-gray-500">Confirmed Travelers</p>
                    <h3 className="text-2xl font-bold mt-2">
                      {analytics.summary.totalTravelers}
                    </h3>
                  </div>

                </div>

                {/* Booking Trend - Line Chart */}
                <div className="bg-white p-6 rounded-xl shadow mt-8">

                  <div className="flex flex-wrap justify-between items-center gap-2 mb-5">
                    <div>
                      <h3 className="text-xl font-bold text-[#12304A]">
                        Booking Trend
                      </h3>

                      <p className="text-sm text-gray-500 mt-1">
                        {period === "monthly"
                          ? "Daily booking activity"
                          : "Monthly booking activity"}
                      </p>
                    </div>

                    <span className="text-sm text-gray-500">
                      {analyticsLoading ? "Updating..." : "Auto updates every 30 seconds"}
                    </span>
                  </div>

                  {analytics.trend.length === 0 ? (
                    <p className="text-gray-500 py-10 text-center">
                      No booking data available.
                    </p>
                  ) : (
                    <ResponsiveContainer width="100%" height={320}>
                      <LineChart
                        data={analytics.trend}
                        margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis
                          dataKey="_id"
                          tick={{ fontSize: 12 }}
                        />

                        <YAxis allowDecimals={false} />

                        <Tooltip />

                        <Legend />

                        <Line
                          type="monotone"
                          dataKey="totalBookings"
                          name="Total Bookings"
                          stroke="#12304A"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                          activeDot={{ r: 7 }}
                        />

                      </LineChart>
                    </ResponsiveContainer>
                  )}

                </div>

                {/* Booking Status Pie Chart */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">

                  <div className="bg-white p-6 rounded-xl shadow">

                    <h3 className="text-xl font-bold text-[#12304A] mb-2">
                      Booking Status Distribution
                    </h3>

                    <p className="text-sm text-gray-500 mb-4">
                      Confirmed, Pending and Rejected bookings.
                    </p>

                    {bookingStatusData.length === 0 ? (
                      <p className="text-gray-500 py-10 text-center">
                        No booking data available.
                      </p>
                    ) : (
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={bookingStatusData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            label={({ name, percent }) =>
                              `${name} ${(percent * 100).toFixed(0)}%`
                            }
                          >
                            {bookingStatusData.map((item, index) => (
                              <Cell
                                key={item.name}
                                fill={COLORS[index % COLORS.length]}
                              />
                            ))}
                          </Pie>

                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    )}

                  </div>

                  {/* Popular Packages Bar Chart */}
                  <div className="bg-white p-6 rounded-xl shadow">

                    <h3 className="text-xl font-bold text-[#12304A] mb-2">
                      Popular Packages
                    </h3>

                    <p className="text-sm text-gray-500 mb-4">
                      Top packages by confirmed bookings.
                    </p>

                    {packageChartData.length === 0 ? (
                      <p className="text-gray-500 py-10 text-center">
                        No package data available.
                      </p>
                    ) : (
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                          data={packageChartData}
                          margin={{ top: 10, right: 10, left: 0, bottom: 10 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />

                          <XAxis
                            dataKey="name"
                            tick={{ fontSize: 11 }}
                            interval={0}
                            angle={-15}
                            textAnchor="end"
                            height={65}
                          />

                          <YAxis allowDecimals={false} />

                          <Tooltip />

                          <Bar
                            dataKey="bookings"
                            name="Bookings"
                            fill="#FF795B"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}

                  </div>

                </div>

                {/* Popular Destinations and Hotels */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">

                  {/* Destinations */}
                  <div className="bg-white p-6 rounded-xl shadow">

                    <h3 className="text-xl font-bold text-[#12304A] mb-2">
                      Popular Destinations
                    </h3>

                    <p className="text-sm text-gray-500 mb-4">
                      Top destinations by confirmed bookings.
                    </p>

                    {destinationChartData.length === 0 ? (
                      <p className="text-gray-500 py-10 text-center">
                        No destination data available.
                      </p>
                    ) : (
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                          data={destinationChartData}
                          layout="vertical"
                          margin={{ top: 10, right: 20, left: 20, bottom: 10 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />

                          <XAxis type="number" allowDecimals={false} />

                          <YAxis
                            type="category"
                            dataKey="name"
                            width={100}
                            tick={{ fontSize: 11 }}
                          />

                          <Tooltip />

                          <Bar
                            dataKey="bookings"
                            name="Bookings"
                            fill="#12304A"
                            radius={[0, 6, 6, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}

                  </div>

                  {/* Hotels */}
                  <div className="bg-white p-6 rounded-xl shadow">

                    <h3 className="text-xl font-bold text-[#12304A] mb-2">
                      Popular Hotels
                    </h3>

                    <p className="text-sm text-gray-500 mb-4">
                      Top hotels by confirmed bookings.
                    </p>

                    {hotelChartData.length === 0 ? (
                      <p className="text-gray-500 py-10 text-center">
                        No hotel data available.
                      </p>
                    ) : (
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                          data={hotelChartData}
                          layout="vertical"
                          margin={{ top: 10, right: 20, left: 20, bottom: 10 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />

                          <XAxis type="number" allowDecimals={false} />

                          <YAxis
                            type="category"
                            dataKey="name"
                            width={120}
                            tick={{ fontSize: 10 }}
                          />

                          <Tooltip />

                          <Bar
                            dataKey="bookings"
                            name="Bookings"
                            fill="#22C55E"
                            radius={[0, 6, 6, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}

                  </div>

                </div>

                {/* Popular Packages Details */}
                <div className="bg-white p-6 rounded-xl shadow mt-8">

                  <h3 className="text-xl font-bold text-[#12304A] mb-4">
                    Package Performance Details
                  </h3>

                  {analytics.popularPackages.length === 0 ? (
                    <p className="text-gray-500">
                      No package data available.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-b text-gray-500 text-sm">
                            <th className="py-3 pr-4">Package</th>
                            <th className="py-3 pr-4">Bookings</th>
                            <th className="py-3">Confirmed Value</th>
                          </tr>
                        </thead>

                        <tbody>
                          {analytics.popularPackages.map((item, index) => (
                            <tr key={index} className="border-b last:border-0">
                              <td className="py-3 pr-4 font-medium">
                                {item._id || "Unknown Package"}
                              </td>

                              <td className="py-3 pr-4">
                                {item.totalBookings}
                              </td>

                              <td className="py-3">
                                {formatMoney(item.totalValue)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                </div>

              </>
            ) : null}

          </div>

        </section>

      </main>

    </div>
  );
};

export default AdminDashboard;
