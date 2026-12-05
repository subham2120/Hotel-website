
import { Link } from 'react-router-dom';
import { ArrowUpRight, Users } from 'lucide-react';
import { formatINR } from '../../data/rooms';

export default function RoomCard({ room }) {
    const roomLink = `/rooms/${room.id}`;

    return (
        <article
            className="
                group relative
                overflow-hidden
                rounded-lg
                border border-[#eee7dc]
                bg-[#fffdfa]
                shadow-[0_3px_12px_rgba(46,36,23,0.03)]
                transition-all duration-300 ease-out
                hover:-translate-y-1.5
                hover:border-[#d9c5a8]
                hover:shadow-[0_16px_35px_rgba(46,36,23,0.10)]
                focus-within:ring-2
                focus-within:ring-[#9a7041]/40
            "
        >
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
                        h-72 w-full
                        rounded-none
                        object-cover
                        transition-transform duration-700 ease-out
                        group-hover:scale-105
                    "
                />

                {/* Subtle image overlay */}
                <div
                    className="
                        pointer-events-none
                        absolute inset-0
                        bg-black/0
                        transition-colors duration-500
                        group-hover:bg-black/10
                    "
                />

                {/* Room Category */}
                <span
                    className="
                        absolute bottom-4 left-4
                        rounded-sm
                        bg-[#292820]
                        px-4 py-2
                        text-[10px] uppercase tracking-widest
                        text-white
                        transition-all duration-300
                        group-hover:bg-[#8d673f]
                    "
                >
                    {room.category}
                </span>
            </Link>

            {/* Room Information */}
            <Link
                to={roomLink}
                className="
                    block p-6
                    outline-none
                    focus-visible:ring-2
                    focus-visible:ring-inset
                    focus-visible:ring-[#9a7041]
                "
                aria-label={`View details of ${room.name}`}
            >
                {/* Name and Price */}
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h3
                            className="
                                font-display text-2xl
                                text-[#292820]
                                transition-colors duration-300
                                group-hover:text-[#8d673f]
                            "
                        >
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

                        <span
                            className="
                                mt-1 block
                                text-[9px] uppercase tracking-widest
                                text-stone-400
                            "
                        >
                            Per Night
                        </span>
                    </div>
                </div>

                {/* Room Footer */}
                <div
                    className="
                        mt-6 flex items-center
                        justify-between gap-3
                        border-t border-[#eee7dc]
                        pt-5
                    "
                >
                    <span className="flex items-center gap-2 text-xs text-stone-500">
                        <Users size={14} strokeWidth={1.6} />
                        Up to {room.guests} guests
                    </span>

                    <span
                        className="
                            flex items-center gap-2
                            text-[10px] font-bold
                            uppercase tracking-widest
                            text-[#8d673f]
                            transition-all duration-300
                            group-hover:gap-3
                            group-hover:text-[#292820]
                        "
                    >
                        View Room
                        <ArrowUpRight
                            size={15}
                            strokeWidth={1.6}
                            className="
                                transition-transform duration-300
                                group-hover:translate-x-1
                                group-hover:-translate-y-1
                            "
                        />
                    </span>
                </div>
            </Link>
        </article>
    );
}
