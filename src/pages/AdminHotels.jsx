
import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const AdminHotels = () => {
  const { user } = useContext(AuthContext);

  const isEmployee = window.location.pathname.startsWith("/employee");
  const basePath = isEmployee ? "/employee" : "/admin";

  const [hotels, setHotels] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    destinationId: "",
    location: "",
    description: "",
    pricePerNight: "",
    facilities: ""
  });

  const fetchData = async () => {
    if (!user) return;

    try {
      setLoading(true);

      const token = await user.getIdToken();

      const [hotelResponse, destinationResponse] = await Promise.all([
        fetch(`${API_URL}/hotels/admin/all`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_URL}/destinations`)
      ]);

      if (!hotelResponse.ok) {
        throw new Error("Failed to load hotels");
      }

      if (!destinationResponse.ok) {
        throw new Error("Failed to load destinations");
      }

      const hotelData = await hotelResponse.json();
      const destinationData = await destinationResponse.json();

      setHotels(hotelData);
      setDestinations(destinationData);
    } catch (error) {
      console.log(error);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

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

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      destinationId: "",
      location: "",
      description: "",
      pricePerNight: "",
      facilities: ""
    });

    setSelectedImage(null);
    setImagePreview("");
    setEditingId(null);
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!user) {
      setMessage("Please login first");
      return;
    }

    if (!editingId && !selectedImage) {
      setMessage("Please select a hotel image");
      return;
    }

    try {
      setSaving(true);

      const token = await user.getIdToken();
      let imageUrl = "";

      if (selectedImage) {
        const imageFormData = new FormData();
        imageFormData.append("image", selectedImage);

        const uploadResponse = await fetch(
          `${API_URL}/upload/hotel-image`,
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

      const hotelData = {
        name: formData.name,
        destinationId: Number(formData.destinationId),
        location: formData.location,
        description: formData.description,
        pricePerNight: Number(formData.pricePerNight),
        facilities: formData.facilities
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      };

      if (imageUrl) {
        hotelData.image = imageUrl;
      }

      const url = editingId
        ? `${API_URL}/hotels/${editingId}`
        : `${API_URL}/hotels`;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(hotelData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      resetForm();

      setMessage(
        editingId
          ? "Hotel updated successfully!"
          : "Hotel added successfully!"
      );

      await fetchData();
    } catch (error) {
      console.log(error);
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (hotel) => {
    setEditingId(hotel.id);

    setFormData({
      name: hotel.name || "",
      destinationId: String(hotel.destinationId || ""),
      location: hotel.location || "",
      description: hotel.description || "",
      pricePerNight: String(hotel.pricePerNight || ""),
      facilities: Array.isArray(hotel.facilities)
        ? hotel.facilities.join(", ")
        : ""
    });

    setSelectedImage(null);
    setImagePreview(hotel.image || "");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const handleDeactivate = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this hotel?"
    );

    if (!confirmed) return;

    try {
      const token = await user.getIdToken();

      const response = await fetch(`${API_URL}/hotels/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to deactivate hotel");
      }

      if (editingId === id) resetForm();

      setMessage("Hotel deactivated successfully!");
      await fetchData();
    } catch (error) {
      console.log(error);
      setMessage(error.message);
    }
  };

  const handleActivate = async (id) => {
    try {
      const token = await user.getIdToken();

      const response = await fetch(
        `${API_URL}/hotels/${id}/activate`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to activate hotel");
      }

      setMessage("Hotel activated successfully!");
      await fetchData();
    } catch (error) {
      console.log(error);
      setMessage(error.message);
    }
  };

  const menuItems = [
    { name: "Dashboard", path: basePath },
    { name: "Destinations", path: `${basePath}/destinations` },
    { name: "Packages", path: `${basePath}/packages` },
    { name: "Hotels", path: `${basePath}/hotels` },
    { name: "Bookings", path: `${basePath}/bookings` },
    { name: "Customers", path: `${basePath}/customers` }
  ];

  if (!isEmployee) {
    menuItems.push({
      name: "Employees",
      path: "/admin/employees"
    });
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">

      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#12304A] text-white p-5">
        <h2 className="text-2xl font-bold mb-8">
          {isEmployee ? "Employee Panel" : "Admin Panel"}
        </h2>

        <nav className="space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`block px-4 py-3 rounded-lg transition ${
                item.name === "Hotels"
                  ? "bg-[#FF795B] text-white"
                  : "hover:bg-white/10"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 md:p-8">

        <h1 className="text-3xl font-bold mb-6 text-[#12304A]">
          Hotel Management
        </h1>

        {message && (
          <p className="mb-4 text-blue-600">{message}</p>
        )}

        {loading ? (
          <p>Loading hotels...</p>
        ) : (
          <>
            {/* Add / Edit Form */}
            <div className="bg-white shadow rounded-xl p-6 mb-10">

              <h2 className="text-xl font-semibold mb-5">
                {editingId ? "Edit Hotel" : "Add New Hotel"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">

                <div>
                  <label className="block font-medium mb-2">
                    Hotel Image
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
                      alt="Hotel Preview"
                      className="mt-3 w-48 h-32 object-cover rounded-lg"
                    />
                  )}
                </div>

                <input
                  type="text"
                  name="name"
                  placeholder="Hotel Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full border p-3 rounded"
                />

                <select
                  name="destinationId"
                  value={formData.destinationId}
                  onChange={handleChange}
                  required
                  className="w-full border p-3 rounded"
                >
                  <option value="">Select Destination</option>

                  {destinations.map((destination) => (
                    <option key={destination.id} value={destination.id}>
                      {destination.name}, {destination.country}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  name="location"
                  placeholder="Hotel Location / Address"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  className="w-full border p-3 rounded"
                />

                <input
                  type="number"
                  name="pricePerNight"
                  placeholder="Price Per Night (BDT)"
                  value={formData.pricePerNight}
                  onChange={handleChange}
                  min="1"
                  required
                  className="w-full border p-3 rounded"
                />

                <input
                  type="text"
                  name="facilities"
                  placeholder="Facilities (Wi-Fi, Pool, Restaurant)"
                  value={formData.facilities}
                  onChange={handleChange}
                  className="w-full border p-3 rounded"
                />

                <textarea
                  name="description"
                  placeholder="Hotel Description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows="5"
                  className="w-full border p-3 rounded"
                />

                <div className="flex gap-3 flex-wrap">
                  <button
                    type="submit"
                    disabled={saving || destinations.length === 0}
                    className="bg-[#12304A] text-white px-6 py-3 rounded hover:bg-[#1c4669] disabled:opacity-50"
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                      ? "Update Hotel"
                      : "Add Hotel"}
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

                {destinations.length === 0 && (
                  <p className="text-red-600">
                    No active destinations available. Please add or activate a destination first.
                  </p>
                )}
              </form>
            </div>

            {/* Hotel List */}
            <div>
              <h2 className="text-2xl font-bold mb-5">
                All Hotels
              </h2>

              {hotels.length === 0 ? (
                <p>No hotels found.</p>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {hotels.map((hotel) => (
                    <div
                      key={hotel.id}
                      className="border rounded-xl p-5 shadow-sm bg-white"
                    >
                      {hotel.image && (
                        <img
                          src={hotel.image}
                          alt={hotel.name}
                          className="w-full h-48 object-cover rounded-lg mb-4"
                        />
                      )}

                      <div className="flex justify-between items-start gap-3">
                        <h3 className="text-lg font-bold text-[#12304A]">
                          {hotel.name}
                        </h3>

                        <span
                          className={
                            hotel.status === "Inactive"
                              ? "text-red-600 font-semibold"
                              : "text-green-600 font-semibold"
                          }
                        >
                          {hotel.status || "Active"}
                        </span>
                      </div>

                      <p className="mt-2">
                        Destination: {hotel.destinationName}
                      </p>

                      <p>Location: {hotel.location}</p>

                      <p>Price Per Night: ৳{hotel.pricePerNight}</p>

                      <p className="text-gray-600 mt-2">
                        {hotel.description}
                      </p>

                      <p className="text-gray-600 mt-2">
                        Facilities:{" "}
                        {Array.isArray(hotel.facilities)
                          ? hotel.facilities.join(", ")
                          : "N/A"}
                      </p>

                      <div className="flex gap-3 mt-5 flex-wrap">
                        <button
                          onClick={() => handleEdit(hotel)}
                          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                          Edit
                        </button>

                        {(hotel.status || "Active") === "Active" ? (
                          <button
                            onClick={() => handleDeactivate(hotel.id)}
                            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            onClick={() => handleActivate(hotel.id)}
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
          </>
        )}
      </main>
    </div>
  );
};

export default AdminHotels;
