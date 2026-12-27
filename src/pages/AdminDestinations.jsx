
import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const AdminDestinations = () => {
  const { user } = useContext(AuthContext);

  const isEmployee = window.location.pathname.startsWith("/employee");
  const basePath = isEmployee ? "/employee" : "/admin";

  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    country: "",
    category: "",
    shortDesc: "",
    description: ""
  });

  // Load all destinations
  const fetchDestinations = async () => {
    if (!user) return;

    try {
      setLoading(true);

      const token = await user.getIdToken();

      const response = await fetch(
        `${API_URL}/destinations/admin/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load destinations");
      }

      const data = await response.json();
      setDestinations(data);

    } catch (error) {
      console.log(error);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDestinations();
    }
  }, [user]);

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

    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: "",
      country: "",
      category: "",
      shortDesc: "",
      description: ""
    });

    setSelectedImage(null);
    setImagePreview("");
    setEditingId(null);
    setMessage("");
  };

  // Add or Update destination
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!user) {
      setMessage("Please login first");
      return;
    }

    if (!editingId && !selectedImage) {
      setMessage("Please select a destination image");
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
          `${API_URL}/upload/destination-image`,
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
          throw new Error(
            uploadData.message || "Image upload failed"
          );
        }

        imageUrl = uploadData.imageUrl;
      }

      const destinationData = {
        name: formData.name,
        country: formData.country,
        category: formData.category,
        shortDesc: formData.shortDesc,
        description: formData.description
      };

      if (imageUrl) {
        destinationData.image = imageUrl;
      }

      const url = editingId
        ? `${API_URL}/destinations/${editingId}`
        : `${API_URL}/destinations`;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(destinationData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Something went wrong"
        );
      }

      setMessage(
        editingId
          ? "Destination updated successfully!"
          : "Destination added successfully!"
      );

      resetForm();
      await fetchDestinations();

    } catch (error) {
      console.log(error);
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Edit destination
  const handleEdit = (destination) => {
    setEditingId(destination.id);

    setFormData({
      name: destination.name || "",
      country: destination.country || "",
      category: destination.category || "",
      shortDesc: destination.shortDesc || "",
      description: destination.description || ""
    });

    setSelectedImage(null);
    setImagePreview(destination.image || "");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Deactivate destination
  const handleDeactivate = async (id) => {
    const confirmDeactivate = window.confirm(
      "Are you sure you want to deactivate this destination? It will be hidden from the public website."
    );

    if (!confirmDeactivate) return;

    try {
      const token = await user.getIdToken();

      const response = await fetch(
        `${API_URL}/destinations/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to deactivate destination"
        );
      }

      setMessage("Destination deactivated successfully!");

      if (editingId === id) {
        resetForm();
      }

      await fetchDestinations();

    } catch (error) {
      console.log(error);
      setMessage(error.message);
    }
  };

  // Activate destination
  const handleActivate = async (id) => {
    try {
      const token = await user.getIdToken();

      const response = await fetch(
        `${API_URL}/destinations/${id}/activate`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to activate destination"
        );
      }

      setMessage("Destination activated successfully!");

      await fetchDestinations();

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
            className="block bg-[#FF795B] p-3 rounded-lg"
          >
            Destinations
          </Link>

          <Link
            to={`${basePath}/packages`}
            className="block p-3 rounded-lg hover:bg-[#FF795B] transition"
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
          Destination Management
        </h1>

        {/* Add / Edit Form */}
        <div className="bg-white shadow rounded-xl p-6 mb-10">

          <h2 className="text-xl font-semibold mb-5">
            {editingId ? "Edit Destination" : "Add New Destination"}
          </h2>

          {message && (
            <p className="mb-4 text-blue-600">
              {message}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="block font-medium mb-2">
                Destination Image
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
                  alt="Destination Preview"
                  className="mt-3 w-48 h-32 object-cover rounded-lg"
                />
              )}
            </div>

            <input
              type="text"
              name="name"
              placeholder="Destination Name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full border p-3 rounded"
            />

            <input
              type="text"
              name="country"
              placeholder="Country"
              value={formData.country}
              onChange={handleChange}
              required
              className="w-full border p-3 rounded"
            />

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="w-full border p-3 rounded"
            >
              <option value="">Select Category</option>
              <option value="Beach">Beach</option>
              <option value="Mountain">Mountain</option>
              <option value="Historical">Historical</option>
            </select>

            <input
              type="text"
              name="shortDesc"
              placeholder="Short Description"
              value={formData.shortDesc}
              onChange={handleChange}
              required
              className="w-full border p-3 rounded"
            />

            <textarea
              name="description"
              placeholder="Destination Description"
              value={formData.description}
              onChange={handleChange}
              required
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
                  ? "Update Destination"
                  : "Add Destination"}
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

        {/* Destination List */}
        <div>

          <h2 className="text-2xl font-bold mb-5">
            All Destinations
          </h2>

          {destinations.length === 0 ? (
            <p>No destinations found.</p>
          ) : (

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {destinations.map((destination) => (

                <div
                  key={destination.id}
                  className="border rounded-xl p-5 shadow-sm bg-white"
                >

                  {destination.image && (
                    <img
                      src={destination.image}
                      alt={destination.name}
                      className="w-full h-48 object-cover rounded-lg mb-4"
                    />
                  )}

                  <div className="flex justify-between items-start gap-3">

                    <h3 className="text-lg font-bold text-[#12304A]">
                      {destination.name}
                    </h3>

                    <span
                      className={
                        destination.status === "Inactive"
                          ? "text-red-600 font-semibold"
                          : "text-green-600 font-semibold"
                      }
                    >
                      {destination.status || "Active"}
                    </span>

                  </div>

                  <p className="mt-2">
                    Country: {destination.country}
                  </p>

                  <p>
                    Category: {destination.category}
                  </p>

                  <p className="text-gray-600 mt-2">
                    {destination.shortDesc}
                  </p>

                  <div className="flex gap-3 mt-5 flex-wrap">

                    <button
                      onClick={() => handleEdit(destination)}
                      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                      Edit
                    </button>

                    {(destination.status || "Active") === "Active" ? (
                      <button
                        onClick={() => handleDeactivate(destination.id)}
                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                      >
                        Deactivate
                      </button>
                    ) : (
                      <button
                        onClick={() => handleActivate(destination.id)}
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

export default AdminDestinations;
