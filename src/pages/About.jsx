
import React from "react";
import { Link } from "react-router-dom";

const About = () => {
  return (
    <div className="bg-white">

      {/* Hero Section */}
      <section className="relative h-[420px] md:h-[500px] flex items-center justify-center text-center px-5">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=85')"
          }}
        ></div>

        <div className="absolute inset-0 bg-[#12304A]/70"></div>

        <div className="relative z-10 max-w-3xl text-white">
          <p className="text-[#FF795B] font-semibold uppercase tracking-[4px] mb-4">
            Discover The World With Us
          </p>

          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            About FaithWay
          </h1>

          <p className="text-gray-200 text-base md:text-lg leading-relaxed">
            We believe every journey has a story.
            Let us help you create unforgettable travel
            experiences with comfort, care and confidence.
          </p>

          <Link
            to="/destinations"
            className="inline-block mt-8 bg-[#FF795B] hover:bg-[#f5654c] text-white font-semibold px-8 py-3 rounded-lg transition"
          >
            Explore Destinations
          </Link>
        </div>
      </section>

      {/* Who We Are */}
      <section className="max-w-7xl mx-auto px-5 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">

          <div>
            <p className="text-[#FF795B] font-bold uppercase tracking-widest mb-3">
              Who We Are
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-[#12304A] mb-6">
              Making Every Journey Special
            </h2>

            <p className="text-gray-600 leading-8 mb-5">
              FaithWay is a travel agency dedicated to helping
              travelers discover beautiful destinations and
              enjoy memorable journeys.
            </p>

            <p className="text-gray-600 leading-8 mb-5">
              From exploring exciting destinations to finding
              comfortable hotels and suitable travel packages,
              we aim to make travel planning easier and more
              convenient.
            </p>

            <p className="text-gray-600 leading-8">
              Whether you are planning a peaceful getaway,
              an adventurous trip or a family vacation,
              FaithWay is here to help you plan your next journey.
            </p>
          </div>

          <div>
            <img
              src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=85"
              alt="Travel experience"
              className="w-full h-[400px] object-cover rounded-2xl shadow-xl"
            />
          </div>

        </div>
      </section>

      {/* Mission and Vision */}
      <section className="bg-gray-50 py-20 px-5">
        <div className="max-w-7xl mx-auto">

          <div className="text-center mb-14">
            <p className="text-[#FF795B] font-bold uppercase tracking-widest mb-3">
              Our Purpose
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-[#12304A]">
              Our Mission & Vision
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">

            <div className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border-t-4 border-[#FF795B]">
              <div className="text-4xl mb-5">🌍</div>

              <h3 className="text-2xl font-bold text-[#12304A] mb-4">
                Our Mission
              </h3>

              <p className="text-gray-600 leading-8">
                Our mission is to make travel planning simple,
                convenient and enjoyable by connecting travelers
                with destinations, accommodation and travel
                packages that suit their needs.
              </p>
            </div>

            <div className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border-t-4 border-[#12304A]">
              <div className="text-4xl mb-5">✈️</div>

              <h3 className="text-2xl font-bold text-[#12304A] mb-4">
                Our Vision
              </h3>

              <p className="text-gray-600 leading-8">
                Our vision is to become a trusted travel
                platform where people can discover new places,
                plan meaningful journeys and create memories
                that last a lifetime.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-5 py-20">

        <div className="text-center mb-14">
          <p className="text-[#FF795B] font-bold uppercase tracking-widest mb-3">
            Why FaithWay
          </p>

          <h2 className="text-3xl md:text-4xl font-bold text-[#12304A]">
            Why Choose FaithWay?
          </h2>

          <p className="text-gray-500 mt-4 max-w-2xl mx-auto">
            We focus on making your travel planning experience
            easier, more comfortable and more convenient.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">

          {[
            {
              icon: "🗺️",
              title: "Beautiful Destinations",
              desc: "Discover exciting destinations and find inspiration for your next adventure."
            },
            {
              icon: "💰",
              title: "Affordable Packages",
              desc: "Explore travel packages designed to suit different travel preferences."
            },
            {
              icon: "🏨",
              title: "Hotel Accommodation",
              desc: "Find comfortable accommodation options for your journey."
            },
            {
              icon: "📅",
              title: "Easy Booking",
              desc: "Enjoy a simple and convenient process when planning your trip."
            },
            {
              icon: "🤝",
              title: "Customer Care",
              desc: "We value your travel experience and aim to provide helpful support."
            },
            {
              icon: "❤️",
              title: "Memorable Experiences",
              desc: "Make every journey an opportunity to explore, learn and create memories."
            }
          ].map((item, index) => (
            <div
              key={index}
              className="p-8 rounded-2xl border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition duration-300"
            >
              <div className="text-4xl mb-5">
                {item.icon}
              </div>

              <h3 className="text-xl font-bold text-[#12304A] mb-3">
                {item.title}
              </h3>

              <p className="text-gray-500 leading-7">
                {item.desc}
              </p>
            </div>
          ))}

        </div>
      </section>

      {/* Call To Action */}
      <section className="bg-[#12304A] py-20 px-5 text-center">
        <div className="max-w-3xl mx-auto">

          <h2 className="text-3xl md:text-4xl font-bold text-white mb-5">
            Ready for Your Next Adventure?
          </h2>

          <p className="text-gray-300 leading-7 mb-8">
            Discover amazing destinations and start planning
            your next unforgettable journey with FaithWay.
          </p>

          <div className="flex flex-wrap justify-center gap-4">

            <Link
              to="/packages"
              className="bg-[#FF795B] hover:bg-[#f5654c] text-white font-semibold px-8 py-3 rounded-lg transition"
            >
              Explore Packages
            </Link>

            <Link
              to="/contact"
              className="border border-white text-white hover:bg-white hover:text-[#12304A] font-semibold px-8 py-3 rounded-lg transition"
            >
              Contact Us
            </Link>

          </div>
        </div>
      </section>

    </div>
  );
};

export default About;
