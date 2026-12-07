
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

import PageHero from '../components/common/PageHero';
import { formatINR } from '../data/rooms';
import { getRoomList } from '../services/roomService';
import {
  createBooking,
  nightsBetween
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

  // Local date instead of UTC date
  const getLocalDate = () => {
    const date = new Date();
    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 10);
  };

  const today = getLocalDate();

  // Booking state
  const [roomId, setRoomId] = useState(
    params.get('room') || rooms[0]?.id || ''
  );

  const [checkIn, setCheckIn] = useState(
    params.get('checkIn') || today
  );

  const [checkOut, setCheckOut] = useState(
    params.get('checkOut') || ''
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

  // Room capacity and inventory
  const roomCapacity = Math.max(
    1,
    Number(room?.guests) || 1
  );

  const roomInventory = Math.max(
    0,
    Number(room?.inventory ?? room?.inventory_count ?? 1) || 0
  );

  const effectiveRoomCount = Math.min(
    roomCount,
    Math.max(roomInventory, 1)
  );

  const maxGuests = roomCapacity * effectiveRoomCount;

  const selectedGuests = Math.min(
    guests,
    maxGuests
  );

  const roomPrice = Number(room?.price) || 0;

  // Calculate nights
  const nights = useMemo(() => {
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      return 0;
    }

    return nightsBetween(checkIn, checkOut);
  }, [checkIn, checkOut]);

  const totalAmount =
    roomPrice * nights * effectiveRoomCount;

  // Form validation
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

  useEffect(() => {
    if (!user) {
      reset({
        name: '',
        email: '',
        phone: ''
      });
      return;
    }

    let active = true;

    // Fill available details immediately from Supabase Auth
    const metadata = user.user_metadata || {};

    reset({
      name:
        metadata.full_name ||
        metadata.name ||
        '',

      email: user.email || '',

      phone:
        user.phone ||
        metadata.phone ||
        ''
    });

    // Fetch saved guest information from profiles table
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
        name:
          data.full_name ||
          metadata.full_name ||
          metadata.name ||
          '',

        email: user.email || '',

        phone:
          data.phone ||
          user.phone ||
          metadata.phone ||
          ''
      });
    };

    loadGuestProfile();

    return () => {
      active = false;
    };
  }, [user, reset]);

  // Change selected room
  const handleRoomChange = (value) => {
    setRoomId(value);
    setGuests(1);
    setRoomCount(1);
  };

  // Change check-in date
  const handleCheckInChange = (value) => {
    setCheckIn(value);

    // Reset checkout if it is not after check-in
    if (checkOut && checkOut <= value) {
      setCheckOut('');
    }
  };

  // Booking submission
  const submit = async (data) => {
    // Login required for every live reservation
    if (!user) {
      const returnTo =
        `/booking?room=${encodeURIComponent(activeRoomId)}` +
        `&checkIn=${encodeURIComponent(checkIn)}` +
        `&checkOut=${encodeURIComponent(checkOut)}` +
        `&guests=${encodeURIComponent(selectedGuests)}` +
        `&roomCount=${encodeURIComponent(effectiveRoomCount)}`;

      toast.error('Please sign in to continue.');

      navigate(
        `/login?redirect=${encodeURIComponent(returnTo)}`
      );
      return;
    }

    // Keep your existing booking code below this point.

    if (!room) {
      toast.error('Please select a room.');
      return;
    }

    if (roomInventory <= 0) {
      toast.error('This room is currently unavailable.');
      return;
    }

    if (!nights) {
      toast.error('Please select a valid check-out date.');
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
      toast.error(
        error.message || 'Could not complete booking'
      );
    } finally {
      setBusy(false);
    }
  };

  // No rooms found
  if (!room) {
    return (
      <section className="section-wrap bg-cream">
        <div className="mx-auto max-w-3xl px-6">
          <div className="
            rounded-lg border border-[#e8dfd2]
            bg-white px-6 py-14 text-center
          ">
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

  return (
    <>
      <PageHero
        title="Book your stay"
        subtitle="Share a few details and let us take care of the rest."
        image={room.image}
      />

      <section className="section-wrap bg-cream">
        <div className="
          mx-auto grid max-w-6xl gap-8
          px-6 lg:grid-cols-[1.4fr_.8fr]
        ">

          {/* BOOKING FORM */}
          <div className="
            h-fit rounded-lg border border-[#eee7dc]
            bg-white p-7 shadow-[0_3px_15px_rgba(46,36,23,0.03)]
            md:p-10
          ">

            {done ? (

              /* BOOKING SUCCESS */
              <div className="py-10 text-center">

                <div className="
                  mx-auto flex h-14 w-14
                  items-center justify-center
                  rounded-full bg-[#f4efe5]
                  text-[#a17b4f]
                ">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </div>

                <p className="eyebrow mt-6 text-gold">
                  RESERVATION REQUEST RECEIVED
                </p>

                <p className="mt-4 text-sm leading-7 text-stone-600">
                  Your reference is <strong>{done.id}</strong>.
                  Your current booking status is{' '}
                  <strong>{done.status || 'pending'}</strong>.
                  You can check the latest update in My Account.
                </p>

                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="
                    mt-8 rounded-[5px]
                    bg-ink px-7 py-3
                    text-xs uppercase tracking-widest
                    text-white transition
                    hover:bg-[#a17b4f]
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#b18a5a]
                  "
                >
                  View my bookings
                </button>

              </div>

            ) : (

              <>
                <p className="eyebrow text-gold">
                  YOUR STAY DETAILS
                </p>

                <h2 className="mt-3 font-display text-3xl text-[#292820]">
                  Plan your <em>Kolkata visit.</em>
                </h2>

                {roomInventory <= 0 && (
                  <div className="
                    mt-6 rounded-md border border-[#ead7c5]
                    bg-[#fff8f0] px-4 py-3
                    text-sm text-[#92643d]
                  ">
                    This room is currently unavailable for booking.
                  </div>
                )}

                <form
                  onSubmit={handleSubmit(submit)}
                  className="mt-8 space-y-8"
                >

                  {/* STAY DETAILS */}
                  <div className="grid gap-5 sm:grid-cols-2">

                    <label className="field-label">
                      Room category

                      <select
                        className="field-input"
                        value={activeRoomId}
                        onChange={(event) =>
                          handleRoomChange(event.target.value)
                        }
                      >
                        {rooms.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="field-label">
                      Number of rooms

                      <select
                        className="field-input"
                        value={effectiveRoomCount}
                        onChange={(event) => {
                          const next = Number(event.target.value);

                          setRoomCount(next);
                          setGuests((current) =>
                            Math.min(current, roomCapacity * next)
                          );
                        }}
                      >
                        {Array.from(
                          { length: roomInventory },
                          (_, index) => (
                            <option
                              key={index + 1}
                              value={index + 1}
                            >
                              {index + 1}{' '}
                              {index === 0 ? 'Room' : 'Rooms'}
                            </option>
                          )
                        )}
                      </select>
                    </label>

                    <label className="field-label">
                      Guests

                      <select
                        className="field-input"
                        value={selectedGuests}
                        onChange={(event) =>
                          setGuests(Number(event.target.value))
                        }
                      >
                        {Array.from(
                          { length: maxGuests },
                          (_, index) => (
                            <option
                              key={index + 1}
                              value={index + 1}
                            >
                              {index + 1}{' '}
                              {index === 0 ? 'Guest' : 'Guests'}
                            </option>
                          )
                        )}
                      </select>
                    </label>

                    <label className="field-label">
                      Check-in

                      <input
                        className="field-input"
                        type="date"
                        min={today}
                        value={checkIn}
                        onChange={(event) =>
                          handleCheckInChange(event.target.value)
                        }
                        required
                      />
                    </label>

                    <label className="field-label">
                      Check-out

                      <input
                        className="field-input"
                        type="date"
                        min={checkIn || today}
                        value={checkOut}
                        onChange={(event) =>
                          setCheckOut(event.target.value)
                        }
                        required
                      />
                    </label>

                  </div>

                  {/* GUEST INFORMATION */}
                  <div className="border-t border-[#eee7dc] pt-7">

                    <h3 className="font-display text-2xl text-[#292820]">
                      Guest information
                    </h3>

                    <div className="mt-5 grid gap-5 sm:grid-cols-2">

                      <label className="field-label">
                        Full name

                        <input
                          className="field-input"
                          placeholder="As on your ID proof"
                          {...register('name', {
                            required: 'Name is required',
                            minLength: {
                              value: 2,
                              message: 'Please enter your full name'
                            }
                          })}
                        />

                        {errors.name && (
                          <span className="error-text">
                            {errors.name.message}
                          </span>
                        )}
                      </label>

                      <label className="field-label">
                        Email address

                        <input
                          type="email"
                          className="field-input"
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
                          <span className="error-text">
                            {errors.email.message}
                          </span>
                        )}
                      </label>

                      <label className="field-label sm:col-span-2">
                        Indian mobile number

                        <input
                          className="field-input"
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
                          <span className="error-text">
                            {errors.phone.message}
                          </span>
                        )}
                      </label>

                    </div>
                  </div>

                  {/* SUBMIT */}
                  <div>
                    <button
                      type="submit"
                      disabled={
                        busy ||
                        !nights ||
                        roomInventory <= 0
                      }
                      className="
                        w-full rounded-[5px]
                        bg-gold px-6 py-4
                        text-xs font-bold uppercase tracking-widest
                        text-ink transition duration-200
                        hover:bg-[#c5a16f]
                        disabled:cursor-not-allowed
                        disabled:opacity-40
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-[#b18a5a]
                      "
                    >
                      {busy
                        ? 'Processing…'
                        : 'Continue with reservation'}
                    </button>
                  </div>

                </form>
              </>
            )}
          </div>

          {/* BOOKING SUMMARY */}
          <aside className="
            h-fit rounded-lg bg-ink p-8
            text-white shadow-[0_5px_20px_rgba(30,28,22,0.08)]
          ">

            <img
              src={room.image}
              alt={room.name}
              className="
                h-44 w-full rounded-sm
                object-cover
              "
            />

            <h3 className="mt-6 font-display text-2xl">
              {room.name}
            </h3>

            <p className="mt-2 text-xs text-white/55">
              {room.size} · Up to {room.guests} guests
            </p>

            <div className="
              mt-7 space-y-4
              border-t border-white/15 pt-6
              text-sm
            ">

              <div className="flex justify-between gap-3">
                <span className="text-white/60">
                  Rate per night
                </span>
                <span>{formatINR(roomPrice)}</span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-white/60">
                  Nights
                </span>
                <span>{nights || '—'}</span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-white/60">
                  Guests
                </span>
                <span>{selectedGuests}</span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-white/60">
                  Rooms
                </span>
                <span>{effectiveRoomCount}</span>
              </div>

              <div className="
                flex items-center justify-between gap-3
                border-t border-white/15 pt-5
              ">
                <span className="text-base">
                  Total
                </span>

                <strong className="
                  font-display text-2xl
                  text-[#e2c49b]
                ">
                  {nights
                    ? formatINR(totalAmount)
                    : '—'}
                </strong>
              </div>

            </div>

            <p className="mt-5 text-[10px] leading-5 text-white/45">
              Applicable GST and additional charges, if any, will be shown before confirmation.
            </p>

          </aside>

        </div>
      </section>
    </>
  );
}
