
import { useSearchParams } from 'react-router-dom';

import PageHero from '../components/common/PageHero';
import RoomCard from '../components/home/RoomCard';
import { getRoomList } from '../services/roomService';
import { formatINR } from '../data/rooms';

export default function Rooms() {
  const [params] = useSearchParams();

  // Guest filter from URL
  const guests = Math.max(1, Number(params.get('guests')) || 1);

  // Get all available room categories
  const rooms = getRoomList();

  // Filter rooms according to guest capacity
  const filteredRooms = rooms.filter(
    (room) => Number(room.guests) >= guests
  );

  // Calculate starting price dynamically
  const startingPrice = filteredRooms.length
    ? Math.min(...filteredRooms.map((room) => room.price))
    : null;

  return (
    <>
      {/* Page Banner */}
      <PageHero
        title="Rooms & Suites"
        subtitle="Heritage-inspired character, contemporary comforts and a warm Kolkata welcome."
        image="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=85"
      />

      {/* Rooms Section */}
      <section className="section-wrap bg-cream">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">

          {/* Section Heading */}
          <div className="
            mb-10 flex flex-wrap
            items-end justify-between gap-4
          ">
            <div>
              <p className="eyebrow text-gold">
                FIND YOUR SPACE
              </p>

              <h2 className="section-title">
                Stay a little <em>longer.</em>
              </h2>
            </div>

            <p className="text-sm text-stone-500">
              {filteredRooms.length} room categories

              {startingPrice !== null && (
                <span>
                  {' '}· Rates from {formatINR(startingPrice)} / night
                </span>
              )}
            </p>
          </div>

          {/* Room Cards */}
          {filteredRooms.length > 0 ? (
            <div className="
              grid grid-cols-1 gap-7
              sm:grid-cols-2
              lg:grid-cols-3
            ">
              {filteredRooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                />
              ))}
            </div>
          ) : (
            <div className="
              border border-[#eee7dc]
              bg-[#fffdfa] px-6 py-12
              text-center
            ">
              <h3 className="font-display text-2xl text-[#292820]">
                No Rooms Available
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-stone-500">
                No room category currently accommodates {guests} guests.
                Please contact our team for assistance.
              </p>
            </div>
          )}

        </div>
      </section>
    </>
  );
}
