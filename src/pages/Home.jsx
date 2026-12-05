
import { motion } from 'framer-motion';
import {
    ArrowUpRight,
    ArrowDown,
    Utensils,
    Waves,
    Flower2,
    CarFront
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

import Button from '../components/common/Button';
import RoomCard from '../components/home/RoomCard';
import { getTestimonials, getOffers } from '../data/rooms';
import { getRoomList } from '../services/roomService';
import { subscribeNewsletter } from '../services/bookingService';

const heroImage =
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2200&q=90';

export default function Home() {
    const roomList = getRoomList();
    const reviewList = getTestimonials();
    const offerList = getOffers();

    const today = new Date().toISOString().slice(0, 10);

    const comforts = [
        [Waves, 'Wellness', 'A calm space to slow down and recharge.'],
        [Utensils, 'Bengal on a plate', 'Local favourites and much-loved classics.'],
        [Flower2, 'Warm hospitality', 'Personal attention, always with a smile.'],
        [CarFront, 'City assistance', 'Airport transfers and local guidance.']
    ];

    return (
        <>
            {/* HERO SECTION */}
            <section
                className="relative flex min-h-[88vh] items-center bg-cover bg-center"
                style={{
                    backgroundImage: `linear-gradient(90deg,rgba(24,25,21,.78),rgba(24,25,21,.18)),url('${heroImage}')`
                }}
            >
                <div className="mx-auto w-full max-w-7xl px-6 pt-32 lg:px-10">
                    <motion.div
                        initial={{ opacity: 0, y: 22 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.75 }}
                        className="max-w-3xl text-white"
                    >
                        <p className="eyebrow text-[#d9bb91]">
                            A WARM WELCOME TO THE CITY OF JOY
                        </p>

                        <h1 className="mt-6 font-display text-5xl leading-[1.08] md:text-7xl">
                            Kolkata, with
                            <br />
                            <em className="font-normal text-[#e2c49b]">
                                a little more heart.
                            </em>
                        </h1>

                        <p className="mt-7 max-w-xl text-base leading-8 text-white/80">
                            Come home to gracious Bengali hospitality, heritage-inspired
                            spaces and all the comforts of a thoughtfully modern stay.
                        </p>

                        <div className="mt-9 flex flex-wrap gap-3">
                            <Button to="/rooms">
                                Explore rooms <ArrowUpRight size={15} />
                            </Button>

                            <Button to="/about" variant="outline">
                                Discover our story
                            </Button>
                        </div>
                    </motion.div>
                </div>

                <div className="absolute bottom-7 right-8 hidden items-center gap-3 text-[10px] uppercase tracking-[.22em] text-white/70 md:flex">
                    <ArrowDown size={15} />
                    Discover The Rajbari
                </div>
            </section>

            {/* BOOKING SEARCH */}
            <section className="relative z-10 -mt-1 overflow-hidden rounded-lg bg-[#f6f1e9] px-5 py-7 md:-mt-10 md:mx-auto md:max-w-6xl md:px-8 md:shadow-xl">
                <div className="mb-5 flex items-center justify-between">
                    <p className="eyebrow text-[#8d673f]">PLAN YOUR VISIT</p>
                    <span className="text-xs text-stone-500">
                        Best available room rates
                    </span>
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        const f = new FormData(e.currentTarget);

                        location.href = `/rooms?checkIn=${f.get('checkIn')}&checkOut=${f.get('checkOut')}&guests=${f.get('guests')}`;
                    }}
                    className="grid gap-4 md:grid-cols-4 md:items-end"
                >
                    <label className="field-label">
                        Check-in
                        <input
                            name="checkIn"
                            type="date"
                            required
                            min={today}
                            className="field-input"
                        />
                    </label>

                    <label className="field-label">
                        Check-out
                        <input
                            name="checkOut"
                            type="date"
                            required
                            min={today}
                            className="field-input"
                        />
                    </label>

                    <label className="field-label">
                        Guests
                        <select name="guests" defaultValue="2" className="field-input">
                            <option value="1">1 Guest</option>
                            <option value="2">2 Guests</option>
                            <option value="3">3 Guests</option>
                            <option value="4">4 Guests</option>
                        </select>
                    </label>

                    <button
                        type="submit"
                        className="btn-primary rounded-[5px] px-6 py-[15px] text-xs font-bold uppercase tracking-[.14em]"
                    >
                        Check availability
                        <ArrowUpRight className="ml-2 inline" size={14} />
                    </button>
                </form>
            </section>

            {/* ABOUT INTRODUCTION */}
            <section className="section-wrap">
                <div className="mx-auto grid max-w-7xl gap-12 px-6 md:grid-cols-2 md:items-center lg:px-10">
                    <div>
                        <p className="eyebrow text-[#9a7041]">
                            THE SPIRIT OF OLD CALCUTTA
                        </p>

                        <h2 className="section-title">
                            A familiar warmth.
                            <br />
                            <em>A different kind of stay.</em>
                        </h2>

                        <p className="mt-6 max-w-lg text-[15px] leading-8 text-stone-600">
                            The Rajbari brings together the character of Bengal and the
                            ease of contemporary hospitality. Think sunlit verandahs,
                            tactile natural materials, attentive service and the
                            unhurried pleasure of feeling at home.
                        </p>

                        <p className="mt-4 max-w-lg text-[15px] leading-8 text-stone-600">
                            Whether you are here for work, family or a weekend in the
                            city, we make room for the moments that matter.
                        </p>

                        <Button to="/about" className="mt-8">
                            Know our story <ArrowUpRight size={15} />
                        </Button>
                    </div>

                    <div className="relative">
                        <img
                            className="h-[460px] w-full rounded-md object-cover"
                            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85"
                            alt="Warm heritage-inspired hotel sitting room"
                        />

                        <div className="absolute -bottom-6 -left-5 hidden rounded-md bg-[#6f302b] px-7 py-6 text-white md:block">
                            <p className="font-display text-3xl">নমস্কার</p>
                            <p className="mt-1 text-[10px] tracking-[.16em]">
                                WELCOME TO KOLKATA
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ROOMS */}
            <section className="section-wrap bg-[#f6f1e9]">
                <div className="mx-auto max-w-7xl px-6 lg:px-10">
                    <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
                        <div>
                            <p className="eyebrow text-[#9a7041]">
                                REST EASY, STAY A WHILE
                            </p>
                            <h2 className="section-title">
                                Rooms made for <em>unwinding.</em>
                            </h2>
                        </div>

                        <Link
                            to="/rooms"
                            className="text-xs font-bold uppercase tracking-widest text-[#8d673f]"
                        >
                            View all rooms ↗
                        </Link>
                    </div>

                    <div className="grid gap-7 md:grid-cols-3">
                        {roomList.map((room) => (
                            <RoomCard key={room.id} room={room} />
                        ))}
                    </div>
                </div>
            </section>

            {/* HOTEL COMFORTS */}
            <section className="section-wrap">
                <div className="mx-auto max-w-7xl px-6 lg:px-10">
                    <div className="text-center">
                        <p className="eyebrow text-[#9a7041]">
                            THOUGHTFUL IN EVERY WAY
                        </p>
                        <h2 className="section-title">
                            Little comforts.
                            <br />
                            <em>Lasting memories.</em>
                        </h2>
                    </div>

                    <div className="mt-14 grid gap-10 sm:grid-cols-2 md:grid-cols-4">
                        {comforts.map(([Icon, title, desc]) => (
                            <div key={title} className="text-center">
                                <Icon
                                    className="mx-auto text-[#9a7041]"
                                    size={30}
                                    strokeWidth={1.35}
                                />

                                <h3 className="mt-5 font-display text-xl">
                                    {title}
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-stone-500">
                                    {desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* RESTAURANT FEATURE */}
            <section
                className="relative bg-cover bg-center py-28 text-white"
                style={{
                    backgroundImage:
                        "linear-gradient(rgba(24,25,21,.72),rgba(24,25,21,.68)),url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2000&q=85')"
                }}
            >
                <div className="mx-auto max-w-4xl px-6 text-center">
                    <p className="eyebrow text-[#e2c49b]">
                        A TASTE OF BENGAL
                    </p>

                    <h2 className="section-title text-white">
                        Pull up a chair.
                        <br />
                        <em>There is always room.</em>
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/75">
                        From a leisurely Bengali breakfast to a comforting evening
                        meal, discover familiar flavours served with care.
                    </p>

                    <Button to="/restaurant" className="mt-8">
                        Explore dining
                    </Button>
                </div>
            </section>

            {/* OFFERS */}
            <section className="section-wrap">
                <div className="mx-auto grid max-w-7xl gap-10 px-6 md:grid-cols-[.85fr_1.15fr] md:items-center lg:px-10">
                    <div>
                        <p className="eyebrow text-[#9a7041]">
                            A LITTLE SOMETHING EXTRA
                        </p>

                        <h2 className="section-title">
                            Make your next stay
                            <br />
                            <em>more memorable.</em>
                        </h2>

                        <p className="mt-5 text-sm leading-7 text-stone-600">
                            Plan ahead, stay a little longer or bring the family
                            along. Explore our sample stay packages and speak with
                            our team for a tailored visit.
                        </p>

                        <Button to="/contact" className="mt-7">
                            Ask about offers
                        </Button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {offerList.length ? (
                            offerList.slice(0, 2).map((offer, index) => (
                                <article
                                    key={offer.id}
                                    className={`overflow-hidden rounded-lg p-7 ${
                                        index === 0
                                            ? 'bg-[#6f302b] text-white'
                                            : 'bg-[#f6f1e9] text-[#292820]'
                                    }`}
                                >
                                    <p className="eyebrow opacity-70">
                                        SPECIAL OFFER · {offer.discount}% OFF
                                    </p>

                                    <h3 className="mt-5 font-display text-2xl">
                                        {offer.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 opacity-75">
                                        Ask our team for details and availability.
                                    </p>
                                </article>
                            ))
                        ) : (
                            <>
                                <article className="overflow-hidden rounded-lg bg-[#6f302b] p-7 text-white">
                                    <p className="eyebrow text-[#e7cba9]">
                                        EARLY PLANS
                                    </p>

                                    <h3 className="mt-5 font-display text-2xl">
                                        Plan Ahead
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-white/75">
                                        A thoughtful rate for guests who like to
                                        plan their Kolkata visit in advance.
                                    </p>
                                </article>

                                <article className="overflow-hidden rounded-lg bg-[#f6f1e9] p-7">
                                    <p className="eyebrow text-[#9a7041]">
                                        LONGER STAYS
                                    </p>

                                    <h3 className="mt-5 font-display text-2xl">
                                        Stay a Little More
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-stone-600">
                                        Settle in and enjoy more time to explore
                                        the city at your own pace.
                                    </p>
                                </article>
                            </>
                        )}
                    </div>
                </div>
            </section>

            {/* GALLERY PREVIEW */}
            <section className="bg-[#f6f1e9] py-16">
                <div className="mx-auto max-w-7xl px-6 lg:px-10">
                    <div className="mb-8 flex items-end justify-between gap-4">
                        <div>
                            <p className="eyebrow text-[#9a7041]">
                                A CLOSER LOOK
                            </p>
                            <h2 className="mt-3 font-display text-3xl md:text-4xl">
                                A few favourite <em>corners.</em>
                            </h2>
                        </div>

                        <Link
                            to="/gallery"
                            className="text-xs font-bold uppercase tracking-widest text-[#8d673f]"
                        >
                            View gallery ↗
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                        <img
                            className="h-44 w-full rounded-md object-cover md:h-56"
                            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=80"
                            alt="Hotel lounge"
                            loading="lazy"
                        />

                        <img
                            className="h-44 w-full rounded-md object-cover md:h-56"
                            src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=700&q=80"
                            alt="Guest room"
                            loading="lazy"
                        />

                        <img
                            className="h-44 w-full rounded-md object-cover md:h-56"
                            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=80"
                            alt="Restaurant"
                            loading="lazy"
                        />

                        <img
                            className="h-44 w-full rounded-md object-cover md:h-56"
                            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=700&q=80"
                            alt="Hotel interior"
                            loading="lazy"
                        />
                    </div>
                </div>
            </section>

            {/* GUEST REVIEWS */}
            <section className="section-wrap bg-[#f6f1e9]">
                <div className="mx-auto max-w-6xl px-6 text-center">
                    <p className="eyebrow text-[#9a7041]">
                        KIND WORDS FROM OUR GUESTS
                    </p>

                    <h2 className="section-title">
                        A stay worth <em>remembering.</em>
                    </h2>

                    <div className="mt-12 grid gap-6 md:grid-cols-3">
                        {reviewList.map((review) => (
                            <blockquote
                                key={review.name}
                                className="overflow-hidden rounded-lg border border-[#e8dfd2] bg-[#fffdfa] p-7 text-left"
                            >
                                <p className="text-[#a47a49]">★★★★★</p>

                                <p className="mt-5 font-display text-lg leading-8">
                                    “{review.quote}”
                                </p>

                                <p className="mt-6 text-xs font-bold uppercase tracking-widest">
                                    {review.name}
                                </p>

                                <p className="mt-1 text-xs text-stone-500">
                                    {review.place}
                                </p>
                            </blockquote>
                        ))}
                    </div>
                </div>
            </section>

            {/* NEWSLETTER */}
            <section className="bg-[#292820] px-6 py-20 text-white">
                <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 md:flex-row md:items-center">
                    <div>
                        <p className="eyebrow text-[#d9bb91]">
                            NOTES FROM THE RAJBARI
                        </p>

                        <h2 className="mt-4 font-display text-3xl md:text-4xl">
                            A little Kolkata, <em>in your inbox.</em>
                        </h2>

                        <p className="mt-3 text-sm text-white/60">
                            Occasional updates, seasonal menus and special stays.
                        </p>
                    </div>

                    <form
                        onSubmit={async (e) => {
                            e.preventDefault();

                            const form = e.currentTarget;
                            const email = new FormData(form).get('email');

                            try {
                                const result = await subscribeNewsletter(email);

                                toast.success(
                                    result.demo
                                        ? 'You are subscribed in demo mode.'
                                        : 'Thank you for subscribing.'
                                );

                                form.reset();
                            } catch (error) {
                                toast.error(error.message);
                            }
                        }}
                        className="flex w-full max-w-md overflow-hidden rounded-none border-b border-white/40"
                    >
                        <input
                            required
                            name="email"
                            type="email"
                            placeholder="Your email address"
                            className="w-full rounded-none bg-transparent py-4 text-sm outline-none"
                        />

                        <button
                            type="submit"
                            className="rounded-none text-xs font-bold uppercase tracking-widest text-[#e2c49b]"
                        >
                            Subscribe ↗
                        </button>
                    </form>
                </div>
            </section>
        </>
    );
}
