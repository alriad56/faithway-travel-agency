
import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api";

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);

  const [stats, setStats] = useState({
    totalDestinations: 0,
    totalPackages: 0,
    totalBookings: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;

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
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  return (
    <div className="min-h-screen bg-gray-100 flex">

      {/* Sidebar */}
      <aside className="w-64 bg-[#12304A] text-white p-6">

        <h2 className="text-2xl font-bold mb-10">
          FaithWay Admin
        </h2>

        <nav className="space-y-4">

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
          <p className="p-3">Customers</p>
          <p className="p-3">Employees</p>

        </nav>

      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">

        <h1 className="text-3xl font-bold text-[#12304A]">
          Dashboard Overview
        </h1>

        <p className="text-gray-500 mt-2">
          Welcome to FaithWay Admin Panel.
        </p>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">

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

      </main>

    </div>
  );
};

export default AdminDashboard;
