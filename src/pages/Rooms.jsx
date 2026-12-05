
import { motion } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';

import PageHero from '../components/common/PageHero';
import RoomCard from '../components/home/RoomCard';
import { getRoomList } from '../services/roomService';
import { formatINR } from '../data/rooms';

const containerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.12
        }
    }
};

const cardVariants = {
    hidden: {
        opacity: 0,
        y: 18
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.5,
            ease: 'easeOut'
        }
    }
};

export default function Rooms() {
    const [params] = useSearchParams();

    // Guest filter from URL
    const guests = Math.max(1, Number(params.get('guests')) || 1);

    // Get all room categories
    const rooms = getRoomList();

    // Filter rooms according to guest capacity
    const filteredRooms = rooms.filter(
        (room) => Number(room.guests) >= guests
    );

    // Calculate starting price dynamically
    const startingPrice = filteredRooms.length
        ? Math.min(...filteredRooms.map((room) => Number(room.price)))
        : null;

    return (
        <>
            {/* PAGE BANNER */}
            <PageHero
                title="Rooms & Suites"
                subtitle="Heritage-inspired character, contemporary comforts and a warm Kolkata welcome."
                image="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=85"
            />

            {/* ROOMS SECTION */}
            <section className="section-wrap bg-cream">
                <div className="mx-auto max-w-7xl px-6 lg:px-10">

                    {/* SECTION HEADING */}
                    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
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

                    {/* ROOM CARDS */}
                    {filteredRooms.length > 0 ? (
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="
                                grid grid-cols-1 gap-7
                                sm:grid-cols-2
                                lg:grid-cols-3
                            "
                        >
                            {filteredRooms.map((room) => (
                                <motion.div
                                    key={room.id}
                                    variants={cardVariants}
                                >
                                    <RoomCard room={room} />
                                </motion.div>
                            ))}
                        </motion.div>
                    ) : (
                        /* EMPTY STATE */
                        <div className="
                            overflow-hidden rounded-lg
                            border border-[#eee7dc]
                            bg-[#fffdfa]
                            px-6 py-14
                            text-center
                            shadow-[0_3px_12px_rgba(46,36,23,0.03)]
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
