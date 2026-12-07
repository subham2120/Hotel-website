
import { useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard, BedDouble, CalendarDays, Users, Images,
  MessageSquare, Tags, LogOut, Menu, X, Plus, Pencil,
  Trash2, CheckCircle, XCircle, IndianRupee, Search,
  ArrowUpRight, Upload, Eye, EyeOff, RefreshCw,
  FileText, ImagePlus
} from 'lucide-react';

import { supabase } from '../services/supabase';
import { useAuth } from '../context/AuthContext';
import { getBookings, updateBookingStatus } from '../services/bookingService';
import { formatINR } from '../data/rooms';
import toast from 'react-hot-toast';
import {
  getGuestFeedback,
  submitGuestFeedback
} from '../services/guestFeedbackService';

import {
  getAllSiteContent,
  saveSiteContent
} from '../services/siteContentService';

import {
  getSiteImages,
  uploadSiteImage,
  deleteSiteImage
} from '../services/siteImageService';

const BUCKET = 'hotel-images';

const navigation = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'bookings', label: 'Bookings', icon: CalendarDays },
  { id: 'rooms', label: 'Rooms', icon: BedDouble },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'reviews', label: 'Reviews', icon: MessageSquare },
  { id: 'offers', label: 'Offers', icon: Tags },
  { id: 'website-content', label: 'Website Content', icon: FileText },
  { id: 'website-images', label: 'Website Images', icon: ImagePlus }
];

const emptyRoom = {
  name: '',
  slug: '',
  category: 'Deluxe',
  description: '',
  price_per_night: '',
  max_guests: 2,
  inventory_count: 1,
  image_url: '',
  features: ''
};

