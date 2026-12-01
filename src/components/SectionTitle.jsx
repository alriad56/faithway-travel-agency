const SectionTitle = ({ title, subtitle, center = true }) => {
  return (
    <div className={`mb-10 md:mb-14 ${center ? 'text-center' : ''}`}>
      <h2 className="text-3xl md:text-4xl font-bold text-[#12304A] mb-3">
        {title}
      </h2>
      {subtitle && (
        <p className="text-gray-600 max-w-2xl mx-auto text-base md:text-lg">
          {subtitle}
        </p>
      )}
      <div className={`mt-4 h-1 w-16 bg-[#FF795B] rounded-full ${center ? 'mx-auto' : ''}`} />
    </div>
  );
};

export default SectionTitle;
