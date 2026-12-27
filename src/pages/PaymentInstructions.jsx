import { useContext, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function PaymentInstructions() {
  const { bookingId } = useParams();
  const { user } = useContext(AuthContext);

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPaymentDetails = async () => {
      try {
        const token = await user.getIdToken();

        const response = await fetch(
          `http://localhost:5000/api/bookings/${bookingId}/payment-details`,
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

    if (user && bookingId) {
      loadPaymentDetails();
    }
  }, [user, bookingId]);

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

  const formatAmount = (amount) =>
    Number(amount).toLocaleString("en-BD");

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

          <div className="border border-gray-200 rounded-xl p-5 mb-6">
            <h2 className="font-bold text-lg text-[#12304A] mb-4">
              Payment Summary
            </h2>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Total Amount</span>
                <span className="font-semibold">
                  ৳{formatAmount(payment.totalAmount)}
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

              <div className="flex justify-between text-[#FF795B]">
                <span>Required Initial Payment</span>
                <span className="font-bold">
                  ৳{formatAmount(payment.requiredInitialAmount)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Already Paid</span>
                <span className="font-semibold">
                  ৳{formatAmount(payment.paidAmount)}
                </span>
              </div>

              <div className="border-t pt-3 flex justify-between">
                <span className="font-bold">Remaining Due</span>
                <span className="font-bold text-red-600">
                  ৳{formatAmount(payment.dueAmount)}
                </span>
              </div>
            </div>
          </div>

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
                4. Enter ৳{formatAmount(payment.requiredInitialAmount)}.
              </p>
              <p>5. Complete the transaction.</p>
              <p>
                6. Keep your Transaction ID (TrxID).
              </p>
            </div>
          </div>

          <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <p className="text-sm text-yellow-800">
              Your payment will remain pending until our admin
              verifies the transaction. Please keep your TrxID safe.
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
