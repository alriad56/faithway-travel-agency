
import { useContext, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function PaymentInstructions() {
  const { bookingId } = useParams();
  const { user } = useContext(AuthContext);

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [trxId, setTrxId] = useState("");
  const [senderLastTwoDigits, setSenderLastTwoDigits] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  // Load payment details
  const loadPaymentDetails = async () => {
    try {
      const token = await user.getIdToken();

      const response = await fetch(
       `${import.meta.env.VITE_API_URL}/api/bookings/${bookingId}/payment-details`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load payment details");
      }

      setPayment(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && bookingId) {
      loadPaymentDetails();
    }
  }, [user, bookingId]);

  // Calculate payment information
  const totalAmount = Number(payment?.totalAmount || 0);
  const paidAmount = Number(payment?.paidAmount || 0);
  const dueAmount = Number(payment?.dueAmount || 0);
  const initialAmount = Number(payment?.requiredInitialAmount || 0);

  const paymentStatus = payment?.paymentStatus || "Unpaid";

  const isPaymentSubmitted = paymentStatus === "Submitted";
  const isPaid = paymentStatus === "Paid";
  const isPartiallyPaid = paymentStatus === "Partially Paid";

  const isBookingRejected = payment?.bookingStatus === "Rejected";

  // Remaining payment after advance approval
  const currentPaymentAmount = isPartiallyPaid
    ? dueAmount
    : initialAmount;

  const currentPaymentLabel = isPartiallyPaid
    ? "Remaining Payment (80%)"
    : payment?.paymentPlan === "full"
      ? "Full Payment"
      : "Initial Advance Payment (20%)";

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-BD");

  // Submit payment information
  const handlePaymentSubmit = async (e) => {
    e.preventDefault();

    setSubmitMessage("");
    setSubmitError("");

    if (!trxId.trim() || !/^\d{2}$/.test(senderLastTwoDigits)) {
      setSubmitError(
        "Please enter a valid TrxID and exactly 2 digits."
      );
      return;
    }

    try {
      setSubmitting(true);

      const token = await user.getIdToken();

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/payments/submit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            bookingId,
            trxId: trxId.trim(),
            senderLastTwoDigits
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Payment submission failed.");
      }

      setSubmitMessage(data.message);

      // Update payment status immediately
      setPayment((prev) => ({
        ...prev,
        paymentStatus: "Submitted"
      }));

      setTrxId("");
      setSenderLastTwoDigits("");

    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading payment instructions...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-red-600">{error}</p>
        <Link to="/" className="text-blue-600 underline">
          Back to Home
        </Link>
      </div>
    );
  }

  if (!payment) return null;

  return (
    <div className="bg-gray-50 min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto">

        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-10">

          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#12304A]">
              Payment Instructions
            </h1>

            <p className="text-gray-500 mt-2">
              Your booking has been submitted successfully.
            </p>
          </div>

          {/* Booking Information */}
          <div className="bg-gray-50 rounded-xl p-5 mb-6">
            <h2 className="font-bold text-lg text-[#12304A] mb-4">
              Booking Information
            </h2>

            <div className="space-y-3 text-sm">

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Booking ID</span>
                <span className="font-medium break-all text-right">
                  {payment.bookingId}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Package</span>
                <span className="font-medium">
                  {payment.packageName}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Travel Date</span>
                <span className="font-medium">
                  {payment.travelDate}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Travelers</span>
                <span className="font-medium">
                  {payment.travelers}
                </span>
              </div>

            </div>
          </div>

          {/* Payment Summary */}
          <div className="border border-gray-200 rounded-xl p-5 mb-6">
            <h2 className="font-bold text-lg text-[#12304A] mb-4">
              Payment Summary
            </h2>

            <div className="space-y-3">

              <div className="flex justify-between">
                <span className="text-gray-500">Total Amount</span>
                <span className="font-semibold">
                  ৳{formatAmount(totalAmount)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Payment Plan</span>
                <span className="font-semibold">
                  {payment.paymentPlan === "full"
                    ? "Full Payment"
                    : "20% Advance"}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Already Paid</span>
                <span className="font-semibold text-green-600">
                  ৳{formatAmount(paidAmount)}
                </span>
              </div>

              <div className="border-t pt-3 flex justify-between">
                <span className="font-bold">Remaining Due</span>
                <span className="font-bold text-red-600">
                  ৳{formatAmount(dueAmount)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Payment Status</span>
                <span className="font-semibold">
                  {paymentStatus}
                </span>
              </div>

            </div>
          </div>

          {/* bKash Instructions */}
          {!isPaid && !isPaymentSubmitted && !isBookingRejected && (
            <div className="bg-pink-50 border border-pink-200 rounded-xl p-5">

              <h2 className="text-xl font-bold text-[#12304A] mb-3">
                Pay with bKash
              </h2>

              <p className="text-sm text-gray-600 mb-4">
                Send Money to the following Personal bKash number.
              </p>

              <div className="bg-white rounded-lg p-4 text-center">

                <p className="text-sm text-gray-500 mb-1">
                  Personal bKash Number
                </p>

                <p className="text-2xl font-bold text-[#D12053]">
                  {payment.bkashNumber || "Number not configured"}
                </p>

              </div>

              <div className="mt-5 space-y-2 text-sm text-gray-700">

                <p>1. Open your bKash app.</p>
                <p>2. Select Send Money.</p>
                <p>3. Enter the bKash number above.</p>

                <p>
                  4. Send ৳{formatAmount(currentPaymentAmount)}.
                </p>

                <p>5. Complete the transaction.</p>
                <p>6. Keep your Transaction ID (TrxID).</p>

              </div>

            </div>
          )}

          {/* Payment Submission Form */}
          <div className="mt-8 border border-gray-200 rounded-xl p-5">

            <h2 className="text-xl font-bold text-[#12304A] mb-2">
              Submit Payment Details
            </h2>

            <p className="text-sm text-gray-500 mb-5">
              After sending money, enter your transaction details below.
            </p>

            {isBookingRejected ? (

              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700 font-semibold">
                  This booking has been rejected. Payment submission is unavailable.
                </p>
              </div>

            ) : isPaid ? (

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-700 font-semibold">
                  Your payment has been completed and verified successfully.
                </p>
              </div>

            ) : isPaymentSubmitted ? (

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-800 font-semibold">
                  Your payment information has been submitted.
                </p>

                <p className="text-sm text-yellow-700 mt-1">
                  Please wait while our admin verifies your transaction.
                </p>

              </div>

            ) : (

              <form onSubmit={handlePaymentSubmit} className="space-y-5">

                <div className="bg-gray-50 rounded-lg p-4">

                  <p className="text-sm text-gray-500">
                    Current Payment
                  </p>

                  <p className="text-lg font-bold text-[#FF795B]">
                    {currentPaymentLabel}
                  </p>

                  <p className="text-2xl font-bold text-[#12304A] mt-1">
                    ৳{formatAmount(currentPaymentAmount)}
                  </p>

                </div>

                <div>

                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Transaction ID (TrxID)
                  </label>

                  <input
                    type="text"
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    placeholder="Enter your bKash TrxID"
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#12304A]"
                  />

                </div>

                <div>

                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sender bKash Number - Last 2 Digits
                  </label>

                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={senderLastTwoDigits}
                    onChange={(e) =>
                      setSenderLastTwoDigits(
                        e.target.value.replace(/\D/g, "").slice(0, 2)
                      )
                    }
                    placeholder="e.g. 45"
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#12304A]"
                  />

                  <p className="text-xs text-gray-500 mt-2">
                    Enter the last two digits of the bKash number you used to send money.
                  </p>

                </div>

                {submitError && (
                  <p className="text-sm text-red-600">
                    {submitError}
                  </p>
                )}

                {submitMessage && (
                  <p className="text-sm text-green-600">
                    {submitMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || currentPaymentAmount <= 0}
                  className="w-full bg-[#12304A] text-white py-3 rounded-lg font-semibold hover:bg-[#1c4567] disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Payment"}
                </button>

              </form>

            )}

          </div>

          <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <p className="text-sm text-yellow-800">
              Your payment will remain pending until our admin verifies
              the transaction. Please keep your TrxID safe.
            </p>
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/"
              className="inline-block bg-[#12304A] text-white px-8 py-3 rounded-lg hover:bg-[#1c4567]"
            >
              Back to Home
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default PaymentInstructions;
