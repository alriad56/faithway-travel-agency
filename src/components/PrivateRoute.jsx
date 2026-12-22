
import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const PrivateRoute = ({ children, allowedRoles }) => {
  const { user, dbUser, loading } = useContext(AuthContext);

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!dbUser) {
    return <p>Loading user information...</p>;
  }

  // Check user role
  if (!allowedRoles.includes(dbUser.role)) {
    return <Navigate to="/" replace />;
  }

  // Employee approval check
  if (
    dbUser.role === "employee" &&
    dbUser.status !== "active"
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-white shadow-lg rounded-xl p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold mb-3">
            Account Pending Approval
          </h2>

          <p className="text-gray-600">
            Your employee account is waiting for admin approval.
            Please contact the administrator.
          </p>
        </div>
      </div>
    );
  }

  return children;
};

export default PrivateRoute;
