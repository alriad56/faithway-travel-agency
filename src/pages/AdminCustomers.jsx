
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const AdminCustomers = () => {
  const { user } = useContext(AuthContext);

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const token = await user.getIdToken();

      const response = await fetch(`${API_URL}/admin/customers`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("Failed to load customers");
      }

      const data = await response.json();
      setCustomers(data);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCustomers();
    }
  }, [user]);

  return (
    <div className="min-h-screen bg-gray-100 p-6 md:p-8">

      <h1 className="text-3xl font-bold text-[#12304A]">
        Customer Management
      </h1>

      <p className="text-gray-500 mt-2 mb-8">
        View and manage registered customer information.
      </p>

      {error && (
        <p className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
          {error}
        </p>
      )}

      <div className="bg-white rounded-xl shadow p-6">

        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold text-[#12304A]">
            All Customers ({customers.length})
          </h2>

          <button
            onClick={fetchCustomers}
            className="bg-[#12304A] text-white px-4 py-2 rounded-lg"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p>Loading customers...</p>
        ) : customers.length === 0 ? (
          <p className="text-gray-500">
            No registered customers found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="p-3">#</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Registration Date</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer, index) => (
                  <tr key={customer._id} className="border-b">
                    <td className="p-3">{index + 1}</td>
                    <td className="p-3">
                      {customer.name || "N/A"}
                    </td>
                    <td className="p-3">
                      {customer.email || "N/A"}
                    </td>
                    <td className="p-3">
                      {customer.phone || "N/A"}
                    </td>
                    <td className="p-3">
                      {customer.createdAt
                        ? new Date(customer.createdAt).toLocaleDateString()
                        : "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminCustomers;
