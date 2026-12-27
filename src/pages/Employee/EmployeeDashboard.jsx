
import { Link } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";

const EmployeeDashboard = () => {
  const { dbUser } = useContext(AuthContext);

  return (
    <div className="min-h-screen bg-gray-100 flex">

      {/* Sidebar */}
      <aside className="w-64 bg-[#12304A] text-white p-6">

        <h2 className="text-2xl font-bold mb-10">
          FaithWay Employee
        </h2>

        <nav className="space-y-4">

          <Link
            to="/employee"
            className="block bg-[#FF795B] p-3 rounded-lg"
          >
            Dashboard
          </Link>

          <Link
            to="/employee/destinations"
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Destinations
          </Link>

          <Link
            to="/employee/packages"
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Packages
          </Link>

          <Link
            to="/employee/hotels"
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Hotels
          </Link>

          <Link
            to="/employee/bookings"
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Bookings
          </Link>

          <Link
  to="/employee/customers"
  className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
>
  Customers
</Link>

<Link
  to="/employee/payment-approvals"
  className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
>
  Payment Approvals
</Link>

        </nav>

      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">

        <h1 className="text-3xl font-bold text-[#12304A]">
          Employee Dashboard
        </h1>

        <p className="text-gray-500 mt-2">
          Welcome to FaithWay Employee Panel.
        </p>

        {/* Employee Information */}
        <div className="bg-white p-6 rounded-xl shadow mt-8">

          <h2 className="text-xl font-bold text-[#12304A] mb-4">
            Employee Information
          </h2>

          <p className="text-gray-600">
            Name: {dbUser?.name || "Employee"}
          </p>

          <p className="text-gray-600 mt-2">
            Email: {dbUser?.email || "Not available"}
          </p>

          <p className="text-gray-600 mt-2">
            Designation: {dbUser?.designation || "Employee"}
          </p>

          <p className="text-gray-600 mt-2">
            Status: {dbUser?.status || "Active"}
          </p>

        </div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">

          <Link
            to="/employee/bookings"
            className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition"
          >
            <h3 className="text-gray-500">
              Manage Bookings
            </h3>
            <p className="text-xl font-bold text-[#12304A] mt-3">
              View Bookings →
            </p>
          </Link>

          <Link
            to="/employee/destinations"
            className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition"
          >
            <h3 className="text-gray-500">
              Manage Destinations
            </h3>
            <p className="text-xl font-bold text-[#12304A] mt-3">
              View Destinations →
            </p>
          </Link>

          <Link
            to="/employee/packages"
            className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition"
          >
            <h3 className="text-gray-500">
              Manage Packages
            </h3>
            <p className="text-xl font-bold text-[#12304A] mt-3">
              View Packages →
            </p>
          </Link>

        </div>

      </main>

    </div>
  );
};

export default EmployeeDashboard;
