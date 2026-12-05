
const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85';

export default function PageHero({
  title,
  subtitle,
  image
}) {
  const backgroundImage = image || DEFAULT_IMAGE;

  return (
    <section
      aria-label={title}
      className="
        relative flex min-h-[44vh]
        items-end bg-cover bg-center
        pt-32
      "
      style={{
        backgroundImage: `
          linear-gradient(
            90deg,
            rgba(27, 27, 23, 0.76),
            rgba(27, 27, 23, 0.28)
          ),
          url("${backgroundImage}")
        `
      }}
    >
      <div className="
        mx-auto w-full max-w-7xl
        px-6 pb-14 lg:px-10
      ">
        {/* Brand Label */}
        <p className="eyebrow text-[#e2c49b]">
          THE RAJBARI · KOLKATA
        </p>

        {/* Page Title */}
        <h1 className="
          mt-4 font-display
          text-5xl text-white
          md:text-7xl
        ">
          {title}
        </h1>

        {/* Page Subtitle */}
        {subtitle && (
          <p className="
            mt-4 max-w-xl
            text-sm leading-7
            text-white/80
          ">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
