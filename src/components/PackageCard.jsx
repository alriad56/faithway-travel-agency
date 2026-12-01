import { Link } from 'react-router-dom';

const PackageCard = ({ pkg }) => {
  return (
    <div className="group bg-white rounded-2xl overflow-hidden shadow-md card-hover flex flex-col">
      <div className="relative h-52 overflow-hidden">
        <img
          src={pkg.image}
          alt={pkg.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full">
          <span className="text-[#FF795B] font-bold text-sm">৳{pkg.price.toLocaleString()}</span>
        </div>
        <div className="absolute bottom-3 left-3">
          <span className="bg-[#12304A]/90 text-white text-xs font-medium px-2.5 py-1 rounded-full">
            {pkg.duration}
          </span>
        </div>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-1 mb-2">
          <span className="text-amber-400">★</span>
          <span className="text-sm font-medium text-gray-700">{pkg.rating}</span>
          <span className="text-xs text-gray-400">({pkg.reviews} reviews)</span>
        </div>
        <h3 className="text-lg font-semibold text-[#12304A] mb-1">{pkg.name}</h3>
        <p className="text-sm text-gray-500 mb-4">{pkg.destination}</p>
        <div className="mt-auto">
          <Link
            to={`/packages/${pkg.id}`}
            className="block w-full text-center btn-primary text-sm !py-2.5"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PackageCard;