export default function AdminDashboard() {
  const { user, role, loading } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);

  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [guestFeedback, setGuestFeedback] = useState([]);
  const [offers, setOffers] = useState([]);
  const [siteContent, setSiteContent] = useState({});
  const [contentKey, setContentKey] = useState('home');
  const [contentJson, setContentJson] = useState('{}');

  const [siteImages, setSiteImages] = useState([]);
  const [imagePage, setImagePage] = useState('home');
  const [imageKey, setImageKey] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [siteImageFile, setSiteImageFile] = useState(null);
  const [siteImagePreview, setSiteImagePreview] = useState('');

  const [roomForm, setRoomForm] = useState(emptyRoom);
  const [editingRoom, setEditingRoom] = useState(null);

  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryFile, setGalleryFile] = useState(null);
  const [galleryPreview, setGalleryPreview] = useState('');

  const [reviewName, setReviewName] = useState('');
  const [reviewLocation, setReviewLocation] = useState('');
  const [reviewQuote, setReviewQuote] = useState('');

  const [offerTitle, setOfferTitle] = useState('');
  const [offerDescription, setOfferDescription] = useState('');
  const [offerDiscount, setOfferDiscount] = useState('');
  const [offerStart, setOfferStart] = useState('');
  const [offerEnd, setOfferEnd] = useState('');


  const roomFileRef = useRef(null);
  const galleryFileRef = useRef(null);

  const pageTitle =
    navigation.find(item => item.id === activeTab)?.label || 'Overview';

  useEffect(() => {
    if (role === 'admin') loadAll();
  }, [role]);

  useEffect(() => {
    setContentJson(
      JSON.stringify(siteContent[contentKey] || {}, null, 2)
    );
  }, [contentKey, siteContent]);

  const loadAll = async () => {
    setBusy(true);

    try {
      const results = await Promise.all([
        supabase.from('rooms').select('*').order('created_at', { ascending: false }),
        getBookings(),
        supabase.from('gallery').select('*').order('sort_order'),
        supabase.from('testimonials').select('*').order('created_at', { ascending: false }),
        supabase
          .from('guest_feedback')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase.from('offers').select('*').order('created_at', { ascending: false }),
        getAllSiteContent(),
        supabase.from('site_images').select('*').order('sort_order')
      ]);

      const [roomResult, bookingResult, galleryResult, reviewResult, feedbackResult, offerResult, contentResult, imageResult] = results;

      if (roomResult.error) throw roomResult.error;
      if (galleryResult.error) throw galleryResult.error;
      if (reviewResult.error) throw reviewResult.error;
      if (offerResult.error) throw offerResult.error;
      if (feedbackResult.error) throw feedbackResult.error;

      setRooms(roomResult.data || []);
      setBookings(bookingResult || []);
      setGallery(galleryResult.data || []);
      setReviews(reviewResult.data || []);
      setGuestFeedback(feedbackResult.data || []);
      setOffers(offerResult.data || []);
      setSiteContent(contentResult || {});
      setSiteImages(imageResult.data || []);
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Unable to load admin data');
    } finally {
      setBusy(false);
    }
  };

  const uploadImage = async file => {
    if (!file) throw new Error('Please select an image');

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowed.includes(file.type)) {
      throw new Error('Only JPG, PNG and WebP images are allowed');
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image must be smaller than 5 MB');
    }

    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type
      });

    if (error) throw error;

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
  };

  const removeStorageImage = async imageUrl => {
    if (!imageUrl) return;

    try {
      const marker = `/storage/v1/object/public/${BUCKET}/`;
      const index = imageUrl.indexOf(marker);
      if (index === -1) return;

      const path = decodeURIComponent(imageUrl.slice(index + marker.length));
      const { error } = await supabase.storage.from(BUCKET).remove([path]);

      if (error) console.warn('Storage cleanup:', error.message);
    } catch (error) {
      console.warn('Image cleanup failed:', error);
    }
  };

  const saveRoom = async event => {
    event.preventDefault();

    if (!roomForm.name.trim() || Number(roomForm.price_per_night) <= 0) {
      return toast.error('Enter room name and a valid price');
    }

    setBusy(true);

    try {
      let imageUrl = roomForm.image_url;

      const file = roomFileRef.current?.files?.[0];
      if (file) imageUrl = await uploadImage(file);

      const slug = roomForm.slug.trim()
        ? roomForm.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
        : roomForm.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

      const payload = {
        name: roomForm.name.trim(),
        slug,
        category: roomForm.category.trim() || 'Deluxe',
        description: roomForm.description.trim(),
        price_per_night: Number(roomForm.price_per_night),
        max_guests: Number(roomForm.max_guests),
        inventory_count: Number(roomForm.inventory_count),
        image_url: imageUrl || null,
        features: roomForm.features.split('\n').map(x => x.trim()).filter(Boolean)
      };

      const query = editingRoom
        ? supabase.from('rooms').update(payload).eq('id', editingRoom)
        : supabase.from('rooms').insert(payload);

      const { error } = await query;
      if (error) throw error;

      toast.success(editingRoom ? 'Room updated' : 'Room added');
      setRoomForm(emptyRoom);
      setEditingRoom(null);
      if (roomFileRef.current) roomFileRef.current.value = '';
      await loadAll();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const editRoom = room => {
    setEditingRoom(room.id);
    setRoomForm({
      name: room.name || '',
      slug: room.slug || '',
      category: room.category || 'Deluxe',
      description: room.description || '',
      price_per_night: room.price_per_night || '',
      max_guests: room.max_guests || 2,
      inventory_count: room.inventory_count || 1,
      image_url: room.image_url || '',
      features: (room.features || []).join('\n')
    });
    if (roomFileRef.current) roomFileRef.current.value = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteRoom = async room => {
    if (!window.confirm(`Delete ${room.name}? Existing bookings may prevent deletion.`)) return;

    try {
      const { error } = await supabase.from('rooms').delete().eq('id', room.id);
      if (error) throw error;
      toast.success('Room deleted');
      await loadAll();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const toggleRoom = async room => {
    try {
      const { error } = await supabase
        .from('rooms')
        .update({ is_active: !room.is_active })
        .eq('id', room.id);

      if (error) throw error;
      toast.success(room.is_active ? 'Room hidden from website' : 'Room published');
      await loadAll();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const saveGallery = async event => {
    event.preventDefault();

    if (!galleryTitle.trim() || !galleryFile) {
      return toast.error('Enter a title and select an image');
    }

    setBusy(true);

    try {
      const imageUrl = await uploadImage(galleryFile);

      const { error } = await supabase.from('gallery').insert({
        title: galleryTitle.trim(),
        image_url: imageUrl,
        alt_text: galleryTitle.trim(),
        sort_order: gallery.length,
        is_published: true
      });

      if (error) throw error;

      toast.success('Gallery image uploaded');
      setGalleryTitle('');
      setGalleryFile(null);
      setGalleryPreview('');
      if (galleryFileRef.current) galleryFileRef.current.value = '';
      await loadAll();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const deleteGallery = async item => {
    if (!window.confirm(`Delete "${item.title}" from gallery?`)) return;

    try {
      const { error } = await supabase.from('gallery').delete().eq('id', item.id);
      if (error) throw error;
      await removeStorageImage(item.image_url);
      toast.success('Gallery image deleted');
      await loadAll();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const toggleGallery = async item => {
    try {
      const { error } = await supabase
        .from('gallery')
        .update({ is_published: !item.is_published })
        .eq('id', item.id);

      if (error) throw error;
      await loadAll();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const addReview = async event => {
    event.preventDefault();

    if (!reviewName.trim() || reviewQuote.trim().length < 10) {
      return toast.error('Enter guest name and a longer review');
    }

    try {
      const { error } = await supabase.from('testimonials').insert({
        name: reviewName.trim(),
        location: reviewLocation.trim(),
        quote: reviewQuote.trim(),
        rating: 5,
        is_published: false
      });

      if (error) throw error;

      toast.success('Review added as unpublished');
      setReviewName('');
      setReviewLocation('');
      setReviewQuote('');
      await loadAll();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const toggleReview = async review => {
    try {
      const { error } = await supabase
        .from('testimonials')
        .update({ is_published: !review.is_published })
        .eq('id', review.id);

      if (error) throw error;
      await loadAll();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const deleteReview = async review => {
    if (!window.confirm('Delete this review?')) return;

    try {
      const { error } = await supabase.from('testimonials').delete().eq('id', review.id);
      if (error) throw error;
      toast.success('Review deleted');
      await loadAll();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const updateFeedback = async (feedback, updates) => {
    try {
      const { error } = await supabase
        .from('guest_feedback')
        .update(updates)
        .eq('id', feedback.id);

      if (error) throw error;

      toast.success('Feedback updated');
      await loadAll();
    } catch (error) {
      toast.error(error.message || 'Unable to update feedback');
    }
  };

  const approveGuestReview = async feedback => {
    if (
      feedback.stage !== 'check_out' ||
      feedback.category !== 'overall' ||
      !feedback.consent_to_publish
    ) {
      return toast.error('Only consented overall checkout reviews can be published.');
    }

    await updateFeedback(feedback, {
      is_published: true,
      admin_note: null
    });
  };

  const rejectGuestReview = async feedback => {
    await updateFeedback(feedback, {
      is_published: false,
      admin_note: 'Rejected by admin'
    });
  };

  const updateComplaintStatus = async (feedback, status) => {
    await updateFeedback(feedback, {
      resolution_status: status
    });
  };

  const addOffer = async event => {
    event.preventDefault();

    if (!offerTitle.trim() || Number(offerDiscount) < 1 || Number(offerDiscount) > 90) {
      return toast.error('Enter a discount between 1 and 90');
    }

    try {
      const { error } = await supabase.from('offers').insert({
        title: offerTitle.trim(),
        description: offerDescription.trim(),
        discount_percent: Number(offerDiscount),
        starts_on: offerStart || null,
        ends_on: offerEnd || null,
        is_active: true
      });

      if (error) throw error;

      toast.success('Offer created');
      setOfferTitle('');
      setOfferDescription('');
      setOfferDiscount('');
      setOfferStart('');
      setOfferEnd('');
      await loadAll();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const toggleOffer = async offer => {
    try {
      const { error } = await supabase
        .from('offers')
        .update({ is_active: !offer.is_active })
        .eq('id', offer.id);

      if (error) throw error;
      await loadAll();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const deleteOffer = async offer => {
    if (!window.confirm('Delete this offer?')) return;

    try {
      const { error } = await supabase.from('offers').delete().eq('id', offer.id);
      if (error) throw error;
      toast.success('Offer deleted');
      await loadAll();
    } catch (error) {
      toast.error(error.message);
    }
  };


  const saveWebsiteContent = async event => {
    event.preventDefault();

    try {
      const parsedContent = JSON.parse(contentJson);

      await saveSiteContent(contentKey, parsedContent);

      toast.success('Website content saved successfully');
      await loadAll();
    } catch (error) {
      if (error instanceof SyntaxError) {
        toast.error('Invalid JSON. Please check the format.');
      } else {
        toast.error(error.message || 'Unable to save content');
      }
    }
  };

  const saveWebsiteImage = async event => {
    event.preventDefault();

    if (!imageKey.trim() || !siteImageFile) {
      return toast.error('Enter image key and choose an image');
    }

    setBusy(true);

    try {
      await uploadSiteImage(
        siteImageFile,
        imagePage,
        imageKey.trim(),
        imageAlt.trim()
      );

      toast.success('Website image uploaded successfully');

      setImageKey('');
      setImageAlt('');
      setSiteImageFile(null);
      setSiteImagePreview('');

      await loadAll();
    } catch (error) {
      toast.error(error.message || 'Image upload failed');
    } finally {
      setBusy(false);
    }
  };

  const removeWebsiteImage = async image => {
    if (!window.confirm('Delete this website image?')) return;

    try {
      await deleteSiteImage(image);
      toast.success('Website image deleted');
      await loadAll();
    } catch (error) {
      toast.error(error.message || 'Unable to delete image');
    }
  };


  const changeStatus = async (id, status) => {
    try {
      await updateBookingStatus(id, status);
      toast.success('Booking status updated');
      await loadAll();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const customers = [
    ...new Map(bookings.map(b => [
      b.guest_email || b.email,
      {
        name: b.guest_name || b.name,
        email: b.guest_email || b.email,
        phone: b.guest_phone || b.phone
      }
    ])).values()
  ];

  const revenue = bookings
    .filter(b => b.status !== 'cancelled')
    .reduce((sum, b) => sum + Number(b.total_price || b.total || 0), 0);

  const confirmed = bookings.filter(b => b.status === 'confirmed').length;

  const filteredBookings = bookings.filter(b => {
    const term = search.toLowerCase();
    return [
      b.guest_name, b.name, b.guest_email, b.email, b.id
    ].some(value => String(value || '').toLowerCase().includes(term));
  });

  if (loading) {
    return <div className="grid min-h-screen place-items-center">Loading admin account…</div>;
  }

  if (!user || role !== 'admin') {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f7f3] p-6">
        <div className="max-w-md rounded-xl border bg-white p-8 text-center">
          <h1 className="font-display text-3xl">Admin access required</h1>
          <p className="mt-3 text-sm text-stone-500">
            Please sign in with an authorised administrator account.
          </p>
          <a href="/login" className="mt-6 inline-block bg-[#20352b] px-6 py-3 text-sm text-white">
            Go to Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f3] text-[#202820]">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-white px-5 py-4 lg:hidden">
        <div>
          <p className="font-display text-xl">The Rajbari</p>
          <p className="text-[10px] uppercase tracking-widest text-stone-500">Administration</p>
        </div>
        <button onClick={() => setMobileMenu(!mobileMenu)} className="border p-2">
          {mobileMenu ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      <div className="flex min-h-screen">
        <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#20352b] text-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${mobileMenu ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="border-b border-white/10 px-7 py-8">
            <p className="font-display text-2xl">The Rajbari</p>
            <p className="mt-2 text-[9px] uppercase tracking-[3px] text-[#d6bd92]">Kolkata · Administration</p>
          </div>

          <nav className="space-y-1 px-5 py-7">
            {navigation.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id); setMobileMenu(false); setSearch(''); }}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm ${activeTab === item.id ? 'bg-[#d6bd92] text-[#20352b]' : 'text-white/65 hover:bg-white/10'}`}
                >
                  <Icon size={17} />{item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-white/10 p-5">
            <p className="mb-3 break-all text-xs text-white/60">{user.email}</p>
            <button onClick={() => window.location.href = '/'} className="flex items-center gap-3 px-4 py-3 text-sm text-white/70">
              <LogOut size={17} /> Back to Website
            </button>
          </div>
        </aside>

        {mobileMenu && <button aria-label="Close menu" onClick={() => setMobileMenu(false)} className="fixed inset-0 z-30 bg-black/40 lg:hidden" />}

        <main className="min-w-0 flex-1">
          <div className="hidden items-center justify-between border-b bg-white px-8 py-5 lg:flex">
            <div>
              <p className="text-xs text-stone-400">The Rajbari / Administration</p>
              <h1 className="mt-1 font-display text-2xl">{pageTitle}</h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs">{user.email}</span>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#20352b] text-[#d6bd92]">A</span>
            </div>
          </div>

          <div className="mx-auto max-w-[1500px] p-5 md:p-8 lg:p-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-stone-500">Live hotel management · Supabase connected</p>
              <button onClick={loadAll} disabled={busy} className="flex items-center gap-2 border border-stone-300 bg-white px-4 py-2 text-xs">
                <RefreshCw size={14} className={busy ? 'animate-spin' : ''} /> Refresh data
              </button>
            </div>

            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div>
                  <p className="text-xs uppercase tracking-[2px] text-[#a17d4d]">HOTEL OVERVIEW</p>
                  <h2 className="mt-2 font-display text-3xl">Good day, Administrator</h2>
                  <p className="mt-2 text-sm text-stone-500">Manage your reservations and website content.</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Stat label="Total Bookings" value={bookings.length} icon={CalendarDays} />
                  <Stat label="Room Categories" value={rooms.length} icon={BedDouble} />
                  <Stat label="Total Customers" value={customers.length} icon={Users} />
                  <Stat label="Booking Revenue" value={formatINR(revenue)} icon={IndianRupee} />
                </div>

                <div className="grid gap-6 xl:grid-cols-3">
                  <section className="rounded-xl border bg-white p-6 xl:col-span-2">
                    <h3 className="font-display text-2xl">Recent Bookings</h3>
                    <div className="mt-5 overflow-x-auto">
                      <table className="w-full min-w-[550px] text-left">
                        <thead><tr className="border-b text-[10px] uppercase text-stone-400">
                          <th className="pb-3">Guest</th><th className="pb-3">Check In</th><th className="pb-3">Amount</th><th className="pb-3">Status</th>
                        </tr></thead>
                        <tbody>
                          {bookings.slice(0, 5).map(b => (
                            <tr key={b.id} className="border-b last:border-0">
                              <td className="py-4 text-sm">{b.guest_name || b.name || 'Guest'}<p className="text-xs text-stone-400">{b.guest_email || b.email}</p></td>
                              <td className="py-4 text-xs">{b.check_in || b.checkIn || '—'}</td>
                              <td className="py-4 text-xs">{formatINR(Number(b.total_price || b.total || 0))}</td>
                              <td className="py-4"><Status status={b.status} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {!bookings.length && <Empty message="No bookings available yet." />}
                    </div>
                  </section>

                  <section className="rounded-xl bg-[#20352b] p-7 text-white">
                    <p className="text-[10px] uppercase tracking-widest text-[#d6bd92]">HOTEL AT A GLANCE</p>
                    <h3 className="mt-3 font-display text-2xl">Management Summary</h3>
                    <div className="mt-8 space-y-5">
                      <Summary label="Confirmed Bookings" value={confirmed} />
                      <Summary label="Room Categories" value={rooms.length} />
                      <Summary label="Guest Reviews" value={reviews.length} />
                      <Summary label="Active Offers" value={offers.filter(o => o.is_active).length} />
                    </div>
                  </section>
                </div>
              </div>
            )}

            {activeTab === 'bookings' && (
              <Section title="Reservations" subtitle="Review and manage guest reservations.">
                <SearchBox value={search} onChange={setSearch} />
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left">
                    <thead><tr className="border-b text-[10px] uppercase text-stone-400">
                      <th className="p-3">Guest</th><th className="p-3">Room</th><th className="p-3">Stay</th><th className="p-3">Amount</th><th className="p-3">Status</th><th className="p-3">Actions</th>
                    </tr></thead>
                    <tbody>
                      {filteredBookings.map(b => (
                        <tr key={b.id} className="border-b">
                          <td className="p-3 text-sm">{b.guest_name || b.name || 'Guest'}<p className="text-xs text-stone-400">{b.guest_email || b.email}</p><p className="text-xs text-stone-400">{b.guest_phone || b.phone}</p></td>
                          <td className="p-3 text-xs">{b.roomName || b.rooms?.name || 'Room'}</td>
                          <td className="p-3 text-xs">{b.check_in || b.checkIn} – {b.check_out || b.checkOut}</td>
                          <td className="p-3 text-xs">{formatINR(Number(b.total_price || b.total || 0))}</td>
                          <td className="p-3"><Status status={b.status} /></td>
                          <td className="p-3">
                            <div className="flex gap-3">
                              {b.status !== 'confirmed' && <button title="Confirm" onClick={() => changeStatus(b.id, 'confirmed')} className="text-emerald-700"><CheckCircle size={18} /></button>}
                              {b.status !== 'cancelled' && <button title="Cancel" onClick={() => changeStatus(b.id, 'cancelled')} className="text-red-500"><XCircle size={18} /></button>}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!filteredBookings.length && <Empty message="No matching bookings found." />}
                </div>
              </Section>
            )}

            {activeTab === 'rooms' && (
              <Section title="Room Management" subtitle="Add, edit, publish and manage room categories.">
                <form onSubmit={saveRoom} className="mb-8 grid gap-3 rounded-xl bg-[#f8f6f0] p-5 md:grid-cols-2">
                  <Field label="Room name"><input required className="field-input" value={roomForm.name} onChange={e => setRoomForm({ ...roomForm, name: e.target.value })} placeholder="Heritage Deluxe Room" /></Field>
                  <Field label="URL slug"><input className="field-input" value={roomForm.slug} onChange={e => setRoomForm({ ...roomForm, slug: e.target.value })} placeholder="heritage-deluxe" /></Field>
                  <Field label="Category"><input className="field-input" value={roomForm.category} onChange={e => setRoomForm({ ...roomForm, category: e.target.value })} /></Field>
                  <Field label="Price per night (₹)"><input required min="1" type="number" className="field-input" value={roomForm.price_per_night} onChange={e => setRoomForm({ ...roomForm, price_per_night: e.target.value })} /></Field>
                  <Field label="Maximum guests"><input required min="1" max="12" type="number" className="field-input" value={roomForm.max_guests} onChange={e => setRoomForm({ ...roomForm, max_guests: e.target.value })} /></Field>
                  <Field label="Room inventory"><input required min="1" type="number" className="field-input" value={roomForm.inventory_count} onChange={e => setRoomForm({ ...roomForm, inventory_count: e.target.value })} /></Field>
                  <Field label="Description"><textarea rows="3" className="field-input" value={roomForm.description} onChange={e => setRoomForm({ ...roomForm, description: e.target.value })} /></Field>
                  <Field label="Features (one per line)"><textarea rows="3" className="field-input" value={roomForm.features} onChange={e => setRoomForm({ ...roomForm, features: e.target.value })} /></Field>
                  <Field label="Room image upload">
                    <input ref={roomFileRef} type="file" accept="image/png,image/jpeg,image/webp" className="block w-full text-xs" />
                    {roomForm.image_url && <img src={roomForm.image_url} alt="Current room" className="mt-3 h-24 w-36 rounded object-cover" />}
                    <p className="mt-1 text-[10px] text-stone-500">Choose a new file to replace the current image. Max 5 MB.</p>
                  </Field>
                  <div className="flex flex-wrap items-end gap-2">
                    <button disabled={busy} className="flex items-center gap-2 bg-[#20352b] px-5 py-3 text-xs font-semibold text-white disabled:opacity-50">
                      <Plus size={15} />{editingRoom ? 'Save Room Changes' : 'Add Room'}
                    </button>
                    {editingRoom && <button type="button" onClick={() => { setEditingRoom(null); setRoomForm(emptyRoom); if (roomFileRef.current) roomFileRef.current.value = ''; }} className="border px-5 py-3 text-xs">Cancel Edit</button>}
                  </div>
                </form>

                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {rooms.map(room => (
                    <article key={room.id} className="overflow-hidden rounded-xl border bg-white">
                      {room.image_url && <img src={room.image_url} alt={room.name} className="h-48 w-full object-cover" />}
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-xl">{room.name}</h3>
                          <Status status={room.is_active ? 'confirmed' : 'cancelled'} />
                        </div>
                        <p className="mt-2 text-lg font-semibold">{formatINR(Number(room.price_per_night))}<span className="text-xs font-normal text-stone-400"> / night</span></p>
                        <p className="mt-1 text-xs text-stone-500">{room.max_guests} guests · Inventory {room.inventory_count}</p>
                        <div className="mt-4 flex flex-wrap gap-3 border-t pt-4 text-xs">
                          <button onClick={() => editRoom(room)} className="flex items-center gap-1 text-[#947344]"><Pencil size={14} /> Edit</button>
                          <button onClick={() => toggleRoom(room)} className="flex items-center gap-1 text-stone-600">{room.is_active ? <EyeOff size={14} /> : <Eye size={14} />} {room.is_active ? 'Hide' : 'Publish'}</button>
                          <button onClick={() => deleteRoom(room)} className="flex items-center gap-1 text-red-500"><Trash2 size={14} /> Delete</button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </Section>
            )}

            {activeTab === 'customers' && (
              <Section title="Guest Directory" subtitle="Customer details from reservations.">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[550px] text-left">
                    <thead><tr className="border-b text-[10px] uppercase text-stone-400"><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Phone</th></tr></thead>
                    <tbody>{customers.map((c, i) => <tr key={c.email || i} className="border-b"><td className="p-3 text-sm">{c.name || 'Guest'}</td><td className="p-3 text-xs">{c.email || '—'}</td><td className="p-3 text-xs">{c.phone || '—'}</td></tr>)}</tbody>
                  </table>
                  {!customers.length && <Empty message="Customer details will appear after bookings." />}
                </div>
              </Section>
            )}

            {activeTab === 'gallery' && (
              <Section title="Gallery Management" subtitle="Upload photographs from your computer and publish them on the website.">
                <form onSubmit={saveGallery} className="mb-8 grid gap-4 rounded-xl bg-[#f8f6f0] p-5 sm:grid-cols-2">
                  <Field label="Image title"><input required className="field-input" value={galleryTitle} onChange={e => setGalleryTitle(e.target.value)} placeholder="Heritage Lounge" /></Field>
                  <Field label="Choose image"><input ref={galleryFileRef} required type="file" accept="image/png,image/jpeg,image/webp" className="block w-full text-xs" onChange={e => { const file = e.target.files?.[0]; setGalleryFile(file || null); setGalleryPreview(file ? URL.createObjectURL(file) : ''); }} /><p className="mt-1 text-[10px] text-stone-500">JPG, PNG or WebP · Max 5 MB</p></Field>
                  {galleryPreview && <img src={galleryPreview} alt="Preview" className="h-44 w-full rounded-lg object-cover sm:col-span-2" />}
                  <button disabled={busy} className="flex items-center justify-center gap-2 bg-[#20352b] px-5 py-3 text-xs font-semibold text-white sm:w-fit"><Upload size={15} /> Upload Image</button>
                </form>

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {gallery.map(item => (
                    <article key={item.id} className="overflow-hidden rounded-xl border bg-white">
                      <img src={item.image_url} alt={item.alt_text || item.title} className="h-48 w-full object-cover" />
                      <div className="flex items-center justify-between gap-3 p-4">
                        <div><p className="text-sm font-semibold">{item.title}</p><p className="text-[10px] text-stone-400">{item.is_published ? 'Published' : 'Hidden'}</p></div>
                        <div className="flex gap-3">
                          <button title="Publish or hide" onClick={() => toggleGallery(item)}>{item.is_published ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                          <button title="Delete" onClick={() => deleteGallery(item)} className="text-red-500"><Trash2 size={16} /></button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                {!gallery.length && <Empty message="No gallery images uploaded yet." />}
              </Section>
            )}


            {activeTab === 'reviews' && (
              <Section
                title="Guest Feedback & Reviews"
                subtitle="View guest feedback, manage complaints and approve public reviews."
              >
                <div className="mb-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg bg-[#f8f6f0] p-4">
                    <p className="text-xs text-stone-500">Total Feedback</p>
                    <p className="mt-2 text-2xl font-semibold">{guestFeedback.length}</p>
                  </div>

                  <div className="rounded-lg bg-[#f8f6f0] p-4">
                    <p className="text-xs text-stone-500">Pending Approval</p>
                    <p className="mt-2 text-2xl font-semibold">
                      {guestFeedback.filter(f =>
                        f.stage === 'check_out' &&
                        f.category === 'overall' &&
                        f.consent_to_publish &&
                        !f.is_published &&
                        f.admin_note !== 'Rejected by admin'
                      ).length}
                    </p>
                  </div>

                  <div className="rounded-lg bg-[#f8f6f0] p-4">
                    <p className="text-xs text-stone-500">Open Complaints</p>
                    <p className="mt-2 text-2xl font-semibold">
                      {guestFeedback.filter(f =>
                        f.issue_reported && f.resolution_status !== 'resolved'
                      ).length}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1100px] text-left">
                    <thead>
                      <tr className="border-b bg-[#f8f6f0] text-[10px] uppercase text-stone-500">
                        <th className="p-3">Guest</th>
                        <th className="p-3">Booking ID</th>
                        <th className="p-3">Stage / Category</th>
                        <th className="p-3">Rating</th>
                        <th className="p-3">Review / Complaint</th>
                        <th className="p-3">Date</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {guestFeedback.map(feedback => {
                        const booking = bookings.find(
                          b => String(b.id) === String(feedback.booking_id)
                        );

                        const guestName =
                          booking?.guest_name || booking?.name || 'Guest';

                        const guestEmail =
                          booking?.guest_email || booking?.email || '—';

                        const categoryLabels = {
                          welcome: 'Welcome Experience',
                          checkin_process: 'Arrival / Check-in',
                          room: 'Room Cleanliness & Comfort',
                          food: 'Food Experience',
                          staff_behaviour: 'Employee Behaviour',
                          facilities: 'Service / Facilities',
                          issue_handling: 'Issue Handling',
                          overall: 'Overall Experience',
                          recommendation: 'Recommendation'
                        };

                        const canPublish =
                          feedback.stage === 'check_out' &&
                          feedback.category === 'overall' &&
                          feedback.consent_to_publish;

                        const rejected = feedback.admin_note === 'Rejected by admin';

                        return (
                          <tr key={feedback.id} className="border-b align-top">
                            <td className="p-3">
                              <p className="text-sm font-semibold">{guestName}</p>
                              <p className="mt-1 text-xs text-stone-400">{guestEmail}</p>
                            </td>

                            <td className="p-3 text-xs">
                              {String(feedback.booking_id).slice(0, 8)}
                            </td>

                            <td className="p-3">
                              <p className="text-xs font-medium">
                                {feedback.stage.replaceAll('_', ' ')}
                              </p>
                              <p className="mt-1 text-xs text-stone-500">
                                {categoryLabels[feedback.category] || feedback.category}
                              </p>
                            </td>

                            <td className="p-3 text-sm">
                              {feedback.rating
                                ? `${'★'.repeat(feedback.rating)}${'☆'.repeat(5 - feedback.rating)}`
                                : '—'}
                            </td>

                            <td className="max-w-[280px] p-3">
                              <p className="whitespace-normal text-xs leading-5">
                                {feedback.comment || 'No written review'}
                              </p>

                              {feedback.issue_reported && (
                                <div className="mt-2 rounded bg-red-50 p-2">
                                  <p className="text-[10px] font-semibold text-red-700">
                                    Complaint reported
                                  </p>
                                  <p className="mt-1 text-xs text-red-600">
                                    {feedback.issue_details || feedback.comment || 'Details not provided'}
                                  </p>
                                </div>
                              )}
                            </td>

                            <td className="p-3 text-xs">
                              {new Date(feedback.created_at).toLocaleDateString('en-IN')}
                            </td>

                            <td className="p-3">
                              {canPublish ? (
                                <Status status={
                                  feedback.is_published
                                    ? 'confirmed'
                                    : rejected
                                      ? 'cancelled'
                                      : 'pending'
                                } />
                              ) : (
                                <Status status={
                                  feedback.issue_reported
                                    ? feedback.resolution_status
                                    : 'confirmed'
                                } />
                              )}
                              {feedback.issue_reported && (
                                <p className="mt-1 text-[10px] text-stone-400">
                                  Complaint
                                </p>
                              )}
                            </td>

                            <td className="p-3">
                              <div className="flex flex-col items-start gap-2 text-xs">
                                {canPublish && !feedback.is_published && (
                                  <>
                                    <button
                                      onClick={() => approveGuestReview(feedback)}
                                      className="font-semibold text-emerald-700"
                                    >
                                      Approve
                                    </button>

                                    <button
                                      onClick={() => rejectGuestReview(feedback)}
                                      className="text-red-600"
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}

                                {canPublish && feedback.is_published && (
                                  <button
                                    onClick={() => updateFeedback(feedback, {
                                      is_published: false
                                    })}
                                    className="text-amber-700"
                                  >
                                    Unpublish
                                  </button>
                                )}

                                {feedback.issue_reported &&
                                  feedback.resolution_status !== 'resolved' && (
                                    <>
                                      <button
                                        onClick={() => updateComplaintStatus(feedback, 'in_progress')}
                                        className="text-blue-700"
                                      >
                                        In Progress
                                      </button>

                                      <button
                                        onClick={() => updateComplaintStatus(feedback, 'resolved')}
                                        className="text-emerald-700"
                                      >
                                        Mark Resolved
                                      </button>
                                    </>
                                  )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {!guestFeedback.length && (
                    <Empty message="Guest feedback will appear here after guests submit it." />
                  )}
                </div>
              </Section>
            )}


            {activeTab === 'offers' && (
              <Section title="Special Offers" subtitle="Create promotions and manage active offers.">
                <form onSubmit={addOffer} className="mb-8 grid gap-3 rounded-xl bg-[#f8f6f0] p-5 md:grid-cols-2">
                  <Field label="Offer title"><input required className="field-input" value={offerTitle} onChange={e => setOfferTitle(e.target.value)} placeholder="Weekend Escape" /></Field>
                  <Field label="Discount percentage"><input required type="number" min="1" max="90" className="field-input" value={offerDiscount} onChange={e => setOfferDiscount(e.target.value)} placeholder="10" /></Field>
                  <Field label="Description"><textarea className="field-input" rows="2" value={offerDescription} onChange={e => setOfferDescription(e.target.value)} /></Field>
                  <Field label="Start date"><input type="date" className="field-input" value={offerStart} onChange={e => setOfferStart(e.target.value)} /></Field>
                  <Field label="End date"><input type="date" className="field-input" value={offerEnd} onChange={e => setOfferEnd(e.target.value)} /></Field>
                  <button className="flex items-center gap-2 bg-[#20352b] px-5 py-3 text-xs text-white sm:w-fit"><Plus size={15} /> Create Offer</button>
                </form>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {offers.map(offer => (
                    <article key={offer.id} className="rounded-xl border bg-white p-5">
                      <div className="flex items-start justify-between gap-3"><h3 className="font-display text-xl">{offer.title}</h3><Status status={offer.is_active ? 'confirmed' : 'cancelled'} /></div>
                      <p className="mt-2 text-lg text-[#a17d4d]">{offer.discount_percent}% discount</p>
                      <p className="mt-2 text-xs text-stone-500">{offer.description}</p>
                      <p className="mt-2 text-[10px] text-stone-400">{offer.starts_on || 'No start'} – {offer.ends_on || 'No end'}</p>
                      <div className="mt-4 flex gap-4 border-t pt-3 text-xs">
                        <button onClick={() => toggleOffer(offer)}>{offer.is_active ? 'Deactivate' : 'Activate'}</button>
                        <button onClick={() => deleteOffer(offer)} className="text-red-500">Delete</button>
                      </div>
                    </article>
                  ))}
                </div>
                {!offers.length && <Empty message="No offers created yet." />}
              </Section>
            )}


            {activeTab === 'website-content' && (
              <Section
                title="Website Content Management"
                subtitle="Edit website text and content directly from Supabase."
              >
                <form onSubmit={saveWebsiteContent} className="space-y-5">
                  <Field label="Website section">
                    <select
                      className="field-input"
                      value={contentKey}
                      onChange={e => setContentKey(e.target.value)}
                    >
                      <option value="home">Homepage</option>
                      <option value="about">About Us</option>
                      <option value="dining">Dining</option>
                      <option value="facilities">Facilities</option>
                      <option value="contact">Contact</option>
                      <option value="footer">Footer</option>
                      <option value="global">Global Settings</option>
                    </select>
                  </Field>

                  <Field label="Content JSON">
                    <textarea
                      rows={18}
                      className="field-input font-mono text-xs"
                      value={contentJson}
                      onChange={e => setContentJson(e.target.value)}
                      placeholder={'{\n  "heading": "Welcome to The Rajbari",\n  "description": "Your description here"\n}'}
                    />
                  </Field>

                  <p className="text-xs text-stone-500">
                    Keep valid JSON format. The content key identifies the website section.
                  </p>

                  <button
                    disabled={busy}
                    className="bg-[#20352b] px-6 py-3 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    Save Website Content
                  </button>
                </form>

                <div className="mt-8 border-t pt-6">
                  <h3 className="font-semibold">Saved Content Sections</h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {Object.keys(siteContent).map(key => (
                      <button
                        key={key}
                        onClick={() => setContentKey(key)}
                        className={`border px-4 py-2 text-xs capitalize ${contentKey === key
                          ? 'border-[#20352b] bg-[#20352b] text-white'
                          : 'border-stone-200'
                          }`}
                      >
                        {key.replaceAll('-', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              </Section>
            )}

            {activeTab === 'website-images' && (
              <Section
                title="Website Images Management"
                subtitle="Upload and manage images for different website sections."
              >
                <form
                  onSubmit={saveWebsiteImage}
                  className="grid gap-4 rounded-xl bg-[#f8f6f0] p-5 md:grid-cols-2"
                >
                  <Field label="Website page">
                    <select
                      className="field-input"
                      value={imagePage}
                      onChange={e => setImagePage(e.target.value)}
                    >
                      <option value="home">Homepage</option>
                      <option value="about">About Us</option>
                      <option value="rooms">Rooms</option>
                      <option value="dining">Dining</option>
                      <option value="facilities">Facilities</option>
                      <option value="gallery">Gallery</option>
                      <option value="contact">Contact</option>
                      <option value="global">Global / Logo</option>
                    </select>
                  </Field>

                  <Field label="Image key (unique)">
                    <input
                      required
                      className="field-input"
                      value={imageKey}
                      onChange={e => setImageKey(e.target.value)}
                      placeholder="hero-banner"
                    />
                  </Field>

                  <Field label="Image description">
                    <input
                      className="field-input"
                      value={imageAlt}
                      onChange={e => setImageAlt(e.target.value)}
                      placeholder="Hotel exterior image"
                    />
                  </Field>

                  <Field label="Choose image">
                    <input
                      required
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="block w-full text-xs"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        setSiteImageFile(file || null);
                        setSiteImagePreview(
                          file ? URL.createObjectURL(file) : ''
                        );
                      }}
                    />
                    <p className="mt-1 text-[10px] text-stone-500">
                      JPG, PNG or WebP · Maximum 5 MB
                    </p>
                  </Field>

                  {siteImagePreview && (
                    <img
                      src={siteImagePreview}
                      alt="Selected image preview"
                      className="h-48 w-full rounded-lg object-cover md:col-span-2"
                    />
                  )}

                  <button
                    disabled={busy}
                    className="flex items-center justify-center gap-2 bg-[#20352b] px-5 py-3 text-xs font-semibold text-white disabled:opacity-50 md:w-fit"
                  >
                    <Upload size={15} />
                    Upload Website Image
                  </button>
                </form>

                <div className="mt-8">
                  <h3 className="mb-5 font-display text-2xl">Uploaded Website Images</h3>

                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {siteImages.map(image => (
                      <article
                        key={image.id}
                        className="overflow-hidden rounded-xl border bg-white"
                      >
                        <img
                          src={image.image_url}
                          alt={image.alt_text || image.image_key}
                          className="h-48 w-full object-cover"
                        />

                        <div className="p-4">
                          <p className="font-semibold">{image.image_key}</p>
                          <p className="mt-1 text-xs capitalize text-stone-500">
                            Page: {image.page}
                          </p>
                          <p className="mt-1 break-all text-[10px] text-stone-400">
                            {image.image_url}
                          </p>

                          <button
                            onClick={() => removeWebsiteImage(image)}
                            className="mt-4 flex items-center gap-2 text-xs text-red-500"
                          >
                            <Trash2 size={14} />
                            Delete Image
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>

                  {!siteImages.length && (
                    <Empty message="No website images uploaded yet." />
                  )}
                </div>
              </Section>
            )}


            <footer className="mt-12 border-t pt-5 text-center text-[10px] text-stone-400">
              © {new Date().getFullYear()} The Rajbari Kolkata · Administration
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return <label className="block space-y-2"><span className="text-xs font-semibold text-stone-600">{label}</span>{children}</label>;
}

function Stat({ label, value, icon: Icon }) {
  return <div className="rounded-xl border bg-white p-5"><div className="flex items-center justify-between"><p className="text-xs text-stone-500">{label}</p><Icon size={18} className="text-[#a17d4d]" /></div><p className="mt-5 font-display text-3xl">{value}</p></div>;
}

function Section({ title, subtitle, children }) {
  return <section><div className="mb-7"><p className="text-[10px] uppercase tracking-[2px] text-[#a17d4d]">HOTEL MANAGEMENT</p><h2 className="mt-2 font-display text-3xl">{title}</h2><p className="mt-2 text-sm text-stone-500">{subtitle}</p></div><div className="rounded-xl border bg-white p-5 md:p-7">{children}</div></section>;
}

function Summary({ label, value }) {
  return <div className="flex items-center justify-between border-b border-white/10 pb-4"><span className="text-xs text-white/65">{label}</span><span className="font-display text-2xl text-[#d6bd92]">{value}</span></div>;
}

function Status({ status }) {
  const styles = { confirmed: 'bg-emerald-50 text-emerald-700', cancelled: 'bg-red-50 text-red-600', pending: 'bg-amber-50 text-amber-700' };
  return <span className={`rounded-full px-3 py-1 text-[10px] font-semibold capitalize ${styles[status] || 'bg-stone-100 text-stone-600'}`}>{status || 'Pending'}</span>;
}

function SearchBox({ value, onChange }) {
  return <div className="flex max-w-md items-center gap-3 rounded-lg border bg-white px-4"><Search size={17} className="text-stone-400" /><input value={value} onChange={e => onChange(e.target.value)} placeholder="Search guest, email or booking ID..." className="w-full py-3 text-sm outline-none" /></div>;
}

function Empty({ message }) {
  return <div className="py-12 text-center text-sm text-stone-400">{message}</div>;
}
