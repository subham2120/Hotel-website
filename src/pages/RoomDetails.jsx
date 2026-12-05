
import { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';

import {
  Check,
  ChevronLeft,
  ChevronRight,
  BedDouble,
  Users,
  Maximize2,
  Wifi,
  Coffee,
  Bath,
  Armchair
} from 'lucide-react';

import { formatINR } from '../data/rooms';
import { getRoomById } from '../services/roomService';

import PageHero from '../components/common/PageHero';
import Button from '../components/common/Button';

export default function RoomDetails() {
  const { id } = useParams();
  const room = getRoomById(id);

  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    setActiveImage(0);
  }, [id]);

  if (!room) {
    return <Navigate to="/404" replace />;
  }

  const roomImages = [
    room.image,
    ...(room.images || [])
  ].filter((image, index, images) => (
    image && images.indexOf(image) === index
  ));

  const totalImages = roomImages.length;

  const showPrevious = () => {
    setActiveImage((current) =>
      current === 0 ? totalImages - 1 : current - 1
    );
  };

  const showNext = () => {
    setActiveImage((current) =>
      current === totalImages - 1 ? 0 : current + 1
    );
  };

  // Only show bathroom highlight when listed in room features
  const bathroomFeature = (room.features || []).find((feature) => {
    const value = feature.toLowerCase();
    return value.includes('bath') || value.includes('shower');
  });

  const roomHighlights = [
    {
      icon: BedDouble,
      label: room.beds,
      title: 'Sleeping arrangement'
    },
    {
      icon: Users,
      label: `Up to ${room.guests} guests`,
      title: 'Guest capacity'
    },
    {
      icon: Maximize2,
      label: room.size,
      title: 'Room size'
    },
    ...(bathroomFeature
      ? [{
          icon: Bath,
          label: bathroomFeature,
          title: 'Bathroom'
        }]
      : [])
  ];

  const getFeatureIcon = (feature) => {
    const value = feature.toLowerCase();

    if (
      value.includes('bed') ||
      value.includes('mattress')
    ) return BedDouble;

    if (
      value.includes('sofa') ||
      value.includes('chair') ||
      value.includes('seating') ||
      value.includes('lounge')
    ) return Armchair;

    if (value.includes('wifi')) return Wifi;

    if (
      value.includes('coffee') ||
      value.includes('tea')
    ) return Coffee;

    if (
      value.includes('bath') ||
      value.includes('shower')
    ) return Bath;

    return Check;
  };

  return (
    <>
      <PageHero
        title={room.name}
        subtitle={`${room.size} · ${room.beds} · Up to ${room.guests} guests`}
        image={room.image}
      />

      <section className="section-wrap bg-[#fffdfa]">
        <div className="mx-auto max-w-6xl px-6">

          {/* IMAGE SLIDER */}
          <div className="mb-16">

            <div className="
              group relative overflow-hidden
              rounded-md bg-[#292820]
            ">

              {totalImages > 0 ? (
                <img
                  src={roomImages[activeImage]}
                  alt={`${room.name} - Image ${activeImage + 1}`}
                  className="
                    h-[300px] w-full object-cover
                    transition duration-500
                    group-hover:scale-[1.01]
                    sm:h-[430px] md:h-[540px]
                  "
                />
              ) : (
                <div className="
                  flex h-[300px] items-center justify-center
                  text-sm text-white sm:h-[430px]
                ">
                  Room images coming soon
                </div>
              )}

              {/* SLIDER CONTROLS */}
              {totalImages > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrevious}
                    aria-label="Previous image"
                    className="
                      absolute left-4 top-1/2
                      flex h-10 w-10 -translate-y-1/2
                      items-center justify-center
                      rounded-[5px] bg-white/90
                      text-[#292820]
                      shadow-sm
                      transition duration-200
                      hover:bg-white hover:scale-105
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#b18a5a]
                    "
                  >
                    <ChevronLeft size={21} />
                  </button>

                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next image"
                    className="
                      absolute right-4 top-1/2
                      flex h-10 w-10 -translate-y-1/2
                      items-center justify-center
                      rounded-[5px] bg-white/90
                      text-[#292820]
                      shadow-sm
                      transition duration-200
                      hover:bg-white hover:scale-105
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#b18a5a]
                    "
                  >
                    <ChevronRight size={21} />
                  </button>
                </>
              )}

              {/* IMAGE COUNTER */}
              {totalImages > 0 && (
                <span
                  aria-live="polite"
                  className="
                    absolute bottom-4 right-4
                    rounded-sm bg-[#292820]/80
                    px-4 py-2
                    text-xs tracking-widest text-white
                  "
                >
                  {activeImage + 1} / {totalImages}
                </span>
              )}
            </div>

            {/* THUMBNAILS */}
            {totalImages > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {roomImages.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`View image ${index + 1}`}
                    aria-pressed={activeImage === index}
                    className={`
                      shrink-0 overflow-hidden rounded-sm
                      border-2 transition duration-200
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#b18a5a]
                      ${
                        activeImage === index
                          ? 'border-[#b18a5a] opacity-100'
                          : 'border-transparent opacity-60 hover:opacity-100'
                      }
                    `}
                  >
                    <img
                      src={image}
                      alt={`${room.name} thumbnail ${index + 1}`}
                      className="
                        h-16 w-24 object-cover
                        transition duration-300
                        hover:scale-105
                        sm:h-20 sm:w-32
                      "
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ROOM OVERVIEW */}
          <div className="grid gap-12 md:grid-cols-[1.5fr_1fr]">

            <div>

              <p className="eyebrow text-[#a17b4f]">
                {room.category} COLLECTION
              </p>

              <h2 className="mt-3 font-display text-4xl text-[#292820]">
                A room to <em>unwind.</em>
              </h2>

              <p className="mt-6 text-sm leading-8 text-stone-600">
                {room.description}
              </p>

              {/* ROOM HIGHLIGHTS */}
              <div className="
                mt-10 grid grid-cols-2 gap-4
                sm:grid-cols-4
              ">
                {roomHighlights.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className="
                        rounded-md border border-[#e8dfd2]
                        bg-white p-4
                        transition duration-200
                        hover:-translate-y-1
                        hover:border-[#c7aa82]
                        hover:shadow-[0_5px_16px_rgba(46,36,23,0.06)]
                      "
                    >
                      <Icon
                        size={21}
                        strokeWidth={1.5}
                        className="text-[#a17b4f]"
                      />

                      <p className="mt-4 text-xs text-stone-400">
                        {item.title}
                      </p>

                      <p className="mt-1 text-sm font-medium text-[#292820]">
                        {item.label}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* ROOM FACILITIES */}
              <div className="mt-14 border-t border-[#e8dfd2] pt-9">

                <p className="eyebrow text-[#a17b4f]">
                  ROOM FACILITIES
                </p>

                <h3 className="mt-3 font-display text-3xl text-[#292820]">
                  Thoughtful comforts
                </h3>

                <div className="mt-7 grid gap-x-8 gap-y-5 sm:grid-cols-2">

                  {(room.features || []).map((feature) => {
                    const Icon = getFeatureIcon(feature);

                    return (
                      <div
                        key={feature}
                        className="
                          flex items-center gap-3
                          text-sm text-stone-600
                          transition-colors duration-200
                          hover:text-[#a17b4f]
                        "
                      >
                        <Icon
                          size={17}
                          strokeWidth={1.6}
                          className="shrink-0 text-[#a17b4f]"
                        />

                        <span>{feature}</span>
                      </div>
                    );
                  })}

                </div>
              </div>

              {/* ADDITIONAL ROOM INFORMATION */}
              <div className="mt-14 border-t border-[#e8dfd2] pt-9">

                <p className="eyebrow text-[#a17b4f]">
                  YOUR STAY
                </p>

                <h3 className="mt-3 font-display text-3xl text-[#292820]">
                  Designed for comfort.
                </h3>

                <p className="mt-5 text-sm leading-8 text-stone-600">
                  Enjoy a comfortable stay with carefully selected
                  furnishings, modern amenities and a welcoming
                  atmosphere. Please contact our team if you need
                  assistance with any special requirements.
                </p>

              </div>

            </div>

            {/* BOOKING CARD */}
            <aside className="
              h-fit rounded-md
              border border-[#e8dfd2]
              bg-white p-7
              shadow-[0_4px_18px_rgba(46,36,23,0.04)]
              md:sticky md:top-24
            ">

              <p className="text-xs uppercase tracking-widest text-stone-400">
                Starting from
              </p>

              <p className="mt-3 font-display text-4xl text-[#292820]">
                {formatINR(room.price)}

                <span className="font-sans text-xs text-stone-400">
                  {' '}/ night
                </span>
              </p>

              <div className="my-7 border-t border-[#e8dfd2]" />

              <div className="space-y-4 text-sm text-stone-600">

                <div className="flex items-center justify-between gap-3">
                  <span>Room category</span>
                  <span className="font-medium text-[#292820]">
                    {room.category}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span>Room size</span>
                  <span className="font-medium text-[#292820]">
                    {room.size}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span>Maximum guests</span>
                  <span className="font-medium text-[#292820]">
                    {room.guests}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span>Bed type</span>
                  <span className="text-right font-medium text-[#292820]">
                    {room.beds}
                  </span>
                </div>

              </div>

              <div className="my-7 border-t border-[#e8dfd2]" />

              <p className="text-xs leading-6 text-stone-500">
                Applicable taxes and charges will be shown before
                confirmation. Rates are illustrative demo prices.
              </p>

              <Button
                to={`/booking?room=${room.id}`}
                className="mt-7 w-full"
              >
                Book this room
              </Button>

              <p className="mt-4 text-center text-xs text-stone-400">
                Need assistance? Contact our team.
              </p>

            </aside>

          </div>
        </div>
      </section>
    </>
  );
}
