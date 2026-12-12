import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Calendar,
  Users,
  BedDouble,
  CheckCircle2,
  AlertCircle,
  Minus,
  Plus,
  Info,
  ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';

import PageHero from '../components/common/PageHero';
import { formatINR } from '../data/rooms';
import { getRoomList } from '../services/roomService';

import {
  createBooking,
  nightsBetween,
  getLiveRoomAvailability
} from '../services/bookingService';

import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabase';

export default function Booking() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const rooms = getRoomList();
  const { user } = useAuth();

  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);

  // Step 2: Updated availability states
  const [availabilityList, setAvailabilityList] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState('');

  // Local date helper
  const getLocalDate = (offsetDays = 0) => {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );
    return localDate.toISOString().slice(0, 10);
  };

  const today = getLocalDate(0);
  const tomorrow = getLocalDate(1);

  const addDays = (dateString, days) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() + days);
    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );
    return localDate.toISOString().slice(0, 10);
  };

  // Booking state
  const [roomId, setRoomId] = useState(
    params.get('room') || rooms[0]?.id || ''
  );

  const [checkIn, setCheckIn] = useState(
    params.get('checkIn') || today
  );

  const [checkOut, setCheckOut] = useState(
    params.get('checkOut') || tomorrow
  );

  const [guests, setGuests] = useState(
    Math.max(1, Number(params.get('guests')) || 2)
  );

  const [roomCount, setRoomCount] = useState(
    Math.max(1, Number(params.get('roomCount')) || 1)
  );

  // Selected room
  const room =
    rooms.find((item) => item.id === roomId) ||
    rooms[0] ||
    null;

  const activeRoomId = room?.id || '';

  const selectedAvailability =
    availabilityList.find((item) => item.slug === activeRoomId) || null;

  // Calculate nights
  const nights = useMemo(() => {
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      return 0;
    }
    return nightsBetween(checkIn, checkOut);
  }, [checkIn, checkOut]);

  // Step 3: Inventory calculation
  const roomInventory = Number(
    selectedAvailability?.available_rooms ?? 0
  );

  const roomCapacity = Math.max(
    1,
    Number(selectedAvailability?.max_guests ?? room?.guests) || 1
  );

  const effectiveRoomCount = Math.min(
    roomCount,
    Math.max(roomInventory, 1)
  );

  const maxGuests = roomCapacity * effectiveRoomCount;

  const selectedGuests = Math.min(guests, maxGuests);

  const roomPrice =
    Number(selectedAvailability?.price_per_night ?? room?.price) || 0;

  const totalAmount = roomPrice * nights * effectiveRoomCount;

  // Step 4: Fetch availability from Supabase (works for logged-out users too)
  useEffect(() => {
    let active = true;

    async function loadAvailability() {
      setAvailabilityList([]);
      setAvailabilityError('');

      if (!activeRoomId || !checkIn || !checkOut || checkOut <= checkIn) {
        return;
      }

      setAvailabilityLoading(true);

      try {
        const result = await getLiveRoomAvailability(checkIn, checkOut);

        if (!active) return;

        setAvailabilityList(result || []);

        const selected = (result || []).find(
          (item) => item.slug === activeRoomId
        );

        if (selected) {
          const available = Number(selected.available_rooms) || 0;

          setRoomCount((current) =>
            available > 0 ? Math.min(current, available) : 1
          );
        }
      } catch (error) {
        if (active) {
          setAvailabilityError(error.message || 'Availability check failed.');
        }
      } finally {
        if (active) setAvailabilityLoading(false);
      }
    }

    loadAvailability();

    return () => {
      active = false;
    };
  }, [activeRoomId, checkIn, checkOut]);

  // Form
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: ''
    }
  });

  // Load guest profile
  useEffect(() => {
    if (!user) {
      reset({ name: '', email: '', phone: '' });
      return;
    }

    let active = true;
    const metadata = user.user_metadata || {};

    reset({
      name: metadata.full_name || metadata.name || '',
      email: user.email || '',
      phone: user.phone || metadata.phone || ''
    });

    const loadGuestProfile = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, phone')
        .eq('id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Guest profile loading failed:', error);
        return;
      }

      if (!active || !data) return;

      reset({
        name: data.full_name || metadata.full_name || metadata.name || '',
        email: user.email || '',
        phone: data.phone || user.phone || metadata.phone || ''
      });
    };

    loadGuestProfile();

    return () => {
      active = false;
    };
  }, [user, reset]);

  // Change room
  const handleRoomChange = (value) => {
    setRoomId(value);
    setGuests(1);
    setRoomCount(1);
  };

  // Change check-in
  const handleCheckInChange = (value) => {
    setCheckIn(value);
    if (!checkOut || checkOut <= value) {
      setCheckOut(addDays(value, 1));
    }
  };

  // Submit booking
  const submit = async (data) => {
    if (!user) {
      const returnTo =
        `/booking?room=${encodeURIComponent(activeRoomId)}` +
        `&checkIn=${encodeURIComponent(checkIn)}` +
        `&checkOut=${encodeURIComponent(checkOut)}` +
        `&guests=${encodeURIComponent(selectedGuests)}` +
        `&roomCount=${encodeURIComponent(effectiveRoomCount)}`;

      toast.error('Please sign in to continue.');
      navigate(`/login?redirect=${encodeURIComponent(returnTo)}`);
      return;
    }

    if (!room) {
      toast.error('Please select a room.');
      return;
    }

    if (!nights) {
      toast.error('Please select valid check-in and check-out dates.');
      return;
    }

    if (availabilityLoading) {
      toast.error('Please wait while we check availability.');
      return;
    }

    if (availabilityError) {
      toast.error('Room availability could not be checked.');
      return;
    }

    if (!selectedAvailability || roomInventory <= 0) {
      toast.error('No rooms are available for these dates.');
      return;
    }

    if (roomCount > roomInventory) {
      toast.error('Please select an available number of rooms.');
      return;
    }

    setBusy(true);

    try {
      const result = await createBooking({
        roomId: activeRoomId,
        roomName: room.name,
        checkIn,
        checkOut,
        guests: Number(selectedGuests),
        roomCount: Number(effectiveRoomCount),
        roomInventory,
        name: data.name,
        email: data.email,
        phone: data.phone,
        total: totalAmount
      });

      setDone({
        ...result,
        name: data.name
      });

      toast.success('Reservation request received');
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error.message || 'Could not complete booking.');
    } finally {
      setBusy(false);
    }
  };

  // No room found
  if (!room) {
    return (
      <section className="section-wrap bg-cream py-16">
        <div className="mx-auto max-w-3xl px-5">
          <div className="rounded-xl border border-[#e5dccb] bg-white px-6 py-14 text-center">
            <h2 className="font-display text-3xl text-[#292820]">
              No Rooms Available
            </h2>
            <p className="mt-3 text-sm text-stone-500">
              Please contact our team for assistance.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const canSubmit =
    !busy &&
    nights > 0 &&
    !availabilityLoading &&
    !availabilityError &&
    Boolean(selectedAvailability) &&
    roomInventory > 0;

  return (
    <>
      <PageHero
        title="Book your stay"
        subtitle="Select your dates, choose your room, and complete your reservation in under a minute."
        image={room.image}
      />

      <section className="section-wrap bg-cream pb-24 pt-10 md:py-14">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[1.45fr_.85fr]">
          {/* BOOKING FORM CARD */}
          <div className="h-fit rounded-xl border border-[#e5dccb] bg-white p-5 sm:p-8 md:p-10">
            {done ? (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#e2c49b] bg-[#f6f1e9] text-[#a17b4f]">
                  <CheckCircle2 size={32} />
                </div>

                <p className="eyebrow mt-6 text-gold">
                  RESERVATION REQUEST RECEIVED
                </p>

                <h2 className="mt-2 font-display text-3xl text-[#292820]">
                  Thank you, {done.name}!
                </h2>

                <div className="mx-auto mt-6 max-w-md rounded-xl border border-[#e8dfd2] bg-[#faf8f4] p-5 text-left text-sm text-stone-600">
                  <div className="flex justify-between py-1.5">
                    <span className="text-stone-400">Booking ID</span>
                    <strong className="font-mono text-[#292820]">{done.id}</strong>
                  </div>
                  <div className="flex justify-between border-t border-[#eee7dc] py-1.5">
                    <span className="text-stone-400">Status</span>
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium capitalize text-amber-800">
                      {done.status || 'pending'}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#eee7dc] py-1.5">
                    <span className="text-stone-400">Stay</span>
                    <span className="font-medium text-[#292820]">
                      {checkIn} → {checkOut} ({nights} {nights === 1 ? 'night' : 'nights'})
                    </span>
                  </div>
                </div>

                <p className="mx-auto mt-5 max-w-md text-xs leading-6 text-stone-500">
                  You can track live confirmation updates anytime in your account dashboard.
                </p>

                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="mt-7 inline-flex items-center gap-2 rounded-lg bg-ink px-7 py-3.5 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-[#a17b4f]"
                >
                  View my bookings <ArrowRight size={15} />
                </button>
              </div>
            ) : (
              <>
                <div className="border-b border-[#eee7dc] pb-5">
                  <p className="eyebrow text-gold">QUICK RESERVATION</p>
                  <h2 className="mt-2 font-display text-2xl text-[#292820] sm:text-3xl">
                    Plan your <em>Kolkata visit.</em>
                  </h2>
                </div>

                {/* Sign-in helper notice */}
                {!user && (
                  <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#e2c49b] bg-[#faf6ef] p-4 text-xs leading-5 text-stone-700">
                    <Info size={17} className="mt-0.5 shrink-0 text-[#a17b4f]" />
                    <p>
                      You can check live availability and select your room first. When you click{' '}
                      <strong>Sign in & Continue Reservation</strong>, your selections will be saved.
                    </p>
                  </div>
                )}

                <form
                  id="booking-form"
                  onSubmit={handleSubmit(submit)}
                  className="mt-7 space-y-8"
                >
                  {/* STEP 1: DATES & ROOM */}
                  <div>
                    <div className="mb-4 flex items-center gap-2.5">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-[#292820] text-xs font-bold text-[#e2c49b]">
                        1
                      </span>
                      <h3 className="font-display text-xl text-[#292820]">
                        Select Dates & Room
                      </h3>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="field-label">
                        <span className="flex items-center gap-1.5">
                          <Calendar size={14} className="text-[#a17b4f]" />
                          Check-in Date
                        </span>
                        <input
                          className="field-input mt-1.5 w-full rounded-lg border border-[#dfd4c0] bg-white px-3.5 py-3 text-sm focus:border-[#a17b4f] focus:outline-none"
                          type="date"
                          min={today}
                          value={checkIn}
                          onChange={(event) => handleCheckInChange(event.target.value)}
                          required
                        />
                      </label>

                      <label className="field-label">
                        <span className="flex items-center gap-1.5">
                          <Calendar size={14} className="text-[#a17b4f]" />
                          Check-out Date
                        </span>
                        <input
                          className="field-input mt-1.5 w-full rounded-lg border border-[#dfd4c0] bg-white px-3.5 py-3 text-sm focus:border-[#a17b4f] focus:outline-none"
                          type="date"
                          min={addDays(checkIn, 1) || today}
                          value={checkOut}
                          onChange={(event) => setCheckOut(event.target.value)}
                          required
                        />
                      </label>

                      {/* Step 5: Updated Room Category Dropdown */}
                      <label className="field-label sm:col-span-2">
                        <span className="flex items-center gap-1.5">
                          <BedDouble size={14} className="text-[#a17b4f]" />
                          Room Category
                        </span>
                        <select
                          className="field-input mt-1.5 w-full rounded-lg border border-[#dfd4c0] bg-white px-3.5 py-3 text-sm font-medium text-[#292820] focus:border-[#a17b4f] focus:outline-none"
                          value={activeRoomId}
                          onChange={(event) => handleRoomChange(event.target.value)}
                        >
                          {rooms.map((item) => {
                            const availability = availabilityList.find(
                              (roomItem) => roomItem.slug === item.id
                            );

                            const count = Number(availability?.available_rooms || 0);

                            return (
                              <option key={item.id} value={item.id}>
                                {item.name}
                                {checkOut && checkOut > checkIn
                                  ? ` — ${availabilityLoading ? 'Checking...' : `${count} available`}`
                                  : ''}
                              </option>
                            );
                          })}
                        </select>
                      </label>
                    </div>

                    {/* LIVE AVAILABILITY STATUS BAR */}
                    <div className="mt-4 rounded-xl border border-[#e5dccb] bg-[#faf8f4] p-4">
                      {!checkOut || checkOut <= checkIn ? (
                        <p className="text-xs text-stone-600">
                          Please choose a valid check-out date to check availability.
                        </p>
                      ) : availabilityLoading ? (
                        <div className="flex items-center gap-2.5 text-xs text-stone-600">
                          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#a17b4f] border-t-transparent" />
                          Checking live room availability...
                        </div>
                      ) : availabilityError ? (
                        <div className="flex items-center gap-2 text-xs text-red-600">
                          <AlertCircle size={15} />
                          <span>{availabilityError}</span>
                        </div>
                      ) : roomInventory > 0 ? (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-medium text-emerald-800">
                            <CheckCircle2 size={16} className="text-emerald-600" />
                            <span>
                              <strong>{roomInventory}</strong>{' '}
                              {roomInventory === 1 ? 'room' : 'rooms'} available for{' '}
                              <strong>{nights}</strong> {nights === 1 ? 'night' : 'nights'}
                            </span>
                          </div>
                          <span className="text-[11px] text-stone-500">
                            Max {roomCapacity} {roomCapacity === 1 ? 'guest' : 'guests'} / room
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-xs font-medium text-red-600">
                          <AlertCircle size={16} />
                          <span>
                            Sold out for these dates. Try different dates or another room category.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* STEP 2: ROOMS & GUESTS STEPPER */}
                  <div className="border-t border-[#eee7dc] pt-7">
                    <div className="mb-4 flex items-center gap-2.5">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-[#292820] text-xs font-bold text-[#e2c49b]">
                        2
                      </span>
                      <h3 className="font-display text-xl text-[#292820]">
                        Rooms & Guests
                      </h3>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {/* Number of Rooms Stepper */}
                      <div className="flex items-center justify-between rounded-xl border border-[#dfd4c0] bg-[#faf8f4] p-3.5">
                        <div>
                          <p className="text-xs font-semibold text-[#292820]">Rooms</p>
                          <p className="text-[11px] text-stone-500">
                            {roomInventory > 0 ? `Up to ${roomInventory} available` : 'Unavailable'}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            disabled={availabilityLoading || roomInventory <= 0 || effectiveRoomCount <= 1}
                            onClick={() => {
                              const next = Math.max(1, effectiveRoomCount - 1);
                              setRoomCount(next);
                              setGuests((current) => Math.min(current, roomCapacity * next));
                            }}
                            aria-label="Decrease rooms"
                            className="grid h-8 w-8 place-items-center rounded-lg border border-stone-300 bg-white text-stone-700 transition hover:bg-stone-100 disabled:opacity-40"
                          >
                            <Minus size={14} />
                          </button>

                          <span className="w-5 text-center text-sm font-bold text-[#292820]">
                            {roomInventory > 0 ? effectiveRoomCount : 0}
                          </span>

                          <button
                            type="button"
                            disabled={
                              availabilityLoading ||
                              roomInventory <= 0 ||
                              effectiveRoomCount >= roomInventory
                            }
                            onClick={() => {
                              const next = Math.min(roomInventory, effectiveRoomCount + 1);
                              setRoomCount(next);
                            }}
                            aria-label="Increase rooms"
                            className="grid h-8 w-8 place-items-center rounded-lg border border-stone-300 bg-white text-stone-700 transition hover:bg-stone-100 disabled:opacity-40"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Guests Stepper */}
                      <div className="flex items-center justify-between rounded-xl border border-[#dfd4c0] bg-[#faf8f4] p-3.5">
                        <div>
                          <p className="flex items-center gap-1 text-xs font-semibold text-[#292820]">
                            <Users size={13} className="text-[#a17b4f]" /> Guests
                          </p>
                          <p className="text-[11px] text-stone-500">
                            Max {maxGuests} {maxGuests === 1 ? 'guest' : 'guests'} total
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            disabled={selectedGuests <= 1}
                            onClick={() => setGuests(Math.max(1, selectedGuests - 1))}
                            aria-label="Decrease guests"
                            className="grid h-8 w-8 place-items-center rounded-lg border border-stone-300 bg-white text-stone-700 transition hover:bg-stone-100 disabled:opacity-40"
                          >
                            <Minus size={14} />
                          </button>

                          <span className="w-5 text-center text-sm font-bold text-[#292820]">
                            {selectedGuests}
                          </span>

                          <button
                            type="button"
                            disabled={selectedGuests >= maxGuests}
                            onClick={() => setGuests(Math.min(maxGuests, selectedGuests + 1))}
                            aria-label="Increase guests"
                            className="grid h-8 w-8 place-items-center rounded-lg border border-stone-300 bg-white text-stone-700 transition hover:bg-stone-100 disabled:opacity-40"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* STEP 3: GUEST INFORMATION */}
                  <div className="border-t border-[#eee7dc] pt-7">
                    <div className="mb-4 flex items-center gap-2.5">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-[#292820] text-xs font-bold text-[#e2c49b]">
                        3
                      </span>
                      <h3 className="font-display text-xl text-[#292820]">
                        Guest Details
                      </h3>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="field-label">
                        Full name *
                        <input
                          className="field-input mt-1.5 w-full rounded-lg border border-[#dfd4c0] bg-white px-3.5 py-3 text-sm focus:border-[#a17b4f] focus:outline-none"
                          placeholder="As on your government ID"
                          {...register('name', {
                            required: 'Name is required',
                            minLength: {
                              value: 2,
                              message: 'Please enter your full name'
                            }
                          })}
                        />
                        {errors.name && (
                          <span className="mt-1 block text-xs text-red-600">
                            {errors.name.message}
                          </span>
                        )}
                      </label>

                      <label className="field-label">
                        Email address *
                        <input
                          type="email"
                          className="field-input mt-1.5 w-full rounded-lg border border-[#dfd4c0] bg-white px-3.5 py-3 text-sm focus:border-[#a17b4f] focus:outline-none"
                          placeholder="you@example.com"
                          {...register('email', {
                            required: 'Email is required',
                            pattern: {
                              value: /^\S+@\S+\.\S+$/,
                              message: 'Enter a valid email'
                            }
                          })}
                        />
                        {errors.email && (
                          <span className="mt-1 block text-xs text-red-600">
                            {errors.email.message}
                          </span>
                        )}
                      </label>

                      <label className="field-label sm:col-span-2">
                        Indian mobile number *
                        <input
                          className="field-input mt-1.5 w-full rounded-lg border border-[#dfd4c0] bg-white px-3.5 py-3 text-sm focus:border-[#a17b4f] focus:outline-none"
                          type="tel"
                          placeholder="+91 98765 43210"
                          {...register('phone', {
                            required: 'Phone number is required',
                            pattern: {
                              value: /^(?:\+91[- ]?)?[6-9]\d{9}$/,
                              message: 'Enter a valid 10-digit Indian mobile number'
                            }
                          })}
                        />
                        {errors.phone && (
                          <span className="mt-1 block text-xs text-red-600">
                            {errors.phone.message}
                          </span>
                        )}
                      </label>
                    </div>
                  </div>

                  {/* SUBMIT BUTTON */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={!canSubmit}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-gold px-6 py-4 text-xs font-bold uppercase tracking-widest text-ink transition duration-200 hover:bg-[#c5a16f] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {busy
                        ? 'Processing reservation...'
                        : availabilityLoading
                          ? 'Checking availability...'
                          : !user
                            ? 'Sign in & Continue Reservation'
                            : 'Continue with reservation'}
                      {!busy && !availabilityLoading && <ArrowRight size={15} />}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>

          {/* STICKY BOOKING SUMMARY */}
          <aside className="h-fit rounded-xl border border-[#3a382e] bg-ink p-6 text-white sm:p-8 lg:sticky lg:top-24">
            <div className="relative overflow-hidden rounded-lg">
              <img
                src={room.image}
                alt={room.name}
                className="h-44 w-full object-cover"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-md bg-black/70 px-2.5 py-1 text-[11px] font-medium text-[#e2c49b]">
                {formatINR(roomPrice)} / night
              </span>
            </div>

            <h3 className="mt-5 font-display text-2xl">{room.name}</h3>

            <p className="mt-1.5 text-xs text-white/60">
              {room.size ? `${room.size} · ` : ''}Up to {roomCapacity * effectiveRoomCount} guests
            </p>

            <div className="mt-6 space-y-3.5 border-t border-white/15 pt-5 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-white/60">Check-in</span>
                <span className="font-medium">{checkIn || '—'}</span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-white/60">Check-out</span>
                <span className="font-medium">{checkOut || '—'}</span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-white/60">Duration</span>
                <span>
                  {nights ? `${nights} ${nights === 1 ? 'Night' : 'Nights'}` : '—'}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-white/60">Rooms & Guests</span>
                <span>
                  {effectiveRoomCount} {effectiveRoomCount === 1 ? 'Room' : 'Rooms'},{' '}
                  {selectedGuests} {selectedGuests === 1 ? 'Guest' : 'Guests'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-white/15 pt-4">
                <div>
                  <span className="block text-sm font-medium">Total Amount</span>
                  <span className="text-[10px] text-white/45">
                    {nights
                      ? `${formatINR(roomPrice)} × ${nights}n × ${effectiveRoomCount}r`
                      : 'Select dates'}
                  </span>
                </div>

                <strong className="font-display text-2xl text-[#e2c49b]">
                  {nights ? formatINR(totalAmount) : '—'}
                </strong>
              </div>
            </div>

            <p className="mt-5 rounded-lg border border-white/10 bg-white/5 p-3 text-[11px] leading-5 text-white/60">
              Applicable GST and additional charges, if any, will be shown before final confirmation.
            </p>
          </aside>
        </div>
      </section>

      {/* MOBILE STICKY BOTTOM PRICE BAR */}
      {!done && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-[#e5dccb] bg-white px-4 py-3 shadow-lg lg:hidden">
          <div>
            <p className="text-[11px] text-stone-500">
              {nights ? `${nights} ${nights === 1 ? 'night' : 'nights'} · ${effectiveRoomCount} room` : 'Select dates'}
            </p>
            <p className="font-display text-xl font-semibold text-[#292820]">
              {nights ? formatINR(totalAmount) : '—'}
            </p>
          </div>

          <button
            type="submit"
            form="booking-form"
            disabled={!canSubmit}
            className="rounded-lg bg-gold px-5 py-3 text-xs font-bold uppercase tracking-wider text-ink disabled:opacity-40"
          >
            {busy ? 'Please wait...' : 'Book Now'}
          </button>
        </div>
      )}
    </>
  );
}