
import { Link } from "react-router-dom";

const AdminDashboard = () => {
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

          <p className="p-3">Destinations</p>

          <Link
            to="/admin/packages"
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Packages
          </Link>

          <p className="p-3">Bookings</p>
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
            <h3 className="text-gray-500">Total Destinations</h3>
            <p className="text-3xl font-bold mt-3">6</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-gray-500">Total Packages</h3>
            <p className="text-3xl font-bold mt-3">0</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-gray-500">Total Bookings</h3>
            <p className="text-3xl font-bold mt-3">0</p>
          </div>

        </div>

      </main>

    </div>
  );
};

export default AdminDashboard;
