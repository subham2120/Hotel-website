import { useEffect, useState } from 'react';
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
import { getAllSiteContent } from '../services/siteContentService';
import { getSiteImages } from '../services/siteImageService';

export default function Home() {
    const [siteContent, setSiteContent] = useState({});
    const [siteImages, setSiteImages] = useState([]);

    useEffect(() => {
        async function loadWebsiteData() {
            try {
                const [content, images] = await Promise.all([
                    getAllSiteContent(),
                    getSiteImages()
                ]);

                setSiteContent(content);
                setSiteImages(images);
            } catch (error) {
                console.error('Website content loading error:', error);
            }
        }

        loadWebsiteData();
    }, []);

    const homeContent = siteContent.home || {};
    const aboutContent = siteContent.about || {};

    const getImage = (key, fallback) => {
        return siteImages.find(image => image.image_key === key)?.image_url || fallback;
    };

    // Keep this inside Home because getImage uses component state.
    const heroImage = getImage(
        'home-hero',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2200&q=90'
    );
    const roomList = getRoomList();
    const reviewList = getTestimonials();
    const offerList = getOffers();

    const formatLocalDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    const addDays = (dateString, days) => {
        const [year, month, day] = dateString.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        date.setDate(date.getDate() + days);

        return formatLocalDate(date);
    };

    const today = formatLocalDate(new Date());

    const [checkIn, setCheckIn] = useState(today);
    const [checkOut, setCheckOut] = useState(addDays(today, 1));

    const comforts = [
        [Waves, 'Wellness', 'A calm space to slow down and recharge.'],
        [Utensils, 'Bengal on a plate', 'Local favourites and much-loved classics.'],
        [Flower2, 'Warm hospitality', 'Personal attention, always with a smile.'],
        [CarFront, 'City assistance', 'Airport transfers and local guidance.']
    ];

    const galleryPreviewItems = [
        {
            src: getImage(
                'home-gallery-1',
                'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=80'
            ),
            alt: 'Hotel lounge'
        },
        {
            src: getImage(
                'home-gallery-2',
                'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=700&q=80'
            ),
            alt: 'Guest room'
        },
        {
            src: getImage(
                'home-gallery-3',
                'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=80'
            ),
            alt: 'Restaurant'
        },
        {
            src: getImage(
                'home-gallery-4',
                'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=700&q=80'
            ),
            alt: 'Hotel interior'
        }
    ];

    return (
        <>
            {/* HERO SECTION */}
            <section className="relative flex min-h-[74vh] items-center overflow-hidden bg-[#292820] py-20 md:min-h-[82vh]">
                {/* Animated background image */}
                <motion.div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `url('${heroImage}')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                    }}
                    animate={{ scale: [1, 1.06, 1] }}
                    transition={{
                        duration: 24,
                        repeat: Infinity,
                        ease: 'easeInOut'
                    }}
                />

                {/* Dark overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#181915]/90 via-[#181915]/55 to-[#181915]/20" />

                {/* Hero content */}
                <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pt-16 sm:px-6 lg:px-10 lg:pt-24">
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={{
                            hidden: {},
                            visible: {
                                transition: {
                                    staggerChildren: 0.22,
                                    delayChildren: 0.25
                                }
                            }
                        }}
                        className="max-w-3xl text-white"
                    >
                        <motion.p
                            variants={{
                                hidden: { opacity: 0, y: 20 },
                                visible: { opacity: 1, y: 0 }
                            }}
                            transition={{ duration: 0.8 }}
                            className="eyebrow text-[#d9bb91]"
                        >
                            {homeContent.eyebrow || 'A WARM WELCOME TO THE CITY OF JOY'}
                        </motion.p>

                        <motion.h1
                            variants={{
                                hidden: { opacity: 0, y: 35 },
                                visible: { opacity: 1, y: 0 }
                            }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                            className="mt-4 font-display text-4xl leading-[1.1] sm:text-5xl md:mt-6 md:text-7xl"
                        >
                            {homeContent.heading || (
                                <>
                                    Kolkata, with
                                    <br />
                                    <em className="font-normal text-[#e2c49b]">
                                        a little more heart.
                                    </em>
                                </>
                            )}
                        </motion.h1>

                        <motion.p
                            variants={{
                                hidden: { opacity: 0, y: 25 },
                                visible: { opacity: 1, y: 0 }
                            }}
                            transition={{ duration: 0.8 }}
                            className="mt-5 max-w-xl text-sm leading-7 text-white/80 sm:text-base sm:leading-8 md:mt-7"
                        >
                            {homeContent.description ||
                                'Come home to gracious Bengali hospitality, heritage-inspired spaces and all the comforts of a thoughtfully modern stay.'}
                        </motion.p>

                        <motion.div
                            variants={{
                                hidden: { opacity: 0, y: 20 },
                                visible: { opacity: 1, y: 0 }
                            }}
                            transition={{ duration: 0.8 }}
                            className="mt-7 flex flex-wrap gap-3 md:mt-9"
                        >
                            <Button to="/rooms">
                                Explore rooms <ArrowUpRight size={15} />
                            </Button>

                            <Button to="/about" variant="outline">
                                Discover our story
                            </Button>
                        </motion.div>
                    </motion.div>
                </div>

                {/* Scroll indicator */}
                <motion.div
                    animate={{ y: [0, 9, 0], opacity: [0.6, 1, 0.6] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute bottom-7 right-8 z-10 hidden items-center gap-3 text-[10px] uppercase tracking-[.22em] text-white/70 md:flex"
                >
                    <ArrowDown size={15} />
                    Discover The Rajbari
                </motion.div>
            </section>

            {/* BOOKING SEARCH */}
            <div className="px-4 py-6 sm:px-6 md:py-8">
                <section className="relative z-10 mx-auto max-w-6xl overflow-hidden rounded-xl border border-[#e5dccb] bg-[#f6f1e9] p-5 sm:p-7 md:shadow-lg">
                    <div className="mb-4 flex flex-col gap-1 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="eyebrow text-[#8d673f]">PLAN YOUR VISIT</p>
                        <span className="text-xs text-stone-500">
                            Best available room rates
                        </span>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();

                            if (checkOut <= checkIn) {
                                toast.error('Check-out must be after check-in.');
                                return;
                            }

                            location.href = `/rooms?checkIn=${checkIn}&checkOut=${checkOut}&guests=${e.currentTarget.guests.value}`;
                        }}
                        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
                    >
                        <label className="field-label">
                            Check-in
                            <input
                                name="checkIn"
                                type="date"
                                required
                                min={today}
                                value={checkIn}
                                onChange={(e) => {
                                    const selectedDate = e.target.value;

                                    setCheckIn(selectedDate);

                                    if (selectedDate) {
                                        setCheckOut(addDays(selectedDate, 1));
                                    }
                                }}
                                className="field-input mt-1.5 w-full rounded-lg border border-[#dfd4c0] bg-white px-3.5 py-2.5 text-sm"
                            />
                        </label>

                        <label className="field-label">
                            Check-out
                            <input
                                name="checkOut"
                                type="date"
                                required
                                min={addDays(checkIn, 1)}
                                value={checkOut}
                                onChange={(e) => setCheckOut(e.target.value)}
                                className="field-input mt-1.5 w-full rounded-lg border border-[#dfd4c0] bg-white px-3.5 py-2.5 text-sm"
                            />
                        </label>

                        <label className="field-label">
                            Guests
                            <select
                                name="guests"
                                defaultValue="2"
                                className="field-input mt-1.5 w-full rounded-lg border border-[#dfd4c0] bg-white px-3.5 py-2.5 text-sm"
                            >
                                <option value="1">1 Guest</option>
                                <option value="2">2 Guests</option>
                                <option value="3">3 Guests</option>
                                <option value="4">4 Guests</option>
                            </select>
                        </label>

                        <button
                            type="submit"
                            className="btn-primary flex w-full items-center justify-center rounded-lg px-5 py-3 text-xs font-bold uppercase tracking-[.14em]"
                        >
                            Check availability
                            <ArrowUpRight className="ml-2 inline" size={14} />
                        </button>
                    </form>
                </section>
            </div>

            {/* ABOUT INTRODUCTION */}
            <section className="section-wrap py-12 md:py-16">
                <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-6 md:grid-cols-2 md:items-center lg:px-10">
                    <div>
                        <p className="eyebrow text-[#9a7041]">
                            THE SPIRIT OF OLD CALCUTTA
                        </p>

                        <h2 className="section-title mt-2">
                            A familiar warmth.
                            <br />
                            <em>A different kind of stay.</em>
                        </h2>

                        <p className="mt-5 max-w-lg text-[15px] leading-8 text-stone-600">
                            {aboutContent.description ||
                                'The Rajbari brings together the character of Bengal and the ease of contemporary hospitality. Think sunlit verandahs, tactile natural materials, attentive service and the unhurried pleasure of feeling at home.'}
                        </p>

                        <p className="mt-4 max-w-lg text-[15px] leading-8 text-stone-600">
                            Whether you are here for work, family or a weekend in the
                            city, we make room for the moments that matter.
                        </p>

                        <Button to="/about" className="mt-7">
                            Know our story <ArrowUpRight size={15} />
                        </Button>
                    </div>

                    <div className="relative pb-4 md:pb-0">
                        <img
                            className="h-[320px] w-full rounded-xl border border-stone-200 object-cover sm:h-[390px]"
                            src={getImage(
                                'home-about',
                                'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85'
                            )}
                            alt="Warm heritage-inspired hotel sitting room"
                            loading="lazy"
                        />

                        <div className="mt-3 rounded-lg bg-[#6f302b] px-5 py-4 text-white md:absolute md:-bottom-6 md:-left-5 md:mt-0 md:px-7 md:py-6">
                            <p className="font-display text-2xl md:text-3xl">নমস্কার</p>
                            <p className="mt-1 text-[10px] tracking-[.16em]">
                                WELCOME TO KOLKATA
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ROOMS */}
            <section className="section-wrap border-y border-[#e9e1d2] bg-[#f6f1e9] py-14">
                <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="eyebrow text-[#9a7041]">
                                REST EASY, STAY A WHILE
                            </p>
                            <h2 className="section-title mt-2">
                                Rooms made for <em>unwinding.</em>
                            </h2>
                        </div>

                        <Link
                            to="/rooms"
                            className="text-xs font-bold uppercase tracking-widest text-[#8d673f] hover:underline"
                        >
                            View all rooms ↗
                        </Link>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
                        {roomList.map((room) => (
                            <RoomCard key={room.id} room={room} />
                        ))}
                    </div>
                </div>
            </section>

            {/* HOTEL COMFORTS */}
            <section className="section-wrap py-14 md:py-16">
                <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
                    <div className="text-center">
                        <p className="eyebrow text-[#9a7041]">
                            THOUGHTFUL IN EVERY WAY
                        </p>
                        <h2 className="section-title mt-2">
                            Little comforts.
                            <br />
                            <em>Lasting memories.</em>
                        </h2>
                    </div>

                    <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {comforts.map(([Icon, title, desc]) => (
                            <div
                                key={title}
                                className="rounded-xl border border-stone-200 bg-white p-6 text-center"
                            >
                                <Icon
                                    className="mx-auto text-[#9a7041]"
                                    size={28}
                                    strokeWidth={1.35}
                                />

                                <h3 className="mt-4 font-display text-xl">
                                    {title}
                                </h3>

                                <p className="mt-2.5 text-sm leading-7 text-stone-500">
                                    {desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* RESTAURANT FEATURE */}
            <section
                className="relative bg-cover bg-center py-20 text-white"
                style={{
                    backgroundImage: `linear-gradient(rgba(24,25,21,.75),rgba(24,25,21,.7)),url('${getImage(
                        'home-restaurant',
                        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2000&q=85'
                    )}')`
                }}
            >
                <div className="mx-auto max-w-4xl px-5 text-center sm:px-6">
                    <p className="eyebrow text-[#e2c49b]">
                        A TASTE OF BENGAL
                    </p>

                    <h2 className="section-title mt-2 text-white">
                        Pull up a chair.
                        <br />
                        <em>There is always room.</em>
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/80">
                        From a leisurely Bengali breakfast to a comforting evening
                        meal, discover familiar flavours served with care.
                    </p>

                    <Button to="/restaurant" className="mt-8">
                        Explore dining
                    </Button>
                </div>
            </section>

            {/* OFFERS */}
            <section className="section-wrap py-14 md:py-16">
                <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-6 md:grid-cols-[.85fr_1.15fr] md:items-center lg:px-10">
                    <div>
                        <p className="eyebrow text-[#9a7041]">
                            A LITTLE SOMETHING EXTRA
                        </p>

                        <h2 className="section-title mt-2">
                            Make your next stay
                            <br />
                            <em>more memorable.</em>
                        </h2>

                        <p className="mt-4 text-sm leading-7 text-stone-600">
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
                                    className={`overflow-hidden rounded-xl border p-6 sm:p-7 ${
                                        index === 0
                                            ? 'border-[#6f302b] bg-[#6f302b] text-white'
                                            : 'border-[#e5dccb] bg-[#f6f1e9] text-[#292820]'
                                    }`}
                                >
                                    <p className="eyebrow opacity-75">
                                        SPECIAL OFFER · {offer.discount}% OFF
                                    </p>

                                    <h3 className="mt-4 font-display text-2xl">
                                        {offer.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 opacity-80">
                                        Ask our team for details and availability.
                                    </p>
                                </article>
                            ))
                        ) : (
                            <>
                                <article className="overflow-hidden rounded-xl border border-[#6f302b] bg-[#6f302b] p-6 text-white sm:p-7">
                                    <p className="eyebrow text-[#e7cba9]">
                                        EARLY PLANS
                                    </p>

                                    <h3 className="mt-4 font-display text-2xl">
                                        Plan Ahead
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-white/80">
                                        A thoughtful rate for guests who like to
                                        plan their Kolkata visit in advance.
                                    </p>
                                </article>

                                <article className="overflow-hidden rounded-xl border border-[#e5dccb] bg-[#f6f1e9] p-6 sm:p-7">
                                    <p className="eyebrow text-[#9a7041]">
                                        LONGER STAYS
                                    </p>

                                    <h3 className="mt-4 font-display text-2xl">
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
            <section className="border-t border-[#e9e1d2] bg-[#f6f1e9] py-12">
                <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
                    <div className="mb-7 flex items-end justify-between gap-4">
                        <div>
                            <p className="eyebrow text-[#9a7041]">
                                A CLOSER LOOK
                            </p>
                            <h2 className="mt-2 font-display text-3xl md:text-4xl">
                                A few favourite <em>corners.</em>
                            </h2>
                        </div>

                        <Link
                            to="/gallery"
                            className="text-xs font-bold uppercase tracking-widest text-[#8d673f] hover:underline"
                        >
                            View gallery ↗
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
                        {galleryPreviewItems.map((item) => (
                            <img
                                key={item.alt}
                                className="h-40 w-full rounded-xl border border-[#e5dccb] object-cover sm:h-52 md:h-56"
                                src={item.src}
                                alt={item.alt}
                                loading="lazy"
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* GUEST REVIEWS */}
            <section className="section-wrap bg-[#f6f1e9] pb-16 pt-6">
                <div className="mx-auto max-w-6xl px-5 text-center sm:px-6">
                    <p className="eyebrow text-[#9a7041]">
                        KIND WORDS FROM OUR GUESTS
                    </p>

                    <h2 className="section-title mt-2">
                        A stay worth <em>remembering.</em>
                    </h2>

                    <div className="mt-8 grid gap-5 md:grid-cols-3">
                        {reviewList.map((review) => (
                            <blockquote
                                key={review.name}
                                className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#e5dccb] bg-[#fffdfa] p-6 text-left sm:p-7"
                            >
                                <div>
                                    <p className="text-sm text-[#a47a49]">★★★★★</p>

                                    <p className="mt-4 font-display text-lg leading-8">
                                        “{review.quote}”
                                    </p>
                                </div>

                                <div className="mt-6 border-t border-stone-100 pt-4">
                                    <p className="text-xs font-bold uppercase tracking-widest">
                                        {review.name}
                                    </p>

                                    <p className="mt-1 text-xs text-stone-500">
                                        {review.place}
                                    </p>
                                </div>
                            </blockquote>
                        ))}
                    </div>
                </div>
            </section>

            {/* NEWSLETTER */}
            <section className="bg-[#292820] px-5 py-14 text-white sm:px-6">
                <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 md:flex-row md:items-center">
                    <div>
                        <p className="eyebrow text-[#d9bb91]">
                            NOTES FROM THE RAJBARI
                        </p>

                        <h2 className="mt-3 font-display text-3xl md:text-4xl">
                            A little Kolkata, <em>in your inbox.</em>
                        </h2>

                        <p className="mt-2.5 text-sm text-white/65">
                            Occasional updates, seasonal menus and special stays.
                        </p>
                    </div>

                    <form
                        onSubmit={async (e) => {
                            e.preventDefault();

                            const form = e.currentTarget;
                            const email = new FormData(form).get('email');

                            try {
                                await subscribeNewsletter(email);

                                toast.success('Thank you for subscribing.');

                                form.reset();
                            } catch (error) {
                                toast.error(error.message);
                            }
                        }}
                        className="flex w-full max-w-md items-center gap-2 border-b border-white/40 pb-1 focus-within:border-[#e2c49b]"
                    >
                        <input
                            required
                            name="email"
                            type="email"
                            placeholder="Your email address"
                            className="w-full bg-transparent py-3 text-sm text-white placeholder:text-white/45 outline-none"
                        />

                        <button
                            type="submit"
                            className="shrink-0 text-xs font-bold uppercase tracking-widest text-[#e2c49b] transition hover:text-white"
                        >
                            Subscribe ↗
                        </button>
                    </form>
                </div>
            </section>
        </>
    );
}