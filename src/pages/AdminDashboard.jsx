
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  BedDouble,
  CalendarDays,
  Users,
  Images,
  MessageSquare,
  Tags,
  LogOut,
  Menu,
  X,
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
  XCircle,
  IndianRupee,
  TrendingUp,
  Hotel,
  Search,
  ArrowUpRight,
  Star
} from 'lucide-react';

import {
  rooms as seedRooms,
  testimonials as seedTestimonials,
  formatINR
} from '../data/rooms';

import {
  getBookings,
  updateBookingStatus
} from '../services/bookingService';

import toast from 'react-hot-toast';
import useLocalStorage from '../hooks/useLocalStorage';

const KEYS = {
  rooms: 'rajbari-admin-rooms',
  gallery: 'rajbari-admin-gallery',
  testimonials: 'rajbari-admin-testimonials',
  offers: 'rajbari-admin-offers'
};

const seedGallery = [
  {
    id: 'g1',
    title: 'Heritage Lounge',
    url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'g2',
    title: 'Guest Room',
    url: seedRooms[0].image
  },
  {
    id: 'g3',
    title: 'Dining Room',
    url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=85'
  }
];

const navigation = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'bookings', label: 'Bookings', icon: CalendarDays },
  { id: 'rooms', label: 'Room Management', icon: BedDouble },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'reviews', label: 'Reviews', icon: MessageSquare },
  { id: 'offers', label: 'Offers', icon: Tags }
];

