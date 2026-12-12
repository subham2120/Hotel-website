import { useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard, BedDouble, CalendarDays, Users, Images,
  MessageSquare, Tags, LogOut, Menu, X, Plus, Pencil,
  Trash2, CheckCircle, XCircle, IndianRupee, Search,
  Upload, Eye, EyeOff, RefreshCw, FileText, ImagePlus,
  ChevronLeft, ChevronRight, Copy, Check
} from 'lucide-react';

import {
  getBookings,
  updateBookingStatus,
  getAdminRoomInventory
} from '../services/bookingService';

import { supabase } from '../services/supabase';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../data/rooms';
import toast from 'react-hot-toast';

import {
  getAllSiteContent,
  saveSiteContent
} from '../services/siteContentService';

import {
  uploadSiteImage,
  deleteSiteImage
} from '../services/siteImageService';

const BUCKET = 'hotel-images';
const ITEMS_PER_PAGE = 8;

const navigation = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'bookings', label: 'Bookings', icon: CalendarDays },
  { id: 'rooms', label: 'Rooms', icon: BedDouble },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'reviews', label: 'Reviews & Issues', icon: MessageSquare },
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

const inputClass =
  'w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#202820] transition focus:border-[#20352b] focus:outline-none';

export default function AdminDashboard() {
  const { user, role, loading } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState('');
  const [bookingFilter, setBookingFilter] = useState('all');
  const [reviewFilter, setReviewFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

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
  const [showRoomForm, setShowRoomForm] = useState(false);

  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryFile, setGalleryFile] = useState(null);
  const [galleryPreview, setGalleryPreview] = useState('');

  const [offerTitle, setOfferTitle] = useState('');
  const [offerDescription, setOfferDescription] = useState('');
  const [offerDiscount, setOfferDiscount] = useState('');
  const [offerStart, setOfferStart] = useState('');
  const [offerEnd, setOfferEnd] = useState('');

  const getToday = () => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);
  };

  const getTomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);
  };

  const [inventoryCheckIn, setInventoryCheckIn] = useState(getToday);
  const [inventoryCheckOut, setInventoryCheckOut] = useState(getTomorrow);
  const [inventoryRecords, setInventoryRecords] = useState([]);
  const [inventoryLoading, setInventoryLoading] = useState(false);

  const roomFileRef = useRef(null);
  const galleryFileRef = useRef(null);
  const siteImageFileRef = useRef(null);

  const pageTitle =
    navigation.find(item => item.id === activeTab)?.label || 'Overview';

  useEffect(() => {
    setPage(1);
  }, [activeTab, search, bookingFilter, reviewFilter]);

  useEffect(() => {
    setContentJson(JSON.stringify(siteContent[contentKey] || {}, null, 2));
  }, [contentKey, siteContent]);

  const loadAll = async () => {
    setBusy(true);
    try {
      const results = await Promise.all([
        supabase.from('rooms').select('*').order('created_at', { ascending: false }),
        getBookings(),
        supabase.from('gallery').select('*').order('sort_order'),
        supabase.from('testimonials').select('*').order('created_at', { ascending: false }),
        supabase.from('guest_feedback').select('*').order('created_at', { ascending: false }),
        supabase.from('offers').select('*').order('created_at', { ascending: false }),
        getAllSiteContent(),
        supabase.from('site_images').select('*').order('sort_order')
      ]);

      const [
        roomResult,
        bookingResult,
        galleryResult,
        reviewResult,
        feedbackResult,
        offerResult,
        contentResult,
        imageResult
      ] = results;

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

  const loadInventory = async () => {
    if (!inventoryCheckIn || !inventoryCheckOut || inventoryCheckOut <= inventoryCheckIn) {
      return toast.error('Check-out date must be after check-in date');
    }

    setInventoryLoading(true);
    try {
      const result = await getAdminRoomInventory(inventoryCheckIn, inventoryCheckOut);
      setInventoryRecords(result.inventory || []);
    } catch (error) {
      toast.error(error.message || 'Unable to load room inventory');
    } finally {
      setInventoryLoading(false);
    }
  };

  useEffect(() => {
    if (role === 'admin') {
      loadAll();
      loadInventory();
    }
  }, [role]);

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

    const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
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
      await supabase.storage.from(BUCKET).remove([path]);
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

      const slug = (roomForm.slug.trim() || roomForm.name.trim())
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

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
      setShowRoomForm(false);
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
    setShowRoomForm(true);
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
    if (!window.confirm(`Delete "${room.name}"? Existing bookings may prevent deletion.`)) return;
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
      toast.success(room.is_active ? 'Room hidden' : 'Room published');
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
      toast.success(item.is_published ? 'Hidden from website' : 'Published');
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
    await updateFeedback(feedback, { is_published: true, admin_note: null });
  };

  const rejectGuestReview = async feedback => {
    await updateFeedback(feedback, { is_published: false, admin_note: 'Rejected by admin' });
  };

  const updateComplaintStatus = async (feedback, status) => {
    await updateFeedback(feedback, { resolution_status: status });
  };

  const addOffer = async event => {
    event.preventDefault();
    if (!offerTitle.trim() || Number(offerDiscount) < 1 || Number(offerDiscount) > 90) {
      return toast.error('Enter a discount between 1% and 90%');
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
      toast.success(offer.is_active ? 'Offer deactivated' : 'Offer activated');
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
    setBusy(true);
    try {
      const parsedContent = JSON.parse(contentJson);
      await saveSiteContent(contentKey, parsedContent);
      toast.success('Website content saved');
      await loadAll();
    } catch (error) {
      if (error instanceof SyntaxError) {
        toast.error('Invalid JSON format. Check commas and quotes.');
      } else {
        toast.error(error.message || 'Unable to save content');
      }
    } finally {
      setBusy(false);
    }
  };

  const saveWebsiteImage = async event => {
    event.preventDefault();
    if (!imageKey.trim() || !siteImageFile) {
      return toast.error('Enter image key and choose an image');
    }

    setBusy(true);
    try {
      await uploadSiteImage(siteImageFile, imagePage, imageKey.trim(), imageAlt.trim());
      toast.success('Website image uploaded');
      setImageKey('');
      setImageAlt('');
      setSiteImageFile(null);
      setSiteImagePreview('');
      if (siteImageFileRef.current) siteImageFileRef.current.value = '';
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
      toast.success(`Booking marked as ${status}`);
      await loadAll();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const copyUrl = (id, url) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast.success('Image URL copied');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Derived data
  const customers = [
    ...new Map(
      bookings
        .filter(b => b.guest_email || b.email)
        .map(b => [
          b.guest_email || b.email,
          {
            name: b.guest_name || b.name,
            email: b.guest_email || b.email,
            phone: b.guest_phone || b.phone
          }
        ])
    ).values()
  ];

  const revenue = bookings
    .filter(b => b.status !== 'cancelled')
    .reduce((sum, b) => sum + Number(b.total_price || b.total || 0), 0);

  const confirmedCount = bookings.filter(b => b.status === 'confirmed').length;
  const pendingBookingsCount = bookings.filter(b => b.status === 'pending').length;

  const pendingReviewsCount = guestFeedback.filter(
    f =>
      f.stage === 'check_out' &&
      f.category === 'overall' &&
      f.consent_to_publish &&
      !f.is_published &&
      f.admin_note !== 'Rejected by admin'
  ).length;

  const openComplaintsCount = guestFeedback.filter(
    f => f.issue_reported && f.resolution_status !== 'resolved'
  ).length;

  const filteredBookings = bookings.filter(b => {
    const matchesStatus = bookingFilter === 'all' || (b.status || 'pending') === bookingFilter;
    const term = search.toLowerCase();
    const matchesTerm = [b.guest_name, b.name, b.guest_email, b.email, b.id].some(val =>
      String(val || '').toLowerCase().includes(term)
    );
    return matchesStatus && matchesTerm;
  });

  const filteredCustomers = customers.filter(c => {
    const term = search.toLowerCase();
    return [c.name, c.email, c.phone].some(val =>
      String(val || '').toLowerCase().includes(term)
    );
  });

  const filteredFeedback = guestFeedback.filter(f => {
    if (reviewFilter === 'pending') {
      return (
        f.stage === 'check_out' &&
        f.category === 'overall' &&
        f.consent_to_publish &&
        !f.is_published &&
        f.admin_note !== 'Rejected by admin'
      );
    }
    if (reviewFilter === 'complaints') {
      return f.issue_reported && f.resolution_status !== 'resolved';
    }
    return true;
  });

  const paginate = list => {
    const totalPages = Math.max(1, Math.ceil(list.length / ITEMS_PER_PAGE));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return {
      items: list.slice(start, start + ITEMS_PER_PAGE),
      totalPages,
      currentPage: safePage
    };
  };

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f7f3] text-sm text-stone-600">
        Loading admin dashboard…
      </div>
    );
  }

  if (!user || role !== 'admin') {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f7f7f3] p-6">
        <div className="max-w-md rounded-xl border border-stone-300 bg-white p-8 text-center">
          <h1 className="font-display text-2xl text-[#202820]">Admin Access Required</h1>
          <p className="mt-2 text-sm text-stone-500">
            Please sign in with an authorised administrator account.
          </p>
          <a
            href="/login"
            className="mt-6 inline-block rounded-lg bg-[#20352b] px-6 py-2.5 text-sm font-medium text-white"
          >
            Go to Login
          </a>
        </div>
      </div>
    );
  }

  const bookingPageData = paginate(filteredBookings);
  const customerPageData = paginate(filteredCustomers);
  const feedbackPageData = paginate(filteredFeedback);

  return (
    <div className="min-h-screen bg-[#f7f7f3] text-[#202820]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3.5 lg:hidden">
        <div>
          <p className="font-display text-lg font-medium">The Rajbari</p>
          <p className="text-[10px] uppercase tracking-widest text-stone-500">{pageTitle}</p>
        </div>
        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="rounded-lg border border-stone-300 p-2 text-stone-700"
          aria-label="Toggle Menu"
        >
          {mobileMenu ? <X size={19} /> : <Menu size={19} />}
        </button>
      </header>

      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#20352b] text-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            mobileMenu ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="border-b border-white/10 px-6 py-7">
            <p className="font-display text-2xl">The Rajbari</p>
            <p className="mt-1 text-[10px] uppercase tracking-[3px] text-[#d6bd92]">
              Kolkata · Admin
            </p>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-5">
            {navigation.map(item => {
              const Icon = item.icon;
              const badge =
                item.id === 'bookings'
                  ? pendingBookingsCount
                  : item.id === 'reviews'
                  ? pendingReviewsCount + openComplaintsCount
                  : 0;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenu(false);
                    setSearch('');
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm transition ${
                    activeTab === item.id
                      ? 'bg-[#d6bd92] font-medium text-[#20352b]'
                      : 'text-white/75 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={17} />
                    {item.label}
                  </span>
                  {badge > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        activeTab === item.id
                          ? 'bg-[#20352b] text-[#d6bd92]'
                          : 'bg-[#d6bd92]/20 text-[#d6bd92]'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-4">
            <p className="mb-2 truncate px-2 text-xs text-white/60">{user.email}</p>
            <button
              onClick={() => (window.location.href = '/')}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/75 hover:bg-white/10 hover:text-white"
            >
              <LogOut size={16} /> Back to Website
            </button>
          </div>
        </aside>

        {mobileMenu && (
          <button
            aria-label="Close menu"
            onClick={() => setMobileMenu(false)}
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          />
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1">
          <div className="hidden items-center justify-between border-b border-stone-200 bg-white px-8 py-4 lg:flex">
            <div>
              <p className="text-xs text-stone-400">Administration / {pageTitle}</p>
              <h1 className="font-display text-2xl">{pageTitle}</h1>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={loadAll}
                disabled={busy}
                className="flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
              >
                <RefreshCw size={14} className={busy ? 'animate-spin' : ''} />
                {busy ? 'Syncing…' : 'Refresh'}
              </button>
              <div className="flex items-center gap-2.5 border-l border-stone-200 pl-4">
                <span className="text-xs text-stone-600">{user.email}</span>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#20352b] text-xs font-semibold text-[#d6bd92]">
                  A
                </span>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8">
            {/* Mobile Refresh */}
            <div className="mb-4 flex justify-end lg:hidden">
              <button
                onClick={loadAll}
                disabled={busy}
                className="flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium"
              >
                <RefreshCw size={13} className={busy ? 'animate-spin' : ''} /> Refresh
              </button>
            </div>

            {/* OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Stat label="Total Bookings" value={bookings.length} icon={CalendarDays} />
                  <Stat label="Room Categories" value={rooms.length} icon={BedDouble} />
                  <Stat label="Total Guests" value={customers.length} icon={Users} />
                  <Stat label="Booking Revenue" value={formatINR(revenue)} icon={IndianRupee} />
                </div>

                <div className="grid gap-6 xl:grid-cols-3">
                  <section className="rounded-xl border border-stone-300 bg-white p-5 sm:p-6 xl:col-span-2">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-xl">Recent Bookings</h2>
                      <button
                        onClick={() => setActiveTab('bookings')}
                        className="text-xs font-medium text-[#20352b] underline"
                      >
                        View all
                      </button>
                    </div>
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full min-w-[520px] text-left">
                        <thead>
                          <tr className="border-b border-stone-200 text-[11px] uppercase text-stone-400">
                            <th className="pb-3 font-medium">Guest</th>
                            <th className="pb-3 font-medium">Check In</th>
                            <th className="pb-3 font-medium">Amount</th>
                            <th className="pb-3 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {bookings.slice(0, 6).map(b => (
                            <tr key={b.id}>
                              <td className="py-3.5 text-sm">
                                <p className="font-medium">{b.guest_name || b.name || 'Guest'}</p>
                                <p className="text-xs text-stone-400">{b.guest_email || b.email}</p>
                              </td>
                              <td className="py-3.5 text-xs text-stone-600">
                                {b.check_in || b.checkIn || '—'}
                              </td>
                              <td className="py-3.5 text-xs font-medium">
                                {formatINR(Number(b.total_price || b.total || 0))}
                              </td>
                              <td className="py-3.5">
                                <Status status={b.status} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {!bookings.length && <Empty message="No bookings available yet." />}
                    </div>
                  </section>

                  <section className="rounded-xl border border-[#20352b] bg-[#20352b] p-6 text-white">
                    <p className="text-[10px] uppercase tracking-widest text-[#d6bd92]">
                      AT A GLANCE
                    </p>
                    <h2 className="mt-2 font-display text-2xl">Action Summary</h2>
                    <div className="mt-6 space-y-4">
                      <Summary label="Confirmed Bookings" value={confirmedCount} />
                      <Summary label="Pending Bookings" value={pendingBookingsCount} />
                      <Summary label="Pending Reviews" value={pendingReviewsCount} />
                      <Summary label="Open Complaints" value={openComplaintsCount} />
                      <Summary
                        label="Active Offers"
                        value={offers.filter(o => o.is_active).length}
                      />
                    </div>
                  </section>
                </div>
              </div>
            )}

            {/* BOOKINGS */}
            {activeTab === 'bookings' && (
              <Section title="Reservations" subtitle="Review, filter and update guest bookings.">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <SearchBox
                    value={search}
                    onChange={setSearch}
                    placeholder="Search guest, email or ID..."
                  />
                  <div className="flex flex-wrap gap-2">
                    {['all', 'pending', 'confirmed', 'cancelled'].map(st => (
                      <button
                        key={st}
                        onClick={() => setBookingFilter(st)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition ${
                          bookingFilter === st
                            ? 'border-[#20352b] bg-[#20352b] text-white'
                            : 'border-stone-300 bg-white text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 overflow-x-auto rounded-lg border border-stone-200">
                  <table className="w-full min-w-[820px] text-left">
                    <thead className="bg-stone-50">
                      <tr className="border-b border-stone-200 text-[11px] uppercase text-stone-500">
                        <th className="p-3.5 font-medium">Guest</th>
                        <th className="p-3.5 font-medium">Room</th>
                        <th className="p-3.5 font-medium">Stay Dates</th>
                        <th className="p-3.5 font-medium">Amount</th>
                        <th className="p-3.5 font-medium">Status</th>
                        <th className="p-3.5 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {bookingPageData.items.map(b => (
                        <tr key={b.id} className="hover:bg-stone-50/60">
                          <td className="p-3.5 text-sm">
                            <p className="font-medium">{b.guest_name || b.name || 'Guest'}</p>
                            <p className="text-xs text-stone-400">{b.guest_email || b.email}</p>
                            <p className="text-xs text-stone-400">{b.guest_phone || b.phone}</p>
                          </td>
                          <td className="p-3.5 text-xs font-medium">
                            {b.roomName || b.rooms?.name || 'Room'}
                          </td>
                          <td className="p-3.5 text-xs text-stone-600">
                            {b.check_in || b.checkIn} → {b.check_out || b.checkOut}
                          </td>
                          <td className="p-3.5 text-xs font-semibold">
                            {formatINR(Number(b.total_price || b.total || 0))}
                          </td>
                          <td className="p-3.5">
                            <Status status={b.status} />
                          </td>
                          <td className="p-3.5">
                            <div className="flex items-center gap-2">
                              {b.status !== 'confirmed' && (
                                <button
                                  onClick={() => changeStatus(b.id, 'confirmed')}
                                  className="flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                                >
                                  <CheckCircle size={14} /> Confirm
                                </button>
                              )}
                              {b.status !== 'cancelled' && (
                                <button
                                  onClick={() => changeStatus(b.id, 'cancelled')}
                                  className="flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-100"
                                >
                                  <XCircle size={14} /> Cancel
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!bookingPageData.items.length && (
                    <Empty message="No matching bookings found." />
                  )}
                </div>

                <Pagination
                  currentPage={bookingPageData.currentPage}
                  totalPages={bookingPageData.totalPages}
                  onPageChange={setPage}
                />
              </Section>
            )}

            {/* ROOMS */}
            {activeTab === 'rooms' && (
              <Section
                title="Room Management"
                subtitle="Check live inventory and manage room categories."
                action={
                  <button
                    onClick={() => {
                      setEditingRoom(null);
                      setRoomForm(emptyRoom);
                      setShowRoomForm(!showRoomForm);
                    }}
                    className="flex items-center gap-2 rounded-lg bg-[#20352b] px-4 py-2.5 text-xs font-medium text-white"
                  >
                    {showRoomForm ? <X size={15} /> : <Plus size={15} />}
                    {showRoomForm ? 'Close Form' : 'Add New Room'}
                  </button>
                }
              >
                {/* Add / Edit Room Form */}
                {showRoomForm && (
                  <form
                    onSubmit={saveRoom}
                    className="mb-8 grid gap-4 rounded-xl border border-stone-300 bg-[#f8f6f0] p-5 md:grid-cols-2"
                  >
                    <div className="md:col-span-2">
                      <h3 className="font-display text-lg">
                        {editingRoom ? 'Edit Room Details' : 'Add New Room Category'}
                      </h3>
                    </div>
                    <Field label="Room name *">
                      <input
                        required
                        className={inputClass}
                        value={roomForm.name}
                        onChange={e => setRoomForm({ ...roomForm, name: e.target.value })}
                        placeholder="Heritage Deluxe Room"
                      />
                    </Field>
                    <Field label="URL slug (optional)">
                      <input
                        className={inputClass}
                        value={roomForm.slug}
                        onChange={e => setRoomForm({ ...roomForm, slug: e.target.value })}
                        placeholder="heritage-deluxe"
                      />
                    </Field>
                    <Field label="Category">
                      <input
                        className={inputClass}
                        value={roomForm.category}
                        onChange={e => setRoomForm({ ...roomForm, category: e.target.value })}
                      />
                    </Field>
                    <Field label="Price per night (₹) *">
                      <input
                        required
                        min="1"
                        type="number"
                        className={inputClass}
                        value={roomForm.price_per_night}
                        onChange={e =>
                          setRoomForm({ ...roomForm, price_per_night: e.target.value })
                        }
                      />
                    </Field>
                    <Field label="Maximum guests *">
                      <input
                        required
                        min="1"
                        max="12"
                        type="number"
                        className={inputClass}
                        value={roomForm.max_guests}
                        onChange={e => setRoomForm({ ...roomForm, max_guests: e.target.value })}
                      />
                    </Field>
                    <Field label="Total rooms (Inventory) *">
                      <input
                        required
                        min="1"
                        type="number"
                        className={inputClass}
                        value={roomForm.inventory_count}
                        onChange={e =>
                          setRoomForm({ ...roomForm, inventory_count: e.target.value })
                        }
                      />
                    </Field>
                    <Field label="Description">
                      <textarea
                        rows="3"
                        className={inputClass}
                        value={roomForm.description}
                        onChange={e => setRoomForm({ ...roomForm, description: e.target.value })}
                      />
                    </Field>
                    <Field label="Features (one per line)">
                      <textarea
                        rows="3"
                        className={inputClass}
                        value={roomForm.features}
                        onChange={e => setRoomForm({ ...roomForm, features: e.target.value })}
                        placeholder={'King Size Bed\nComplimentary Breakfast\nGarden View'}
                      />
                    </Field>
                    <Field label="Room image (JPG, PNG, WebP · Max 5MB)">
                      <input
                        ref={roomFileRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="block w-full text-xs text-stone-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#20352b] file:px-3 file:py-2 file:text-xs file:text-white"
                      />
                      {roomForm.image_url && (
                        <img
                          src={roomForm.image_url}
                          alt="Current room"
                          className="mt-3 h-24 w-36 rounded-lg border border-stone-300 object-cover"
                        />
                      )}
                    </Field>
                    <div className="flex flex-wrap items-end gap-2">
                      <button
                        disabled={busy}
                        className="flex items-center gap-2 rounded-lg bg-[#20352b] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
                      >
                        <Plus size={15} /> {editingRoom ? 'Save Changes' : 'Create Room'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRoom(null);
                          setRoomForm(emptyRoom);
                          setShowRoomForm(false);
                        }}
                        className="rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Live Inventory Checker */}
                <div className="mb-8 rounded-xl border border-stone-200 bg-stone-50/60 p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="grid flex-1 gap-3 sm:grid-cols-2">
                      <Field label="Check-in Date">
                        <input
                          type="date"
                          min={getToday()}
                          className={inputClass}
                          value={inventoryCheckIn}
                          onChange={e => setInventoryCheckIn(e.target.value)}
                        />
                      </Field>
                      <Field label="Check-out Date">
                        <input
                          type="date"
                          min={inventoryCheckIn}
                          className={inputClass}
                          value={inventoryCheckOut}
                          onChange={e => setInventoryCheckOut(e.target.value)}
                        />
                      </Field>
                    </div>
                    <button
                      type="button"
                      onClick={loadInventory}
                      disabled={inventoryLoading}
                      className="rounded-lg bg-[#20352b] px-5 py-2.5 text-xs font-medium text-white disabled:opacity-50"
                    >
                      {inventoryLoading ? 'Checking…' : 'Check Availability'}
                    </button>
                  </div>

                  {inventoryRecords.length > 0 && (
                    <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {inventoryRecords.map(item => (
                        <div
                          key={item.room_id}
                          className="rounded-lg border border-stone-200 bg-white p-4"
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold">{item.room_name}</h4>
                            <span className="text-xs font-medium text-stone-500">
                              {formatINR(Number(item.price_per_night))}/night
                            </span>
                          </div>
                          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                            <div className="rounded border border-stone-200 p-2">
                              <p className="text-[10px] text-stone-400">Total</p>
                              <p className="mt-0.5 font-semibold">{item.total_rooms}</p>
                            </div>
                            <div className="rounded border border-stone-200 p-2">
                              <p className="text-[10px] text-stone-400">Booked</p>
                              <p className="mt-0.5 font-semibold">{item.booked_rooms}</p>
                            </div>
                            <div className="rounded border border-emerald-200 bg-emerald-50 p-2">
                              <p className="text-[10px] text-emerald-700">Available</p>
                              <p className="mt-0.5 font-semibold text-emerald-700">
                                {item.available_rooms}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Room Cards */}
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {rooms.map(room => (
                    <article
                      key={room.id}
                      className="overflow-hidden rounded-xl border border-stone-300 bg-white"
                    >
                      {room.image_url && (
                        <img
                          src={room.image_url}
                          alt={room.name}
                          className="h-44 w-full object-cover"
                        />
                      )}
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-lg">{room.name}</h3>
                          <Status status={room.is_active ? 'confirmed' : 'cancelled'} />
                        </div>
                        <p className="mt-1.5 text-base font-semibold">
                          {formatINR(Number(room.price_per_night))}
                          <span className="text-xs font-normal text-stone-400"> / night</span>
                        </p>
                        <p className="mt-1 text-xs text-stone-500">
                          Up to {room.max_guests} guests · {room.inventory_count} rooms
                        </p>
                        <div className="mt-4 flex flex-wrap gap-3 border-t border-stone-100 pt-3.5 text-xs font-medium">
                          <button
                            onClick={() => editRoom(room)}
                            className="flex items-center gap-1 text-[#947344] hover:underline"
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            onClick={() => toggleRoom(room)}
                            className="flex items-center gap-1 text-stone-600 hover:underline"
                          >
                            {room.is_active ? <EyeOff size={13} /> : <Eye size={13} />}
                            {room.is_active ? 'Hide' : 'Publish'}
                          </button>
                          <button
                            onClick={() => deleteRoom(room)}
                            className="flex items-center gap-1 text-red-500 hover:underline"
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </Section>
            )}

            {/* CUSTOMERS */}
            {activeTab === 'customers' && (
              <Section title="Guest Directory" subtitle="Unique guests from reservation records.">
                <SearchBox
                  value={search}
                  onChange={setSearch}
                  placeholder="Search guest name, email or phone..."
                />
                <div className="mt-5 overflow-x-auto rounded-lg border border-stone-200">
                  <table className="w-full min-w-[520px] text-left">
                    <thead className="bg-stone-50">
                      <tr className="border-b border-stone-200 text-[11px] uppercase text-stone-500">
                        <th className="p-3.5 font-medium">Name</th>
                        <th className="p-3.5 font-medium">Email</th>
                        <th className="p-3.5 font-medium">Phone</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {customerPageData.items.map((c, i) => (
                        <tr key={c.email || i}>
                          <td className="p-3.5 text-sm font-medium">{c.name || 'Guest'}</td>
                          <td className="p-3.5 text-xs text-stone-600">{c.email || '—'}</td>
                          <td className="p-3.5 text-xs text-stone-600">{c.phone || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!customerPageData.items.length && (
                    <Empty message="No customer records found." />
                  )}
                </div>
                <Pagination
                  currentPage={customerPageData.currentPage}
                  totalPages={customerPageData.totalPages}
                  onPageChange={setPage}
                />
              </Section>
            )}

            {/* GALLERY */}
            {activeTab === 'gallery' && (
              <Section title="Gallery Management" subtitle="Upload and publish hotel photographs.">
                <form
                  onSubmit={saveGallery}
                  className="mb-8 grid gap-4 rounded-xl border border-stone-300 bg-[#f8f6f0] p-5 sm:grid-cols-2"
                >
                  <Field label="Image title *">
                    <input
                      required
                      className={inputClass}
                      value={galleryTitle}
                      onChange={e => setGalleryTitle(e.target.value)}
                      placeholder="Heritage Courtyard"
                    />
                  </Field>
                  <Field label="Choose image (JPG, PNG, WebP · Max 5MB) *">
                    <input
                      ref={galleryFileRef}
                      required
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="block w-full text-xs text-stone-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#20352b] file:px-3 file:py-2 file:text-xs file:text-white"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        setGalleryFile(file || null);
                        setGalleryPreview(file ? URL.createObjectURL(file) : '');
                      }}
                    />
                  </Field>
                  {galleryPreview && (
                    <img
                      src={galleryPreview}
                      alt="Preview"
                      className="h-44 w-full rounded-lg border border-stone-300 object-cover sm:col-span-2"
                    />
                  )}
                  <button
                    disabled={busy}
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#20352b] px-5 py-2.5 text-xs font-semibold text-white sm:w-fit"
                  >
                    <Upload size={15} /> Upload Photo
                  </button>
                </form>

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {gallery.map(item => (
                    <article
                      key={item.id}
                      className="overflow-hidden rounded-xl border border-stone-300 bg-white"
                    >
                      <img
                        src={item.image_url}
                        alt={item.alt_text || item.title}
                        className="h-48 w-full object-cover"
                      />
                      <div className="flex items-center justify-between gap-3 p-4">
                        <div>
                          <p className="text-sm font-semibold">{item.title}</p>
                          <p className="text-[11px] text-stone-400">
                            {item.is_published ? 'Published' : 'Hidden'}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            title="Publish or hide"
                            onClick={() => toggleGallery(item)}
                            className="rounded-lg border border-stone-200 p-2 hover:bg-stone-50"
                          >
                            {item.is_published ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>
                          <button
                            title="Delete"
                            onClick={() => deleteGallery(item)}
                            className="rounded-lg border border-red-200 p-2 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                {!gallery.length && <Empty message="No gallery images uploaded yet." />}
              </Section>
            )}

            {/* REVIEWS & FEEDBACK */}
            {activeTab === 'reviews' && (
              <Section
                title="Guest Feedback & Issues"
                subtitle="Approve checkout reviews for the website and resolve guest complaints."
              >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'all', label: `All (${guestFeedback.length})` },
                      { id: 'pending', label: `Pending Reviews (${pendingReviewsCount})` },
                      { id: 'complaints', label: `Open Complaints (${openComplaintsCount})` }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => setReviewFilter(tab.id)}
                        className={`rounded-lg border px-3.5 py-1.5 text-xs font-medium transition ${
                          reviewFilter === tab.id
                            ? 'border-[#20352b] bg-[#20352b] text-white'
                            : 'border-stone-300 bg-white text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto rounded-lg border border-stone-200">
                  <table className="w-full min-w-[980px] text-left">
                    <thead className="bg-stone-50">
                      <tr className="border-b border-stone-200 text-[11px] uppercase text-stone-500">
                        <th className="p-3.5 font-medium">Guest</th>
                        <th className="p-3.5 font-medium">Stage / Category</th>
                        <th className="p-3.5 font-medium">Rating</th>
                        <th className="p-3.5 font-medium">Comment / Issue</th>
                        <th className="p-3.5 font-medium">Status</th>
                        <th className="p-3.5 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {feedbackPageData.items.map(feedback => {
                        const booking = bookings.find(
                          b => String(b.id) === String(feedback.booking_id)
                        );
                        const guestName = booking?.guest_name || booking?.name || 'Guest';
                        const guestEmail = booking?.guest_email || booking?.email || '—';

                        const canPublish =
                          feedback.stage === 'check_out' &&
                          feedback.category === 'overall' &&
                          feedback.consent_to_publish;

                        const rejected = feedback.admin_note === 'Rejected by admin';

                        return (
                          <tr key={feedback.id} className="align-top">
                            <td className="p-3.5">
                              <p className="text-sm font-medium">{guestName}</p>
                              <p className="text-xs text-stone-400">{guestEmail}</p>
                              <p className="mt-1 text-[10px] text-stone-400">
                                {new Date(feedback.created_at).toLocaleDateString('en-IN')}
                              </p>
                            </td>
                            <td className="p-3.5 text-xs">
                              <p className="font-medium capitalize">
                                {feedback.stage.replaceAll('_', ' ')}
                              </p>
                              <p className="text-stone-500 capitalize">
                                {feedback.category.replaceAll('_', ' ')}
                              </p>
                            </td>
                            <td className="p-3.5 text-sm text-[#a17d4d]">
                              {feedback.rating
                                ? `${'★'.repeat(feedback.rating)}${'☆'.repeat(5 - feedback.rating)}`
                                : '—'}
                            </td>
                            <td className="max-w-[300px] p-3.5 text-xs">
                              <p className="leading-relaxed text-stone-700">
                                {feedback.comment || 'No written review'}
                              </p>
                              {feedback.issue_reported && (
                                <div className="mt-2 rounded-lg border border-red-200 bg-red-50 p-2.5">
                                  <p className="text-[10px] font-semibold uppercase text-red-700">
                                    Complaint Reported
                                  </p>
                                  <p className="mt-0.5 text-xs text-red-600">
                                    {feedback.issue_details || feedback.comment || 'No details'}
                                  </p>
                                </div>
                              )}
                            </td>
                            <td className="p-3.5">
                              {canPublish ? (
                                <Status
                                  status={
                                    feedback.is_published
                                      ? 'confirmed'
                                      : rejected
                                      ? 'cancelled'
                                      : 'pending'
                                  }
                                />
                              ) : (
                                <Status
                                  status={
                                    feedback.issue_reported
                                      ? feedback.resolution_status
                                      : 'confirmed'
                                  }
                                />
                              )}
                            </td>
                            <td className="p-3.5 text-xs">
                              <div className="flex flex-col items-start gap-2">
                                {canPublish && !feedback.is_published && (
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => approveGuestReview(feedback)}
                                      className="rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      onClick={() => rejectGuestReview(feedback)}
                                      className="rounded border border-red-200 bg-red-50 px-2.5 py-1 text-red-600"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                )}
                                {canPublish && feedback.is_published && (
                                  <button
                                    onClick={() =>
                                      updateFeedback(feedback, { is_published: false })
                                    }
                                    className="text-amber-700 underline"
                                  >
                                    Unpublish
                                  </button>
                                )}
                                {feedback.issue_reported &&
                                  feedback.resolution_status !== 'resolved' && (
                                    <div className="flex gap-2">
                                      <button
                                        onClick={() =>
                                          updateComplaintStatus(feedback, 'in_progress')
                                        }
                                        className="rounded border border-blue-200 bg-blue-50 px-2 py-1 text-blue-700"
                                      >
                                        In Progress
                                      </button>
                                      <button
                                        onClick={() =>
                                          updateComplaintStatus(feedback, 'resolved')
                                        }
                                        className="rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-emerald-700"
                                      >
                                        Resolve
                                      </button>
                                    </div>
                                  )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {!feedbackPageData.items.length && (
                    <Empty message="No guest feedback found in this filter." />
                  )}
                </div>

                <Pagination
                  currentPage={feedbackPageData.currentPage}
                  totalPages={feedbackPageData.totalPages}
                  onPageChange={setPage}
                />
              </Section>
            )}

            {/* OFFERS */}
            {activeTab === 'offers' && (
              <Section title="Special Offers" subtitle="Create and manage promotional discounts.">
                <form
                  onSubmit={addOffer}
                  className="mb-8 grid gap-4 rounded-xl border border-stone-300 bg-[#f8f6f0] p-5 md:grid-cols-2"
                >
                  <Field label="Offer title *">
                    <input
                      required
                      className={inputClass}
                      value={offerTitle}
                      onChange={e => setOfferTitle(e.target.value)}
                      placeholder="Weekend Heritage Escape"
                    />
                  </Field>
                  <Field label="Discount percentage (1–90%) *">
                    <input
                      required
                      type="number"
                      min="1"
                      max="90"
                      className={inputClass}
                      value={offerDiscount}
                      onChange={e => setOfferDiscount(e.target.value)}
                      placeholder="15"
                    />
                  </Field>
                  <Field label="Description">
                    <textarea
                      className={inputClass}
                      rows="2"
                      value={offerDescription}
                      onChange={e => setOfferDescription(e.target.value)}
                    />
                  </Field>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Start date">
                      <input
                        type="date"
                        className={inputClass}
                        value={offerStart}
                        onChange={e => setOfferStart(e.target.value)}
                      />
                    </Field>
                    <Field label="End date">
                      <input
                        type="date"
                        className={inputClass}
                        value={offerEnd}
                        onChange={e => setOfferEnd(e.target.value)}
                      />
                    </Field>
                  </div>
                  <button className="flex items-center gap-2 rounded-lg bg-[#20352b] px-5 py-2.5 text-xs font-semibold text-white sm:w-fit">
                    <Plus size={15} /> Create Offer
                  </button>
                </form>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {offers.map(offer => (
                    <article
                      key={offer.id}
                      className="rounded-xl border border-stone-300 bg-white p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-lg">{offer.title}</h3>
                        <Status status={offer.is_active ? 'confirmed' : 'cancelled'} />
                      </div>
                      <p className="mt-2 text-lg font-semibold text-[#a17d4d]">
                        {offer.discount_percent}% OFF
                      </p>
                      <p className="mt-1.5 text-xs text-stone-500">{offer.description}</p>
                      <p className="mt-2 text-[11px] text-stone-400">
                        {offer.starts_on || 'Anytime'} → {offer.ends_on || 'No expiry'}
                      </p>
                      <div className="mt-4 flex gap-4 border-t border-stone-100 pt-3 text-xs font-medium">
                        <button
                          onClick={() => toggleOffer(offer)}
                          className="text-stone-700 hover:underline"
                        >
                          {offer.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => deleteOffer(offer)}
                          className="text-red-500 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
                {!offers.length && <Empty message="No offers created yet." />}
              </Section>
            )}

            {/* WEBSITE CONTENT */}
            {activeTab === 'website-content' && (
              <Section
                title="Website Content"
                subtitle="Select a section below and edit its text content in JSON format."
              >
                <div className="mb-5 flex flex-wrap gap-2">
                  {[
                    { id: 'home', label: 'Homepage' },
                    { id: 'about', label: 'About Us' },
                    { id: 'dining', label: 'Dining' },
                    { id: 'facilities', label: 'Facilities' },
                    { id: 'contact', label: 'Contact' },
                    { id: 'footer', label: 'Footer' },
                    { id: 'global', label: 'Global Settings' }
                  ].map(sec => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setContentKey(sec.id)}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                        contentKey === sec.id
                          ? 'border-[#20352b] bg-[#20352b] text-white'
                          : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      {sec.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={saveWebsiteContent} className="space-y-4">
                  <Field label={`Editing Section: ${contentKey.toUpperCase()}`}>
                    <textarea
                      rows={16}
                      className={`${inputClass} font-mono text-xs leading-relaxed`}
                      value={contentJson}
                      onChange={e => setContentJson(e.target.value)}
                    />
                  </Field>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-stone-500">
                      Make sure double quotes and commas are valid before saving.
                    </p>
                    <button
                      disabled={busy}
                      className="rounded-lg bg-[#20352b] px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
                    >
                      Save Content
                    </button>
                  </div>
                </form>
              </Section>
            )}

            {/* WEBSITE IMAGES */}
            {activeTab === 'website-images' && (
              <Section
                title="Website Images"
                subtitle="Upload banners and section images used across website pages."
              >
                <form
                  onSubmit={saveWebsiteImage}
                  className="grid gap-4 rounded-xl border border-stone-300 bg-[#f8f6f0] p-5 md:grid-cols-2"
                >
                  <Field label="Target page *">
                    <select
                      className={inputClass}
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

                  <Field label="Unique image key *">
                    <input
                      required
                      className={inputClass}
                      value={imageKey}
                      onChange={e => setImageKey(e.target.value)}
                      placeholder="hero-banner"
                    />
                  </Field>

                  <Field label="Alt text / description">
                    <input
                      className={inputClass}
                      value={imageAlt}
                      onChange={e => setImageAlt(e.target.value)}
                      placeholder="Front view of The Rajbari"
                    />
                  </Field>

                  <Field label="Choose image (JPG, PNG, WebP · Max 5MB) *">
                    <input
                      ref={siteImageFileRef}
                      required
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="block w-full text-xs text-stone-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#20352b] file:px-3 file:py-2 file:text-xs file:text-white"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        setSiteImageFile(file || null);
                        setSiteImagePreview(file ? URL.createObjectURL(file) : '');
                      }}
                    />
                  </Field>

                  {siteImagePreview && (
                    <img
                      src={siteImagePreview}
                      alt="Selected preview"
                      className="h-44 w-full rounded-lg border border-stone-300 object-cover md:col-span-2"
                    />
                  )}

                  <button
                    disabled={busy}
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#20352b] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50 md:w-fit"
                  >
                    <Upload size={15} /> Upload Image
                  </button>
                </form>

                <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {siteImages.map(image => (
                    <article
                      key={image.id}
                      className="overflow-hidden rounded-xl border border-stone-300 bg-white"
                    >
                      <img
                        src={image.image_url}
                        alt={image.alt_text || image.image_key}
                        className="h-44 w-full object-cover"
                      />
                      <div className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold">{image.image_key}</p>
                          <span className="rounded border border-stone-200 bg-stone-50 px-2 py-0.5 text-[10px] uppercase text-stone-500">
                            {image.page}
                          </span>
                        </div>
                        <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs">
                          <button
                            onClick={() => copyUrl(image.id, image.image_url)}
                            className="flex items-center gap-1.5 text-stone-600 hover:text-[#20352b]"
                          >
                            {copiedId === image.id ? (
                              <>
                                <Check size={14} className="text-emerald-600" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy size={14} /> Copy URL
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => removeWebsiteImage(image)}
                            className="flex items-center gap-1 text-red-500 hover:underline"
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                {!siteImages.length && <Empty message="No website images uploaded yet." />}
              </Section>
            )}

            <footer className="mt-12 border-t border-stone-200 pt-5 text-center text-xs text-stone-400">
              © {new Date().getFullYear()} The Rajbari Kolkata · Administration
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

/* Reusable UI Components */

function Field({ label, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-stone-700">{label}</span>
      {children}
    </label>
  );
}

function Stat({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-stone-300 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-stone-500">{label}</p>
        <Icon size={18} className="text-[#a17d4d]" />
      </div>
      <p className="mt-4 font-display text-2xl sm:text-3xl">{value}</p>
    </div>
  );
}

function Section({ title, subtitle, action, children }) {
  return (
    <section>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl">{title}</h2>
          <p className="mt-1 text-sm text-stone-500">{subtitle}</p>
        </div>
        {action}
      </div>
      <div className="rounded-xl border border-stone-300 bg-white p-4 sm:p-6">{children}</div>
    </section>
  );
}

function Summary({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-white/10 pb-3">
      <span className="text-xs text-white/75">{label}</span>
      <span className="font-display text-xl text-[#d6bd92]">{value}</span>
    </div>
  );
}

function Status({ status }) {
  const styles = {
    confirmed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    resolved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    cancelled: 'border-red-200 bg-red-50 text-red-600',
    pending: 'border-amber-200 bg-amber-50 text-amber-700',
    in_progress: 'border-blue-200 bg-blue-50 text-blue-700'
  };
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
        styles[status] || 'border-stone-200 bg-stone-100 text-stone-600'
      }`}
    >
      {(status || 'Pending').replaceAll('_', ' ')}
    </span>
  );
}

function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="flex w-full max-w-sm items-center gap-2.5 rounded-lg border border-stone-300 bg-white px-3.5 focus-within:border-[#20352b]">
      <Search size={16} className="text-stone-400" />
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder || 'Search...'}
        className="w-full py-2 text-sm outline-none"
      />
    </div>
  );
}

function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between text-xs text-stone-600">
      <span>
        Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
      </span>
      <div className="flex gap-2">
        <button
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 disabled:opacity-40"
        >
          <ChevronLeft size={14} /> Prev
        </button>
        <button
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 disabled:opacity-40"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

function Empty({ message }) {
  return <div className="py-10 text-center text-sm text-stone-400">{message}</div>;
}