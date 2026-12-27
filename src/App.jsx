
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminDestinations from "./pages/AdminDestinations";
import Home from './pages/Home';
import Destinations from './pages/Destinations';
import Packages from './pages/Packages';
import PackageDetails from './pages/PackageDetails';
import Booking from './pages/Booking';
import About from './pages/About';
import Contact from './pages/Contact';
import DestinationsDetails from './pages/DestinationsDetails';
import Login from './pages/Login';
import Registration from "./pages/Registration";
import AuthProvider from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";

import AdminDashboard from "./pages/AdminDashboard";
import AdminPackages from "./pages/AdminPackages";
import AdminHotels from "./pages/AdminHotels";
import AdminBookings from "./pages/AdminBookings";
import AdminEmployees from "./pages/AdminEmployees";
import AdminCustomers from "./pages/AdminCustomers";
import PaymentInstructions from "./pages/PaymentInstructions";
import AdminPayments from "./pages/AdminPayments";
import CustomerProfile from "./pages/CustomerProfile";
// Employee Dashboard
import EmployeeDashboard from "./pages/Employee/EmployeeDashboard";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Navbar />

          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/destinations" element={<Destinations />} />
              <Route path="/destinations/:id" element={<DestinationsDetails />} />
              <Route path="/packages" element={<Packages />} />
              <Route path="/packages/:id" element={<PackageDetails />} />
              <Route path="/booking" element={<Booking />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Registration />} />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <PrivateRoute allowedRoles={["admin"]}>
                    <AdminDashboard />
                  </PrivateRoute>
                }
              />

              <Route
                path="/admin/packages"
                element={
                  <PrivateRoute allowedRoles={["admin"]}>
                    <AdminPackages />
                  </PrivateRoute>
                }
              />

              <Route
                path="/admin/destinations"
                element={
                  <PrivateRoute allowedRoles={["admin"]}>
                    <AdminDestinations />
                  </PrivateRoute>
                }
              />

              <Route
                path="/admin/hotels"
                element={
                  <PrivateRoute allowedRoles={["admin"]}>
                    <AdminHotels />
                  </PrivateRoute>
                }
              />

              <Route
                path="/admin/bookings"
                element={
                  <PrivateRoute allowedRoles={["admin"]}>
                    <AdminBookings />
                  </PrivateRoute>
                }
              />

              <Route
                path="/admin/employees"
                element={
                  <PrivateRoute allowedRoles={["admin"]}>
                    <AdminEmployees />
                  </PrivateRoute>
                }
              />

              {/* Employee Route */}
              <Route
                path="/employee"
                element={
                  <PrivateRoute allowedRoles={["employee"]}>
                    <EmployeeDashboard />
                  </PrivateRoute>
                }
              />
              {/* Customer Profile Route */}
<Route
  path="/profile"
  element={
    <PrivateRoute allowedRoles={["customer"]}>
      <CustomerProfile />
    </PrivateRoute>
  }
/>
    <Route
  path="/employee/destinations"
  element={
    <PrivateRoute allowedRoles={["employee"]}>
      <AdminDestinations />
    </PrivateRoute>
  }
/>
<Route
  path="/employee/packages"
  element={
    <PrivateRoute allowedRoles={["employee"]}>
      <AdminPackages />
    </PrivateRoute>
  }
/>
<Route
  path="/employee/hotels"
  element={
    <PrivateRoute allowedRoles={["employee"]}>
      <AdminHotels />
    </PrivateRoute>
  }
/>
<Route
  path="/employee/bookings"
  element={
    <PrivateRoute allowedRoles={["employee"]}>
      <AdminBookings />
    </PrivateRoute>
  }
/>
<Route
  path="/admin/customers"
  element={
    <PrivateRoute allowedRoles={["admin"]}>
      <AdminCustomers />
    </PrivateRoute>
  }
/>

<Route
  path="/employee/customers"
  element={
    <PrivateRoute allowedRoles={["employee"]}>
      <AdminCustomers />
    </PrivateRoute>
  }
/>
<Route
  path="/payment-instructions/:bookingId"
  element={
    <PrivateRoute allowedRoles={["customer"]}>
      <PaymentInstructions />
    </PrivateRoute>
  }
/>
<Route
  path="/admin/payments"
  element={
    <PrivateRoute allowedRoles={["admin"]}>
      <AdminPayments />
    </PrivateRoute>
  }
/>
<Route
  path="/admin/payments"
  element={
    <PrivateRoute allowedRoles={["admin"]}>
      <AdminPayments />
    </PrivateRoute>
  }
/>

<Route
  path="/employee/payment-approvals"
  element={
    <PrivateRoute allowedRoles={["employee"]}>
      <AdminPayments />
    </PrivateRoute>
  }
/>
            </Routes>
          </main>

          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