export default function AdminDashboard() {
  const [rooms, setRooms] = useLocalStorage(KEYS.rooms, seedRooms);
  const [gallery, setGallery] = useLocalStorage(KEYS.gallery, seedGallery);
  const [reviews, setReviews] = useLocalStorage(KEYS.testimonials, seedTestimonials);
  const [offers, setOffers] = useLocalStorage(KEYS.offers, []);
  const [bookings, setBookings] = useState([]);

  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState('');

  const [roomName, setRoomName] = useState('');
  const [roomPrice, setRoomPrice] = useState('');
  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryUrl, setGalleryUrl] = useState('');
  const [reviewName, setReviewName] = useState('');
  const [reviewQuote, setReviewQuote] = useState('');
  const [offerTitle, setOfferTitle] = useState('');
  const [offerDiscount, setOfferDiscount] = useState('');

  useEffect(() => {
    getBookings()
      .then(setBookings)
      .catch(error => toast.error(error.message));
  }, []);

  const persist = (setter, next) => setter(next);

  const customers = [
    ...new Map(
      bookings.map(b => [
        b.email || b.guest_email,
        {
          name: b.name || b.guest_name,
          email: b.email || b.guest_email,
          phone: b.phone || b.guest_phone
        }
      ])
    ).values()
  ];

  const revenue = bookings
    .filter(b => b.status !== 'cancelled')
    .reduce(
      (sum, b) => sum + Number(b.total || b.total_price || 0),
      0
    );

  const confirmedBookings = bookings.filter(
    b => b.status === 'confirmed'
  ).length;

  const changeStatus = async (id, status) => {
    try {
      await updateBookingStatus(id, status);
      setBookings(await getBookings());
      toast.success('Booking status updated');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const addRoom = () => {
    if (!roomName.trim() || Number(roomPrice) <= 0) {
      return toast.error('Enter room name and valid price');
    }

    persist(setRooms, [
      ...rooms,
      {
        ...seedRooms[0],
        id: 'custom-' + Date.now(),
        name: roomName,
        price: Number(roomPrice)
      }
    ]);

    setRoomName('');
    setRoomPrice('');
    toast.success('Room category added');
  };

  const editRoom = room => {
    const next = prompt(
      `New nightly price for ${room.name} (₹)`,
      String(room.price)
    );

    if (next === null) return;

    if (!Number.isFinite(Number(next)) || Number(next) <= 0) {
      return toast.error('Enter a valid price');
    }

    persist(
      setRooms,
      rooms.map(r =>
        r.id === room.id
          ? { ...r, price: Number(next) }
          : r
      )
    );

    toast.success('Room price updated');
  };

  const addGallery = () => {
    if (!galleryTitle.trim() || !/^https?:\/\//i.test(galleryUrl)) {
      return toast.error('Enter a title and valid image URL');
    }

    persist(setGallery, [
      {
        id: 'gallery-' + Date.now(),
        title: galleryTitle,
        url: galleryUrl
      },
      ...gallery
    ]);

    setGalleryTitle('');
    setGalleryUrl('');
    toast.success('Gallery image added');
  };

  const addReview = () => {
    if (!reviewName.trim() || reviewQuote.trim().length < 10) {
      return toast.error('Enter guest name and a longer review');
    }

    persist(setReviews, [
      {
        id: 'review-' + Date.now(),
        name: reviewName,
        place: 'Guest',
        quote: reviewQuote,
        rating: 5
      },
      ...reviews
    ]);

    setReviewName('');
    setReviewQuote('');
    toast.success('Review added');
  };

  const addOffer = () => {
    if (
      !offerTitle.trim() ||
      Number(offerDiscount) < 1 ||
      Number(offerDiscount) > 90
    ) {
      return toast.error('Enter a discount between 1 and 90');
    }

    persist(setOffers, [
      {
        id: 'offer-' + Date.now(),
        title: offerTitle,
        discount: Number(offerDiscount)
      },
      ...offers
    ]);

    setOfferTitle('');
    setOfferDiscount('');
    toast.success('Offer created');
  };

  const filteredBookings = bookings.filter(b => {
    const name = b.name || b.guest_name || '';
    const email = b.email || b.guest_email || '';
    const term = search.toLowerCase();

    return (
      name.toLowerCase().includes(term) ||
      email.toLowerCase().includes(term) ||
      String(b.id).toLowerCase().includes(term)
    );
  });

  const pageTitle =
    navigation.find(item => item.id === activeTab)?.label || 'Overview';

  const goTo = id => {
    setActiveTab(id);
    setMobileMenu(false);
    setSearch('');
  };

  return (
    <div className="min-h-screen bg-[#f7f7f3] text-[#202820]">

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4 lg:hidden">
        <div>
          <p className="font-display text-xl">The Rajbari</p>
          <p className="text-[10px] uppercase tracking-[2px] text-stone-500">
            Administration
          </p>
        </div>

        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="rounded-lg border border-stone-200 p-2"
        >
          {mobileMenu ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className={`
          fixed inset-y-0 left-0 z-40 flex w-64 flex-col
          bg-[#20352b] text-white transition-transform duration-300
          lg:sticky lg:top-0 lg:h-screen lg:translate-x-0
          ${mobileMenu ? 'translate-x-0' : '-translate-x-full'}
        `}>

          <div className="border-b border-white/10 px-7 py-8">
            <p className="font-display text-2xl tracking-wide">
              The Rajbari
            </p>
            <p className="mt-2 text-[9px] uppercase tracking-[3px] text-[#d6bd92]">
              Kolkata · Hotel Management
            </p>
          </div>

          <div className="px-5 py-7">
            <p className="mb-4 px-3 text-[9px] font-semibold uppercase tracking-[2px] text-white/40">
              Main Menu
            </p>

            <nav className="space-y-1">
              {navigation.map(item => {
                const Icon = item.icon;
                const active = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => goTo(item.id)}
                    className={`
                      flex w-full items-center gap-3 rounded-lg px-4 py-3
                      text-left text-sm transition
                      ${active
                        ? 'bg-[#d6bd92] text-[#20352b]'
                        : 'text-white/65 hover:bg-white/10 hover:text-white'
                      }
                    `}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto border-t border-white/10 p-5">
            <div className="mb-4 rounded-lg bg-white/5 p-4">
              <p className="text-xs font-medium">Administrator</p>
              <p className="mt-1 text-[10px] text-white/45">
                The Rajbari Kolkata
              </p>
            </div>

            <button
              onClick={() => window.location.href = '/'}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-white/65 hover:bg-white/10 hover:text-white"
            >
              <LogOut size={17} />
              Back to Website
            </button>
          </div>
        </aside>

        {/* Mobile overlay */}
        {mobileMenu && (
          <button
            aria-label="Close navigation"
            onClick={() => setMobileMenu(false)}
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          />
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1">

          {/* Topbar */}
          <div className="hidden items-center justify-between border-b border-stone-200 bg-white px-8 py-5 lg:flex">
            <div>
              <p className="text-xs text-stone-400">
                The Rajbari / Administration
              </p>
              <h1 className="mt-1 font-display text-2xl">
                {pageTitle}
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-xs font-semibold">Hotel Administrator</p>
                <p className="mt-1 text-[10px] text-stone-400">
                  Management Panel
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#20352b] text-sm text-[#d6bd92]">
                A
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-[1500px] p-5 md:p-8 lg:p-10">

            {/* Demo Notice */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-5 py-4">
              <div>
                <p className="text-xs font-semibold text-amber-900">
                  DEMO ADMIN MODE
                </p>
                <p className="mt-1 text-xs text-amber-800/75">
                  Changes are saved in this browser only.
                </p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-semibold text-amber-800">
                Local Storage
              </span>
            </div>

            {/* Overview */}
            {activeTab === 'overview' && (
              <div className="space-y-8">

                <div>
                  <p className="text-xs uppercase tracking-[2px] text-[#a17d4d]">
                    HOTEL OVERVIEW
                  </p>
                  <h2 className="mt-2 font-display text-3xl">
                    Good day, Administrator
                  </h2>
                  <p className="mt-2 text-sm text-stone-500">
                    Here is what is happening at your hotel today.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Stat
                    label="Total Bookings"
                    value={bookings.length}
                    icon={CalendarDays}
                    note={`${confirmedBookings} confirmed`}
                  />
                  <Stat
                    label="Room Categories"
                    value={rooms.length}
                    icon={BedDouble}
                    note="Available categories"
                  />
                  <Stat
                    label="Total Customers"
                    value={customers.length}
                    icon={Users}
                    note="Unique guests"
                  />
                  <Stat
                    label="Booking Revenue"
                    value={formatINR(revenue)}
                    icon={IndianRupee}
                    note="Non-cancelled bookings"
                  />
                </div>

                <div className="grid gap-6 xl:grid-cols-3">

                  <section className="rounded-xl border border-stone-200 bg-white p-6 xl:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-[2px] text-[#a17d4d]">
                          RESERVATIONS
                        </p>
                        <h3 className="mt-2 font-display text-2xl">
                          Recent Bookings
                        </h3>
                      </div>

                      <button
                        onClick={() => goTo('bookings')}
                        className="flex items-center gap-2 text-xs font-semibold text-[#a17d4d]"
                      >
                        View all <ArrowUpRight size={15} />
                      </button>
                    </div>

                    <div className="mt-6 overflow-x-auto">
                      <table className="w-full min-w-[550px] text-left">
                        <thead>
                          <tr className="border-b border-stone-100 text-[10px] uppercase tracking-wider text-stone-400">
                            <th className="pb-4">Guest</th>
                            <th className="pb-4">Check In</th>
                            <th className="pb-4">Amount</th>
                            <th className="pb-4">Status</th>
                          </tr>
                        </thead>

                        <tbody>
                          {bookings.slice(0, 5).map(b => (
                            <tr key={b.id} className="border-b border-stone-100 last:border-0">
                              <td className="py-4">
                                <p className="text-sm font-semibold">
                                  {b.name || b.guest_name || 'Guest'}
                                </p>
                                <p className="mt-1 text-[10px] text-stone-400">
                                  {b.email || b.guest_email || '—'}
                                </p>
                              </td>
                              <td className="py-4 text-xs text-stone-500">
                                {b.checkIn || b.check_in || '—'}
                              </td>
                              <td className="py-4 text-xs font-semibold">
                                {formatINR(Number(b.total || b.total_price || 0))}
                              </td>
                              <td className="py-4">
                                <Status status={b.status} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {!bookings.length && (
                        <p className="py-8 text-center text-sm text-stone-400">
                          No bookings available yet.
                        </p>
                      )}
                    </div>
                  </section>

                  <section className="rounded-xl bg-[#20352b] p-7 text-white">
                    <p className="text-[10px] uppercase tracking-[2px] text-[#d6bd92]">
                      HOTEL AT A GLANCE
                    </p>
                    <h3 className="mt-3 font-display text-2xl">
                      Management Summary
                    </h3>

                    <div className="mt-8 space-y-6">
                      <Summary label="Confirmed Bookings" value={confirmedBookings} />
                      <Summary label="Room Categories" value={rooms.length} />
                      <Summary label="Guest Reviews" value={reviews.length} />
                      <Summary label="Active Offers" value={offers.length} />
                    </div>

                    <button
                      onClick={() => goTo('rooms')}
                      className="mt-9 flex w-full items-center justify-center gap-2 bg-[#d6bd92] py-3 text-xs font-semibold text-[#20352b]"
                    >
                      Manage Rooms <ArrowUpRight size={15} />
                    </button>
                  </section>
                </div>

                <section className="rounded-xl border border-stone-200 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-[2px] text-[#a17d4d]">
                        QUICK ACTIONS
                      </p>
                      <h3 className="mt-2 font-display text-2xl">
                        Manage Your Hotel
                      </h3>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      { id: 'bookings', label: 'Manage Bookings', icon: CalendarDays },
                      { id: 'rooms', label: 'Add Room', icon: BedDouble },
                      { id: 'gallery', label: 'Update Gallery', icon: Images },
                      { id: 'offers', label: 'Create Offer', icon: Tags }
                    ].map(item => {
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.id}
                          onClick={() => goTo(item.id)}
                          className="flex items-center gap-3 rounded-lg border border-stone-200 p-4 text-left transition hover:border-[#b89b70] hover:bg-[#faf8f3]"
                        >
                          <Icon size={19} className="text-[#a17d4d]" />
                          <span className="text-xs font-semibold">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* Bookings */}
            {activeTab === 'bookings' && (
              <Section title="Reservations" subtitle="Manage guest reservations and booking status.">
                <SearchBox value={search} onChange={setSearch} />

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left">
                    <thead>
                      <tr className="border-b border-stone-200 text-[10px] uppercase tracking-wider text-stone-400">
                        <th className="p-4">Guest</th>
                        <th className="p-4">Room</th>
                        <th className="p-4">Stay</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map(b => (
                        <tr key={b.id} className="border-b border-stone-100">
                          <td className="p-4">
                            <p className="text-sm font-semibold">
                              {b.name || b.guest_name || 'Guest'}
                            </p>
                            <p className="mt-1 text-xs text-stone-400">
                              {b.email || b.guest_email}
                            </p>
                          </td>
                          <td className="p-4 text-xs">
                            {b.roomName || b.rooms?.name || 'Room'}
                          </td>
                          <td className="p-4 text-xs text-stone-500">
                            {b.checkIn || b.check_in} – {b.checkOut || b.check_out}
                          </td>
                          <td className="p-4 text-xs font-semibold">
                            {formatINR(Number(b.total || b.total_price || 0))}
                          </td>
                          <td className="p-4"><Status status={b.status} /></td>
                          <td className="p-4">
                            <div className="flex gap-3">
                              {b.status !== 'confirmed' && (
                                <button
                                  onClick={() => changeStatus(b.id, 'confirmed')}
                                  title="Confirm booking"
                                  className="text-emerald-700"
                                >
                                  <CheckCircle size={18} />
                                </button>
                              )}
                              {b.status !== 'cancelled' && (
                                <button
                                  onClick={() => changeStatus(b.id, 'cancelled')}
                                  title="Cancel booking"
                                  className="text-red-500"
                                >
                                  <XCircle size={18} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {!filteredBookings.length && (
                    <Empty message="No matching bookings found." />
                  )}
                </div>
              </Section>
            )}

            {/* Rooms */}
            {activeTab === 'rooms' && (
              <Section title="Room Management" subtitle="Manage your hotel's room categories and nightly rates.">
                <div className="mb-7 grid gap-3 rounded-xl bg-[#f8f6f0] p-5 md:grid-cols-[1fr_180px_auto]">
                  <input
                    className="field-input"
                    placeholder="Room category name"
                    value={roomName}
                    onChange={e => setRoomName(e.target.value)}
                  />
                  <input
                    className="field-input"
                    type="number"
                    min="1"
                    placeholder="Price per night ₹"
                    value={roomPrice}
                    onChange={e => setRoomPrice(e.target.value)}
                  />
                  <button
                    onClick={addRoom}
                    className="flex items-center justify-center gap-2 bg-[#20352b] px-5 py-3 text-xs font-semibold text-white"
                  >
                    <Plus size={16} /> Add Room
                  </button>
                </div>

                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {rooms.map(room => (
                    <div key={room.id} className="overflow-hidden rounded-xl border border-stone-200 bg-white">
                      <img
                        src={room.image}
                        alt={room.name}
                        className="h-48 w-full object-cover"
                      />

                      <div className="p-5">
                        <h3 className="font-display text-xl">{room.name}</h3>
                        <p className="mt-2 text-lg font-semibold">
                          {formatINR(room.price)}
                          <span className="ml-1 text-xs font-normal text-stone-400">/ night</span>
                        </p>

                        <div className="mt-5 flex gap-3 border-t border-stone-100 pt-4">
                          <button
                            onClick={() => editRoom(room)}
                            className="flex items-center gap-2 text-xs font-semibold text-[#947344]"
                          >
                            <Pencil size={14} /> Edit Price
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete ${room.name}?`)) {
                                persist(setRooms, rooms.filter(r => r.id !== room.id));
                                toast.success('Room removed');
                              }
                            }}
                            className="flex items-center gap-2 text-xs text-red-500"
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Customers */}
            {activeTab === 'customers' && (
              <Section title="Guest Directory" subtitle="View customer details from your reservations.">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[550px] text-left">
                    <thead>
                      <tr className="border-b border-stone-200 text-[10px] uppercase tracking-wider text-stone-400">
                        <th className="p-4">Guest Name</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Phone</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.map((c, i) => (
                        <tr key={c.email || i} className="border-b border-stone-100">
                          <td className="p-4 text-sm font-semibold">{c.name || 'Guest'}</td>
                          <td className="p-4 text-xs text-stone-500">{c.email || '—'}</td>
                          <td className="p-4 text-xs text-stone-500">{c.phone || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!customers.length && <Empty message="Customer details will appear after bookings." />}
                </div>
              </Section>
            )}

            {/* Gallery */}
            {activeTab === 'gallery' && (
              <Section title="Gallery Management" subtitle="Manage the photographs displayed on your hotel website.">
                <div className="mb-7 grid gap-3 rounded-xl bg-[#f8f6f0] p-5">
                  <input
                    className="field-input"
                    placeholder="Image title"
                    value={galleryTitle}
                    onChange={e => setGalleryTitle(e.target.value)}
                  />
                  <input
                    className="field-input"
                    placeholder="Image URL (https://...)"
                    value={galleryUrl}
                    onChange={e => setGalleryUrl(e.target.value)}
                  />
                  <button
                    onClick={addGallery}
                    className="flex items-center justify-center gap-2 bg-[#20352b] px-5 py-3 text-xs font-semibold text-white sm:w-fit"
                  >
                    <Plus size={16} /> Add Image
                  </button>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {gallery.map(item => (
                    <div key={item.id} className="overflow-hidden rounded-xl border border-stone-200 bg-white">
                      <img src={item.url} alt={item.title} className="h-52 w-full object-cover" />
                      <div className="flex items-center justify-between p-4">
                        <p className="text-sm font-semibold">{item.title}</p>
                        <button
                          onClick={() => {
                            persist(setGallery, gallery.filter(g => g.id !== item.id));
                            toast.success('Image removed');
                          }}
                          className="text-red-500"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Reviews */}
            {activeTab === 'reviews' && (
              <Section title="Guest Reviews" subtitle="Manage testimonials shown on your hotel website.">
                <div className="mb-7 grid gap-3 rounded-xl bg-[#f8f6f0] p-5">
                  <input
                    className="field-input"
                    placeholder="Guest name"
                    value={reviewName}
                    onChange={e => setReviewName(e.target.value)}
                  />
                  <textarea
                    className="field-input"
                    rows="3"
                    placeholder="Write guest review"
                    value={reviewQuote}
                    onChange={e => setReviewQuote(e.target.value)}
                  />
                  <button
                    onClick={addReview}
                    className="flex items-center justify-center gap-2 bg-[#20352b] px-5 py-3 text-xs font-semibold text-white sm:w-fit"
                  >
                    <Plus size={16} /> Add Review
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {reviews.map((review, i) => (
                    <div key={review.id || review.name + i} className="rounded-xl border border-stone-200 bg-white p-5">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">{review.name}</p>
                        <div className="flex gap-1 text-[#bd985f]">
                          {Array.from({ length: review.rating || 5 }).map((_, n) => (
                            <Star key={n} size={13} fill="currentColor" />
                          ))}
                        </div>
                      </div>

                      <p className="mt-3 text-sm leading-6 text-stone-500">
                        {review.quote}
                      </p>

                      {i >= seedTestimonials.length && (
                        <button
                          onClick={() => {
                            persist(setReviews, reviews.filter((_, n) => n !== i));
                            toast.success('Review removed');
                          }}
                          className="mt-4 flex items-center gap-2 text-xs text-red-500"
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Offers */}
            {activeTab === 'offers' && (
              <Section title="Special Offers" subtitle="Create and manage hotel promotions and discounts.">
                <div className="mb-7 grid gap-3 rounded-xl bg-[#f8f6f0] p-5 md:grid-cols-[1fr_180px_auto]">
                  <input
                    className="field-input"
                    placeholder="Offer title"
                    value={offerTitle}
                    onChange={e => setOfferTitle(e.target.value)}
                  />
                  <input
                    className="field-input"
                    type="number"
                    min="1"
                    max="90"
                    placeholder="Discount %"
                    value={offerDiscount}
                    onChange={e => setOfferDiscount(e.target.value)}
                  />
                  <button
                    onClick={addOffer}
                    className="flex items-center justify-center gap-2 bg-[#20352b] px-5 py-3 text-xs font-semibold text-white"
                  >
                    <Plus size={16} /> Create Offer
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {offers.map(offer => (
                    <div key={offer.id} className="flex items-center justify-between rounded-xl border border-stone-200 bg-white p-5">
                      <div>
                        <p className="font-display text-xl">{offer.title}</p>
                        <p className="mt-2 text-sm text-[#a17d4d]">
                          {offer.discount}% discount
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          persist(setOffers, offers.filter(o => o.id !== offer.id));
                          toast.success('Offer removed');
                        }}
                        className="text-red-500"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}
                </div>

                {!offers.length && <Empty message="No offers created yet." />}
              </Section>
            )}

            <footer className="mt-12 border-t border-stone-200 pt-5 text-center text-[10px] text-stone-400">
              © {new Date().getFullYear()} The Rajbari Kolkata · Administration
            </footer>

          </div>
        </main>
      </div>
    </div>
  );
}

function Stat({ label, value, icon: Icon, note }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-stone-500">{label}</p>
        <div className="rounded-lg bg-[#f5f1e8] p-2 text-[#a17d4d]">
          <Icon size={18} />
        </div>
      </div>
      <p className="mt-5 font-display text-3xl">{value}</p>
      <p className="mt-2 text-[10px] text-stone-400">{note}</p>
    </div>
  );
}

function Section({ title, subtitle, children }) {
  return (
    <section>
      <div className="mb-7">
        <p className="text-[10px] uppercase tracking-[2px] text-[#a17d4d]">
          HOTEL MANAGEMENT
        </p>
        <h2 className="mt-2 font-display text-3xl">{title}</h2>
        <p className="mt-2 text-sm text-stone-500">{subtitle}</p>
      </div>
      <div className="rounded-xl border border-stone-200 bg-white p-5 md:p-7">
        {children}
      </div>
    </section>
  );
}

function Summary({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-white/10 pb-4">
      <span className="text-xs text-white/65">{label}</span>
      <span className="font-display text-2xl text-[#d6bd92]">{value}</span>
    </div>
  );
}

function Status({ status }) {
  const styles = {
    confirmed: 'bg-emerald-50 text-emerald-700',
    cancelled: 'bg-red-50 text-red-600',
    pending: 'bg-amber-50 text-amber-700'
  };

  return (
    <span className={`rounded-full px-3 py-1 text-[10px] font-semibold capitalize ${styles[status] || 'bg-stone-100 text-stone-600'}`}>
      {status || 'Pending'}
    </span>
  );
}

function SearchBox({ value, onChange }) {
  return (
    <div className="flex max-w-md items-center gap-3 rounded-lg border border-stone-200 bg-white px-4">
      <Search size={17} className="text-stone-400" />
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Search guest, email or booking ID..."
        className="w-full py-3 text-sm outline-none"
      />
    </div>
  );
}

function Empty({ message }) {
  return (
    <div className="py-12 text-center text-sm text-stone-400">
      {message}
    </div>
  );
}
