import { Link } from 'react-router-dom';

const DestinationCard = ({ destination }) => {
  return (
    <div className="group bg-white rounded-2xl overflow-hidden shadow-md card-hover">
      <div className="relative h-56 overflow-hidden">
        <img
          src={destination.image}
          alt={destination.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute top-3 left-3">
          <span className="bg-[#12304A]/90 text-white text-xs font-medium px-3 py-1 rounded-full">
            {destination.category}
          </span>
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-[#12304A]">{destination.name}</h3>
          <span className="text-xs text-gray-500">{destination.country}</span>
        </div>
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{destination.shortDesc}</p>
        <Link
          to={`/destinations/${destination.id}`}
          className="inline-flex items-center text-sm font-medium text-[#3B82C4] hover:text-[#FF795B] transition-colors"
        >
          Explore More
          <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </div>
  );
};

export default DestinationCard;
