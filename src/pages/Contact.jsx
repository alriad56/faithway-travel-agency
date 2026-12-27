
import React, { useState } from "react";
import { Link } from "react-router-dom";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({
    text: "",
    type: ""
  });

  const contactInfo = [
    {
      icon: "📞",
      title: "Phone Number",
      value: "+880 1700-000000",
      link: "tel:+8801700000000"
    },
    {
      icon: "✉️",
      title: "Email Address",
      value: "info@faithway.com",
      link: "mailto:info@faithway.com"
    },
    {
      icon: "💬",
      title: "WhatsApp",
      value: "+880 1700-000000",
      link: "https://wa.me/8801700000000"
    },
    {
      icon: "📍",
      title: "Office Address",
      value: "Dhaka, Bangladesh",
      link: null
    }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setFeedback({ text: "", type: "" });

      const response = await fetch(`${API_URL}/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Message sending failed");
      }

      setFeedback({
        text: "Your message has been sent successfully!",
        type: "success"
      });

      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: ""
      });

    } catch (error) {
      setFeedback({
        text: error.message || "Something went wrong. Please try again.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50">

      {/* Hero Section */}
      <section className="relative bg-[#12304A] py-24 px-5 text-center overflow-hidden">

        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,#FF795B,transparent_50%)]"></div>

        <div className="relative max-w-3xl mx-auto">

          <p className="text-[#FF795B] font-bold uppercase tracking-[4px] mb-4">
            Get In Touch
          </p>

          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Contact Us
          </h1>

          <p className="text-gray-300 text-base md:text-lg leading-8">
            Have questions about your next trip?
            We are here to help you plan your journey.
            Get in touch with the FaithWay team.
          </p>

        </div>
      </section>

      {/* Contact Information & Form */}
      <section className="max-w-7xl mx-auto px-5 py-20">

        <div className="grid lg:grid-cols-5 gap-10">

          {/* Contact Information */}
          <div className="lg:col-span-2">

            <p className="text-[#FF795B] font-bold uppercase tracking-widest mb-3">
              Contact Information
            </p>

            <h2 className="text-3xl font-bold text-[#12304A] mb-5">
              Let's Talk About Your Next Journey
            </h2>

            <p className="text-gray-500 leading-7 mb-10">
              Whether you need travel information, package details
              or booking assistance, feel free to contact us.
              We would love to hear from you.
            </p>

            <div className="space-y-5">

              {contactInfo.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 bg-white p-5 rounded-xl shadow-sm border border-gray-100"
                >

                  <div className="w-14 h-14 shrink-0 flex items-center justify-center rounded-xl bg-[#12304A] text-2xl">
                    {item.icon}
                  </div>

                  <div>
                    <h3 className="font-semibold text-[#12304A]">
                      {item.title}
                    </h3>

                    {item.link ? (
                      <a
                        href={item.link}
                        target={item.link.startsWith("https") ? "_blank" : undefined}
                        rel="noreferrer"
                        className="text-gray-500 hover:text-[#FF795B] transition break-all"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <p className="text-gray-500">
                        {item.value}
                      </p>
                    )}
                  </div>

                </div>
              ))}

            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-3">

            <div className="bg-white p-6 md:p-10 rounded-2xl shadow-md border border-gray-100">

              <h2 className="text-2xl font-bold text-[#12304A] mb-2">
                Send Us a Message
              </h2>

              <p className="text-gray-500 mb-8">
                Fill out the form below and we will get back to you.
              </p>

              {feedback.text && (
                <div
                  className={`p-4 rounded-lg mb-6 ${
                    feedback.type === "success"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">

                <div className="grid md:grid-cols-2 gap-5">

                  <div>
                    <label className="block font-medium text-gray-700 mb-2">
                      Full Name
                    </label>

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      required
                      className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#FF795B] focus:ring-1 focus:ring-[#FF795B]"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-gray-700 mb-2">
                      Email Address
                    </label>

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      required
                      className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#FF795B] focus:ring-1 focus:ring-[#FF795B]"
                    />
                  </div>

                </div>

                <div className="grid md:grid-cols-2 gap-5">

                  <div>
                    <label className="block font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>

                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter your phone number"
                      required
                      className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#FF795B] focus:ring-1 focus:ring-[#FF795B]"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-gray-700 mb-2">
                      Subject
                    </label>

                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="Enter subject"
                      required
                      className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#FF795B] focus:ring-1 focus:ring-[#FF795B]"
                    />
                  </div>

                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-2">
                    Your Message
                  </label>

                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Write your message here..."
                    rows="6"
                    required
                    className="w-full border border-gray-300 rounded-lg p-3 outline-none resize-none focus:border-[#FF795B] focus:ring-1 focus:ring-[#FF795B]"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full md:w-auto bg-[#12304A] hover:bg-[#1c4669] disabled:opacity-50 text-white font-semibold px-8 py-3 rounded-lg transition"
                >
                  {loading ? "Sending..." : "Send Message →"}
                </button>

              </form>

            </div>
          </div>

        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-white py-16 px-5 text-center border-t border-gray-100">

        <h2 className="text-2xl md:text-3xl font-bold text-[#12304A] mb-4">
          Your Next Adventure Starts Here!
        </h2>

        <p className="text-gray-500 mb-7">
          Explore our destinations and find your perfect travel package.
        </p>

        <Link
          to="/packages"
          className="inline-block bg-[#FF795B] hover:bg-[#f5654c] text-white font-semibold px-8 py-3 rounded-lg transition"
        >
          Explore Packages
        </Link>

      </section>

    </div>
  );
};

export default Contact;
