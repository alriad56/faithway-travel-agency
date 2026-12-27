
import { useEffect, useState, useContext } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const Booking = () => {
  const { user } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const packageId = searchParams.get("package");
  const existingDraftId = searchParams.get("draft");

  const [pkg, setPkg] = useState(null);
  const [hotels, setHotels] = useState([]);

  const [loading, setLoading] = useState(true);
  const [hotelLoading, setHotelLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [draftId, setDraftId] = useState("");
  const [draftReady, setDraftReady] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    name: user?.displayName || "",
    email: user?.email || "",
    phone: "",
    travelDate: "",
    travelers: "1",
    hotelId: "",
    paymentPlan: "advance"
  });

  // Load package details
  useEffect(() => {
    const fetchPackage = async () => {
      try {
        if (!packageId) {
          throw new Error("No package selected");
        }

        const response = await fetch(
          `${API_URL}/packages/${packageId}`
        );

        if (!response.ok) {
          throw new Error("Package not found");
        }

        const data = await response.json();
        setPkg(data);

      } catch (error) {
        console.log(error);
        setMessage(error.message);

      } finally {
        setLoading(false);
      }
    };

    fetchPackage();
  }, [packageId]);

  // Update customer information from Firebase
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.displayName || prev.name,
        email: user.email || prev.email
      }));
    }
  }, [user]);

  // Create a new draft or load an existing draft
  useEffect(() => {
    const setupDraft = async () => {
      if (!pkg || !user) return;

      try {
        setDraftReady(false);
        setSaveStatus("");

        const token = await user.getIdToken();

        // Resume an existing draft
        if (existingDraftId) {
          const response = await fetch(
            `${API_URL}/bookings/drafts/${existingDraftId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || "Could not load draft");
          }

          const draft = data.draft || data;

          setDraftId(String(draft._id || existingDraftId));

          setFormData({
            name: draft.customer?.name || user.displayName || "",
            email: draft.customer?.email || user.email || "",
            phone: draft.customer?.phone || "",
            travelDate: draft.travelDate || "",
            travelers: String(draft.travelers || 1),
            hotelId: draft.hotelId ? String(draft.hotelId) : "",
            paymentPlan: draft.paymentPlan || "advance"
          });

        } else {
          // Create a new draft
          const response = await fetch(
            `${API_URL}/bookings/drafts`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
              },
              body: JSON.stringify({
                packageId: pkg.id
              })
            }
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || "Could not create draft");
          }

          const newDraftId =
            data.draftId ||
            data.bookingId ||
            data.draft?._id ||
            data._id;

          if (!newDraftId) {
            throw new Error("Draft ID was not returned by the server");
          }

          setDraftId(String(newDraftId));
        }

        setDraftReady(true);

      } catch (error) {
        console.log(error);
        setMessage(error.message);
        setSaveStatus("Draft could not be loaded or created");
      }
    };

    setupDraft();
  }, [pkg, user, existingDraftId]);

  // Load hotels for selected destination
  useEffect(() => {
    const fetchHotels = async () => {
      if (!pkg?.destinationId) return;

      try {
        setHotelLoading(true);

        const response = await fetch(
          `${API_URL}/hotels?destinationId=${pkg.destinationId}`
        );

        if (!response.ok) {
          throw new Error("Failed to load hotels");
        }

        const data = await response.json();
        setHotels(data);

      } catch (error) {
        console.log(error);
        setHotels([]);

      } finally {
        setHotelLoading(false);
      }
    };

    fetchHotels();
  }, [pkg]);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Auto-save draft after form changes
  useEffect(() => {
    if (!draftReady || !draftId || !user || submitting) return;

    const saveDraft = async () => {
      try {
        setSaveStatus("Saving...");

        const token = await user.getIdToken();

        const response = await fetch(
          `${API_URL}/bookings/drafts/${draftId}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              customer: {
                name: formData.name,
                phone: formData.phone
              },
              travelDate: formData.travelDate,
              travelers: Number(formData.travelers),
              hotelId: formData.hotelId || null,
              paymentPlan: formData.paymentPlan
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Draft save failed");
        }

        setSaveStatus("All changes saved");

      } catch (error) {
        console.log(error);
        setSaveStatus("Could not save changes");
      }
    };

    const timer = setTimeout(saveDraft, 1000);

    return () => clearTimeout(timer);

  }, [formData, draftId, draftReady, user, submitting]);

  // Calculate package total
  const totalPrice = pkg
    ? pkg.price * Number(formData.travelers)
    : 0;

  // Calculate initial payment
  const initialPayment =
    formData.paymentPlan === "full"
      ? totalPrice
      : Math.ceil(totalPrice * 0.20);

  const remainingPayment = totalPrice - initialPayment;

  // Submit booking
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!user) {
      setMessage("Please login before booking.");
      return;
    }

    if (!draftId || !draftReady) {
      setMessage("Please wait. Your draft is being prepared.");
      return;
    }

    if (!formData.travelDate) {
      setMessage("Please select your travel date.");
      return;
    }

    try {
      setSubmitting(true);

      const token = await user.getIdToken();

      const selectedHotel = hotels.find(
        (hotel) => String(hotel.id) === formData.hotelId
      );

      const bookingData = {
        draftId,

        packageId: pkg.id,

        hotelId: selectedHotel ? selectedHotel.id : null,

        customer: {
          name: formData.name,
          phone: formData.phone
        },

        travelDate: formData.travelDate,
        travelers: Number(formData.travelers),

        paymentPlan: formData.paymentPlan
      };

      const response = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(bookingData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      navigate(`/payment-instructions/${data.bookingId}`);

    } catch (error) {
      console.log(error);
      setMessage(error.message);

    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <p className="text-center py-10">
        Loading booking information...
      </p>
    );
  }

  if (!pkg) {
    return (
      <div className="text-center py-10">
        <p className="text-red-500 mb-4">
          {message || "Package not found"}
        </p>

        <Link to="/packages" className="text-blue-600 underline">
          Back to Packages
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold mb-4">
          Login Required
        </h2>

        <p className="text-gray-600 mb-5">
          Please login before booking this package.
        </p>

        <Link
          to="/login"
          className="bg-[#12304A] text-white px-6 py-3 rounded-lg"
        >
          Login Now
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-5 py-10">

      <h1 className="text-3xl font-bold text-[#12304A] mb-2">
        Complete Your Booking
      </h1>

      <p className="text-sm text-gray-500 mb-8">
        {saveStatus || "Preparing your booking..."}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* Package Information */}
        <div className="bg-gray-50 rounded-xl p-5">

          {pkg.image && (
            <img
              src={pkg.image}
              alt={pkg.name}
              className="w-full h-56 object-cover rounded-lg mb-5"
            />
          )}

          <h2 className="text-2xl font-bold mb-3">
            {pkg.name}
          </h2>

          <p className="text-gray-600 mb-2">
            Destination: {pkg.destinationName}
          </p>

          <p className="text-gray-600 mb-2">
            Duration: {pkg.duration}
          </p>

          <p className="text-gray-600 mb-4">
            Price per traveler: ৳{pkg.price}
          </p>

          <div className="border-t pt-4">
            <p className="text-gray-500">
              Total Package Price
            </p>

            <h2 className="text-3xl font-bold text-[#FF795B]">
              ৳{totalPrice.toLocaleString("en-BD")}
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              {formData.travelers} Traveler(s)
            </p>
          </div>

        </div>

        {/* Booking Form */}
        <div>

          <h2 className="text-xl font-bold mb-5">
            Your Booking Information
          </h2>

          {message && (
            <p className="mb-4 text-red-600">
              {message}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Customer Name */}
            <div>
              <label className="block font-medium mb-2">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full border p-3 rounded-lg"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block font-medium mb-2">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                readOnly
                className="w-full border p-3 rounded-lg bg-gray-100"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block font-medium mb-2">
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="01XXXXXXXXX"
                required
                className="w-full border p-3 rounded-lg"
              />
            </div>

            {/* Travel Date */}
            <div>
              <label className="block font-medium mb-2">
                Travel Date
              </label>

              <input
                type="date"
                name="travelDate"
                value={formData.travelDate}
                onChange={handleChange}
                min={new Date().toISOString().split("T")[0]}
                required
                className="w-full border p-3 rounded-lg"
              />
            </div>

            {/* Travelers */}
            <div>
              <label className="block font-medium mb-2">
                Number of Travelers
              </label>

              <input
                type="number"
                name="travelers"
                value={formData.travelers}
                onChange={handleChange}
                min="1"
                max={pkg.maxTravelers}
                required
                className="w-full border p-3 rounded-lg"
              />

              <p className="text-sm text-gray-500 mt-1">
                Maximum {pkg.maxTravelers} travelers
              </p>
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
                disabled={hotelLoading}
                className="w-full border p-3 rounded-lg disabled:bg-gray-100"
              >
                <option value="">
                  {hotelLoading
                    ? "Loading hotels..."
                    : hotels.length === 0
                    ? "No hotels available"
                    : "No hotel selected"}
                </option>

                {hotels.map((hotel) => (
                  <option key={hotel.id} value={hotel.id}>
                    {hotel.name} - ৳{hotel.pricePerNight}/night
                  </option>
                ))}
              </select>

              <p className="text-sm text-gray-500 mt-1">
                You can book the package without selecting a hotel.
              </p>
            </div>

            {/* Payment Plan */}
            <div>
              <label className="block font-medium mb-3">
                Select Payment Plan
              </label>

              <div className="space-y-3">

                <label className="flex items-center gap-3 border p-4 rounded-lg cursor-pointer">
                  <input
                    type="radio"
                    name="paymentPlan"
                    value="advance"
                    checked={formData.paymentPlan === "advance"}
                    onChange={handleChange}
                  />

                  <div>
                    <p className="font-semibold">
                      20% Advance Payment
                    </p>

                    <p className="text-sm text-gray-500">
                      Pay ৳{initialPayment.toLocaleString("en-BD")} now
                      and ৳{remainingPayment.toLocaleString("en-BD")} later.
                    </p>
                  </div>
                </label>

                <label className="flex items-center gap-3 border p-4 rounded-lg cursor-pointer">
                  <input
                    type="radio"
                    name="paymentPlan"
                    value="full"
                    checked={formData.paymentPlan === "full"}
                    onChange={handleChange}
                  />

                  <div>
                    <p className="font-semibold">
                      Full Payment
                    </p>

                    <p className="text-sm text-gray-500">
                      Pay ৳{totalPrice.toLocaleString("en-BD")} now.
                    </p>
                  </div>
                </label>

              </div>
            </div>

            {/* Payment Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="font-semibold mb-3">
                Payment Summary
              </p>

              <div className="flex justify-between mb-2">
                <span>Total Amount</span>
                <span>
                  ৳{totalPrice.toLocaleString("en-BD")}
                </span>
              </div>

              <div className="flex justify-between font-semibold text-[#12304A]">
                <span>Pay Now</span>
                <span>
                  ৳{initialPayment.toLocaleString("en-BD")}
                </span>
              </div>

              <div className="flex justify-between text-sm text-gray-600 mt-2">
                <span>Remaining Amount</span>
                <span>
                  ৳{remainingPayment.toLocaleString("en-BD")}
                </span>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || !draftReady}
              className="w-full bg-[#FF795B] text-white py-3 rounded-lg font-semibold hover:opacity-90 disabled:opacity-60"
            >
              {submitting
                ? "Submitting..."
                : !draftReady
                ? "Preparing Booking..."
                : "Continue to Payment"}
            </button>

          </form>

        </div>
      </div>

    </div>
  );
};

export default Booking;
