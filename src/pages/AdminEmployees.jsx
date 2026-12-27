
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const AdminEmployees = () => {
  const { user } = useContext(AuthContext);

  const [employees, setEmployees] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = async () => {
    return await user.getIdToken();
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const [employeeResponse, customerResponse] = await Promise.all([
        fetch(`${API_URL}/admin/employees`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }),

        fetch(`${API_URL}/admin/customers`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
      ]);

      if (!employeeResponse.ok || !customerResponse.ok) {
        throw new Error("Failed to load employee information");
      }

      const employeeData = await employeeResponse.json();
      const customerData = await customerResponse.json();

      setEmployees(employeeData);
      setCustomers(customerData);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  // Promote Customer to Employee
  const promoteEmployee = async (customerId) => {
    const confirmed = window.confirm(
      "Are you sure you want to promote this customer to employee?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/admin/employees/${customerId}/promote`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to promote customer");
      }

      setSuccess(data.message);

      await fetchData();

    } catch (error) {
      setError(error.message);
    }
  };

  // Deactivate Employee
  const deactivateEmployee = async (employeeId) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this employee?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/admin/employees/${employeeId}/deactivate`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to deactivate employee");
      }

      setSuccess(data.message);

      await fetchData();

    } catch (error) {
      setError(error.message);
    }
  };
// Activate Employee
const activateEmployee = async (employeeId) => {
  const confirmed = window.confirm(
    "Are you sure you want to activate this employee?"
  );

  if (!confirmed) return;

  try {
    setError("");
    setSuccess("");

    const token = await getToken();

    const response = await fetch(
      `${API_URL}/admin/employees/${employeeId}/activate`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to activate employee");
    }

    setSuccess(data.message);

    await fetchData();

  } catch (error) {
    setError(error.message);
  }
};
  return (
    <div className="min-h-screen bg-gray-100 p-6 md:p-8">

      <h1 className="text-3xl font-bold text-[#12304A]">
        Employee Management
      </h1>

      <p className="text-gray-500 mt-2 mb-8">
        Manage employees and promote registered customers.
      </p>

      {error && (
        <p className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
          {error}
        </p>
      )}

      {success && (
        <p className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">
          {success}
        </p>
      )}

      {/* Employee List */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">

        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold text-[#12304A]">
            All Employees ({employees.length})
          </h2>

          <button
            onClick={fetchData}
            className="bg-[#12304A] text-white px-4 py-2 rounded-lg"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p>Loading employees...</p>
        ) : employees.length === 0 ? (
          <p className="text-gray-500">No employees found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Designation</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((employee) => (
                  <tr key={employee._id} className="border-b">
                    <td className="p-3">
                      {employee.name || "N/A"}
                    </td>

                    <td className="p-3">
                      {employee.email}
                    </td>

                    <td className="p-3">
                      {employee.phone || "N/A"}
                    </td>

                    <td className="p-3">
                      {employee.designation || "Employee"}
                    </td>

                    <td className="p-3">
                      <span className={
                        employee.status === "active"
                          ? "text-green-600 font-semibold"
                          : "text-red-600 font-semibold"
                      }>
                        {employee.status || "inactive"}
                      </span>
                    </td>

                    <td className="p-3">
                    {employee.status === "active" ? (
                            <button
                              onClick={() => deactivateEmployee(employee._id)}
                              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                            >
                              Deactivate
                            </button>
                          ) : (
                            <button
                              onClick={() => activateEmployee(employee._id)}
                              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                            >
                              Activate
                            </button>
                          )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer List */}
      <div className="bg-white rounded-xl shadow p-6">

        <h2 className="text-xl font-bold text-[#12304A] mb-5">
          Registered Customers ({customers.length})
        </h2>

        {loading ? (
          <p>Loading customers...</p>
        ) : customers.length === 0 ? (
          <p className="text-gray-500">
            No registered customers available.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr key={customer._id} className="border-b">
                    <td className="p-3">
                      {customer.name || "N/A"}
                    </td>

                    <td className="p-3">
                      {customer.email}
                    </td>

                    <td className="p-3">
                      {customer.phone || "N/A"}
                    </td>

                    <td className="p-3">
                      <button
                        onClick={() => promoteEmployee(customer._id)}
                        className="bg-[#FF795B] text-white px-4 py-2 rounded-lg hover:opacity-90"
                      >
                        Promote to Employee
                      </button>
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

export default AdminEmployees;
