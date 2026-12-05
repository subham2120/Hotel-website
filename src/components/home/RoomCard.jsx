
import { Link } from 'react-router-dom';
import { ArrowUpRight, Users } from 'lucide-react';

import { formatINR } from '../../data/rooms';

export default function RoomCard({ room }) {
  const roomLink = `/rooms/${room.id}`;

  return (
    <article className="
      group overflow-hidden
      border border-[#eee7dc]
      bg-[#fffdfa]
      transition-colors duration-300
      hover:border-[#d9c5a8]
    ">

      {/* Room Image */}
      <Link
        to={roomLink}
        className="relative block overflow-hidden"
        aria-label={`View ${room.name}`}
      >
        <img
          src={room.image}
          alt={room.name}
          loading="lazy"
          className="
            h-72 w-full object-cover
            transition-transform duration-700
            group-hover:scale-105
          "
        />

        {/* Room Category */}
        <span className="
          absolute bottom-4 left-4
          bg-[#292820]
          px-4 py-2
          text-[10px] uppercase tracking-widest
          text-white
        ">
          {room.category}
        </span>
      </Link>

      {/* Room Information */}
      <div className="p-6">

        {/* Name and Price */}
        <div className="
          flex items-start justify-between
          gap-4
        ">
          <div>
            <h3 className="font-display text-2xl text-[#292820]">
              {room.name}
            </h3>

            <p className="mt-2 text-xs text-stone-500">
              {room.size} · {room.beds}
            </p>
          </div>

          <div className="whitespace-nowrap text-right">
            <strong className="font-display text-xl text-[#292820]">
              {formatINR(room.price)}
            </strong>

            <span className="
              mt-1 block
              text-[9px] uppercase tracking-widest
              text-stone-400
            ">
              Per Night
            </span>
          </div>
        </div>

        {/* Room Footer */}
        <div className="
          mt-6 flex items-center
          justify-between gap-3
          border-t border-[#eee7dc]
          pt-5
        ">
          <span className="
            flex items-center gap-2
            text-xs text-stone-500
          ">
            <Users size={14} strokeWidth={1.6} />
            Up to {room.guests} guests
          </span>

          <Link
            to={roomLink}
            className="
              flex items-center gap-2
              text-[10px] font-bold
              uppercase tracking-widest
              text-[#8d673f]
              transition-colors duration-200
              hover:text-[#292820]
            "
          >
            View Room
            <ArrowUpRight size={15} strokeWidth={1.6} />
          </Link>
        </div>
      </div>
    </article>
  );
}
