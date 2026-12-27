
import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;
const AdminPackages = () => {
  const { user } = useContext(AuthContext);

  const isEmployee = window.location.pathname.startsWith("/employee");
  const basePath = isEmployee ? "/employee" : "/admin";

  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [hotels, setHotels] = useState([]);

  const [loading, setLoading] = useState(true);
  const [packagesLoading, setPackagesLoading] = useState(true);
  const [hotelLoading, setHotelLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    destinationId: "",
    hotelId: "",
    price: "",
    duration: "",
    maxTravelers: "20",
    description: "",
    facilities: "",
    itinerary: ""
  });

  // Load destinations
  const fetchDestinations = async () => {
    try {
      const response = await fetch(`${API_URL}/destinations`);

      if (!response.ok) {
        throw new Error("Failed to load destinations");
      }

      const data = await response.json();
      setDestinations(data);

    } catch (error) {
      console.log(error);
      setMessage("Failed to load destinations");
    } finally {
      setLoading(false);
    }
  };

  // Load all packages
  const fetchPackages = async () => {
    if (!user) return;

    try {
      setPackagesLoading(true);

      const token = await user.getIdToken();

      const response = await fetch(`${API_URL}/packages/admin/all`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("Failed to load packages");
      }

      const data = await response.json();
      setPackages(data);

    } catch (error) {
      console.log(error);
      setMessage("Failed to load packages");
    } finally {
      setPackagesLoading(false);
    }
  };

  // Initial loading
  useEffect(() => {
    fetchDestinations();
  }, []);

  useEffect(() => {
    if (user) {
      fetchPackages();
    }
  }, [user]);

  // Load hotels according to selected destination
  useEffect(() => {
    const fetchHotels = async () => {
      if (!formData.destinationId) {
        setHotels([]);
        setHotelLoading(false);
        return;
      }

      try {
        setHotelLoading(true);

        const response = await fetch(
          `${API_URL}/hotels?destinationId=${formData.destinationId}`
        );

        if (!response.ok) {
          throw new Error("Failed to load hotels");
        }

        const data = await response.json();
        setHotels(data);

      } catch (error) {
        console.log(error);
        setHotels([]);
        setMessage("Failed to load hotels");
      } finally {
        setHotelLoading(false);
      }
    };

    fetchHotels();
  }, [formData.destinationId]);

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB");
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setMessage("");
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "destinationId" ? { hotelId: "" } : {})
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: "",
      destinationId: "",
      hotelId: "",
      price: "",
      duration: "",
      maxTravelers: "20",
      description: "",
      facilities: "",
      itinerary: ""
    });

    setSelectedImage(null);
    setImagePreview("");
    setEditingId(null);
    setMessage("");
  };

  // Submit package
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!user) {
      setMessage("Please login first");
      return;
    }

    try {
      setSaving(true);

      const token = await user.getIdToken();

      let imageUrl = "";

      // Upload image to Cloudinary
      if (selectedImage) {
        const imageFormData = new FormData();
        imageFormData.append("image", selectedImage);

        const uploadResponse = await fetch(
          `${API_URL}/upload/package-image`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`
            },
            body: imageFormData
          }
        );

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(uploadData.message || "Image upload failed");
        }

        imageUrl = uploadData.imageUrl;
      }

      const packageData = {
        name: formData.name,
        destinationId: Number(formData.destinationId),
        hotelId: formData.hotelId || null,
        price: Number(formData.price),
        duration: formData.duration,
        maxTravelers: Number(formData.maxTravelers),
        description: formData.description,

        facilities: formData.facilities
          .split(",")
          .map((item) => item.trim())
          .filter((item) => item !== ""),

        itinerary: formData.itinerary
          .split("\n")
          .map((item, index) => ({
            day: index + 1,
            title: `Day ${index + 1}`,
            details: item.trim()
          }))
          .filter((item) => item.details !== "")
      };

      if (imageUrl) {
        packageData.image = imageUrl;
      }

      const url = editingId
        ? `${API_URL}/packages/${editingId}`
        : `${API_URL}/packages`;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(packageData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      setMessage(
        editingId
          ? "Package updated successfully!"
          : "Package added successfully!"
      );

      resetForm();
      await fetchPackages();

    } catch (error) {
      console.log(error);
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Edit package
  const handleEdit = (pkg) => {
    setEditingId(pkg.id);

    setFormData({
      name: pkg.name || "",
      destinationId: String(pkg.destinationId || ""),
      hotelId: pkg.hotelId ? String(pkg.hotelId) : "",
      price: String(pkg.price || ""),
      duration: pkg.duration || "",
      maxTravelers: String(pkg.maxTravelers || 20),
      description: pkg.description || "",
      facilities: Array.isArray(pkg.facilities)
        ? pkg.facilities.join(", ")
        : "",
      itinerary: Array.isArray(pkg.itinerary)
        ? pkg.itinerary.map((item) => item.details).join("\n")
        : ""
    });

    setSelectedImage(null);
    setImagePreview(pkg.image || "");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Deactivate package
  const handleDeactivate = async (id) => {
    const confirmDeactivate = window.confirm(
      "Are you sure you want to deactivate this package? It will be hidden from the public website."
    );

    if (!confirmDeactivate) return;

    try {
      const token = await user.getIdToken();

      const response = await fetch(`${API_URL}/packages/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to deactivate package");
      }

      setMessage("Package deactivated successfully!");

      if (editingId === id) {
        resetForm();
      }

      await fetchPackages();

    } catch (error) {
      console.log(error);
      setMessage(error.message);
    }
  };

  // Activate package
  const handleActivate = async (id) => {
    try {
      const token = await user.getIdToken();

      const response = await fetch(
        `${API_URL}/packages/${id}/activate`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to activate package");
      }

      setMessage("Package activated successfully!");
      await fetchPackages();

    } catch (error) {
      console.log(error);
      setMessage(error.message);
    }
  };

  if (loading) {
    return <p className="p-5">Loading destinations...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">

      {/* Sidebar */}
      <aside className="w-64 bg-[#12304A] text-white p-6 shrink-0">

        <h2 className="text-2xl font-bold mb-10">
          {isEmployee ? "FaithWay Employee" : "FaithWay Admin"}
        </h2>

        <nav className="space-y-4">

          <Link
            to={basePath}
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Dashboard
          </Link>

          <Link
            to={`${basePath}/destinations`}
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Destinations
          </Link>

          <Link
            to={`${basePath}/packages`}
            className="block bg-[#FF795B] p-3 rounded-lg"
          >
            Packages
          </Link>

          <Link
            to={`${basePath}/hotels`}
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Hotels
          </Link>

          <Link
            to={`${basePath}/bookings`}
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
          >
            Bookings
          </Link>

          {!isEmployee && (
            <Link
              to="/admin/employees"
              className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
            >
              Employees
            </Link>
          )}

        </nav>

      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-8">

        <h1 className="text-3xl font-bold mb-6 text-[#12304A]">
          Package Management
        </h1>

        {/* Add / Edit Form */}
        <div className="bg-white shadow rounded-xl p-6 mb-10">

          <h2 className="text-xl font-semibold mb-5">
            {editingId ? "Edit Package" : "Add New Package"}
          </h2>

          {message && (
            <p className="mb-4 text-blue-600">
              {message}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Package Image */}
            <div>
              <label className="block font-medium mb-2">
                Package Image
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full border p-3 rounded"
              />

              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Package Preview"
                  className="mt-3 w-48 h-32 object-cover rounded-lg"
                />
              )}
            </div>

            <input
              type="text"
              name="name"
              placeholder="Package Name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full border p-3 rounded"
            />

            {/* Destination Selection */}
            <div>
              <label className="block font-medium mb-2">
                Select Destination
              </label>

              <select
                name="destinationId"
                value={formData.destinationId}
                onChange={handleChange}
                required
                className="w-full border p-3 rounded"
              >
                <option value="">Select Destination</option>

                {destinations.map((destination) => (
                  <option
                    key={destination.id}
                    value={destination.id}
                  >
                    {destination.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Hotel Selection */}
            <div>
              <label className="block font-medium mb-2">
                Select Hotel (Optional)
              </label>

              <select
                name="hotelId"
                value={formData.hotelId}
                onChange={handleChange}
                disabled={!formData.destinationId || hotelLoading}
                className="w-full border p-3 rounded disabled:bg-gray-100"
              >
                <option value="">
                  {hotelLoading
                    ? "Loading hotels..."
                    : !formData.destinationId
                    ? "Select destination first"
                    : hotels.length === 0
                    ? "No hotels available"
                    : "No hotel selected"}
                </option>

                {hotels.map((hotel) => (
                  <option key={hotel.id} value={hotel.id}>
                    {hotel.name} - {hotel.location}
                  </option>
                ))}
              </select>

              <p className="text-sm text-gray-500 mt-2">
                Select a hotel associated with this destination.
              </p>
            </div>

            <input
              type="number"
              name="price"
              placeholder="Price"
              value={formData.price}
              onChange={handleChange}
              min="1"
              required
              className="w-full border p-3 rounded"
            />

            <input
              type="text"
              name="duration"
              placeholder="Duration (Example: 3 Days 2 Nights)"
              value={formData.duration}
              onChange={handleChange}
              required
              className="w-full border p-3 rounded"
            />

            <input
              type="number"
              name="maxTravelers"
              placeholder="Maximum Travelers"
              value={formData.maxTravelers}
              onChange={handleChange}
              min="1"
              className="w-full border p-3 rounded"
            />

            <textarea
              name="description"
              placeholder="Package Description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="4"
              className="w-full border p-3 rounded"
            />

            <textarea
              name="facilities"
              placeholder="Facilities (Separate with commas)"
              value={formData.facilities}
              onChange={handleChange}
              rows="3"
              className="w-full border p-3 rounded"
            />

            <textarea
              name="itinerary"
              placeholder="Itinerary (Write each day's plan on a new line)"
              value={formData.itinerary}
              onChange={handleChange}
              rows="5"
              className="w-full border p-3 rounded"
            />

            <div className="flex gap-3">

              <button
                type="submit"
                disabled={saving}
                className="bg-[#12304A] text-white px-6 py-3 rounded hover:bg-[#1c4669] disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Package"
                  : "Add Package"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-500 text-white px-6 py-3 rounded hover:bg-gray-600"
                >
                  Cancel Edit
                </button>
              )}

            </div>

          </form>
        </div>

        {/* Package List */}
        <div>

          <h2 className="text-2xl font-bold mb-5">
            All Packages
          </h2>

          {packagesLoading ? (
            <p>Loading packages...</p>
          ) : packages.length === 0 ? (
            <p>No packages found.</p>
          ) : (

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {packages.map((pkg) => (

                <div
                  key={pkg.id}
                  className="border rounded-xl p-5 shadow-sm bg-white"
                >

                  <div className="flex justify-between items-start gap-3">

                    <h3 className="text-lg font-bold text-[#12304A]">
                      {pkg.name}
                    </h3>

                    <span
                      className={
                        pkg.status === "Active"
                          ? "text-green-600 font-semibold"
                          : "text-red-600 font-semibold"
                      }
                    >
                      {pkg.status}
                    </span>

                  </div>

                  <p className="mt-2">
                    Destination: {pkg.destinationName}
                  </p>

                  <p>
                    Hotel: {pkg.hotelName || "No hotel selected"}
                  </p>

                  <p>
                    Duration: {pkg.duration}
                  </p>

                  <p>
                    Price: ৳{pkg.price}
                  </p>

                  <div className="flex gap-3 mt-5 flex-wrap">

                    <button
                      onClick={() => handleEdit(pkg)}
                      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                      Edit
                    </button>

                    {pkg.status === "Active" ? (
                      <button
                        onClick={() => handleDeactivate(pkg.id)}
                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                      >
                        Deactivate
                      </button>
                    ) : (
                      <button
                        onClick={() => handleActivate(pkg.id)}
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                      >
                        Activate
                      </button>
                    )}

                  </div>

                </div>

              ))}

            </div>

          )}

        </div>

      </main>

    </div>
  );
};

export default AdminPackages;
