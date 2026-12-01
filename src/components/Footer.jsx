import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-[#12304A] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        
        {/* Brand */}
        <div>
          <Link to="/" className="flex items-center gap-2 mb-4">
            <span className="text-xl font-bold tracking-tight">
              FaithWay <span className="text-[#FF795B]">Travel Agency</span>
            </span>
          </Link>

          <p className="text-gray-300 text-sm leading-relaxed mb-4">
            Your trusted partner for discovering the beauty of Bangladesh and beyond. Creating unforgettable journeys since 2018.
          </p>

          <div className="flex gap-3">
            {['facebook', 'instagram', 'twitter', 'youtube'].map((social) => (
              <a
                key={social}
                href="#"
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#FF795B] transition-colors duration-300"
                aria-label={social}
              >
                <span className="text-xs uppercase font-medium">
                  {social[0]}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-gray-400">
          <p>© {new Date().getFullYear()} FaithWay Travel Agency. All rights reserved.</p>

          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Terms of Service
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;