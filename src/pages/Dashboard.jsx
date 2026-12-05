
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import PageHero from '../components/common/PageHero';
import {
  getBookings,
  cancelBooking
} from '../services/bookingService';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../services/supabase';
import { formatINR } from '../data/rooms';

export default function Dashboard() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const { user } = useAuth();

  // Load bookings and filter current user's bookings
  const loadBookings = useCallback(async (showLoader = true) => {
    if (showLoader) {
      setLoading(true);
    }

    try {
      if (isSupabaseConfigured && !user?.id) {
        setRows([]);
        setError('');
        return true;
      }

      const data = await getBookings();

      const filteredBookings = isSupabaseConfigured
        ? data.filter((booking) => booking.user_id === user?.id)
        : data;

      setRows(filteredBookings);
      setError('');

      return true;
    } catch (err) {
      setError(err.message || 'Could not load your bookings.');
      return false;
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  }, [user?.id]);

  useEffect(() => {
    loadBookings();

  }, [loadBookings]);

  // Cancel booking
  const handleCancel = async (id) => {
    setCancellingId(id);

    try {
      await cancelBooking(id);

      const refreshed = await loadBookings(false);

      toast.success(
        refreshed
          ? 'Booking cancelled successfully'
          : 'Booking cancelled, but the list could not refresh.'
      );

    } catch (err) {
      toast.error(err.message || 'Could not cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (value) => {
    if (!value) return '—';

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatus = (status) => {
    return String(status || 'confirmed').toLowerCase();
  };

  const getStatusStyle = (status) => {
    switch (getStatus(status)) {
      case 'cancelled':
        return 'bg-red-50 text-red-600';

      case 'pending':
        return 'bg-amber-50 text-amber-700';

      case 'confirmed':
        return 'bg-green-50 text-green-700';

      default:
        return 'bg-stone-100 text-stone-600';
    }
  };

  return (
    <>
      <PageHero
        title="Your Stays"
        subtitle="Your reservations, all in one place."
      />

      <section className="section-wrap bg-cream">
        <div className="mx-auto max-w-6xl px-6">

          {/* PAGE HEADING */}
          <div className="
            mb-8 flex flex-wrap
            items-end justify-between gap-4
          ">
            <div>
              <p className="eyebrow text-gold">
                ACCOUNT OVERVIEW
              </p>

              <h2 className="mt-2 font-display text-3xl text-[#292820]">
                Booking history
              </h2>
            </div>

            <span className="text-xs text-neutral-500">
              {rows.length} reservations
            </span>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="
              rounded-lg border border-[#eee7dc]
              bg-white px-6 py-16 text-center
            ">
              <div className="
                mx-auto h-8 w-8 animate-spin
                rounded-full border-2
                border-[#e8dfd2]
                border-t-[#a17b4f]
              " />

              <p className="mt-4 text-sm text-stone-500">
                Loading your reservations...
              </p>
            </div>
          ) : error ? (

            /* ERROR STATE */
            <div className="
              rounded-lg border border-red-100
              bg-white px-6 py-12 text-center
            ">
              <h3 className="font-display text-2xl text-[#292820]">
                Unable to load bookings
              </h3>

              <p className="mt-3 text-sm text-red-600">
                {error}
              </p>

              <button
                type="button"
                onClick={() => loadBookings()}
                className="
                  mt-6 rounded-[5px]
                  bg-ink px-6 py-3
                  text-xs uppercase tracking-widest
                  text-white transition
                  hover:bg-[#a17b4f]
                "
              >
                Try again
              </button>
            </div>
          ) : rows.length === 0 ? (

            /* EMPTY STATE */
            <div className="
              rounded-lg border border-[#eee7dc]
              bg-white px-6 py-14 text-center
              shadow-[0_3px_12px_rgba(46,36,23,0.03)]
            ">
              <h3 className="font-display text-2xl text-[#292820]">
                No stays just yet.
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-neutral-500">
                Your next memorable stay is waiting.
                Explore our rooms and plan your Kolkata visit.
              </p>

              <Link
                to="/rooms"
                className="
                  mt-7 inline-block rounded-[5px]
                  bg-gold px-6 py-3
                  text-xs font-bold uppercase tracking-widest
                  text-ink transition
                  hover:bg-[#c5a16f]
                "
              >
                Explore rooms
              </Link>
            </div>

          ) : (

            /* BOOKING LIST */
            <div className="space-y-4">

              {rows.map((booking) => {
                const status = getStatus(booking.status);

                const roomName =
                  booking.roomName ||
                  booking.room_name ||
                  booking.rooms?.name ||
                  'The Rajbari Kolkata room';

                const checkIn =
                  booking.checkIn || booking.check_in;

                const checkOut =
                  booking.checkOut || booking.check_out;

                const numberOfRooms =
                  booking.roomCount ||
                  booking.rooms_count ||
                  1;

                const total =
                  booking.total ??
                  booking.total_price ??
                  0;

                const isCancelling =
                  cancellingId === booking.id;

                return (
                  <article
                    key={booking.id}
                    className="
                      flex flex-col justify-between gap-5
                      rounded-lg border border-[#eee7dc]
                      bg-white p-6
                      transition duration-200
                      hover:border-[#d7c4a8]
                      hover:shadow-[0_5px_18px_rgba(46,36,23,0.05)]
                      md:flex-row md:items-center
                    "
                  >

                    {/* BOOKING DETAILS */}
                    <div className="min-w-0">

                      <div className="flex flex-wrap items-center gap-2">

                        <span className={`
                          inline-block rounded-sm
                          px-3 py-1
                          text-[10px] font-semibold
                          uppercase tracking-widest
                          ${getStatusStyle(status)}
                        `}>
                          {status}
                        </span>

                        {booking.demo && (
                          <span className="
                            rounded-sm bg-[#f5efe6]
                            px-3 py-1
                            text-[10px] uppercase
                            tracking-widest text-[#9a774f]
                          ">
                            Demo
                          </span>
                        )}

                      </div>

                      <h3 className="
                        mt-3 break-words
                        font-display text-2xl
                        text-[#292820]
                      ">
                        {roomName}
                      </h3>

                      <p className="
                        mt-2 text-xs leading-6
                        text-neutral-500
                      ">
                        {formatDate(checkIn)}
                        {' → '}
                        {formatDate(checkOut)}
                        {' · '}
                        {booking.guests} guests
                        {' · '}
                        {numberOfRooms} room(s)
                      </p>

                      <p className="
                        mt-2 break-all
                        text-xs text-neutral-400
                      ">
                        Reference: {booking.id}
                      </p>

                    </div>

                    {/* PRICE AND ACTIONS */}
                    <div className="
                      flex flex-wrap items-center
                      justify-between gap-5
                      border-t border-[#eee7dc]
                      pt-4 md:border-0 md:pt-0
                    ">

                      <strong className="
                        font-display text-2xl
                        text-[#292820]
                      ">
                        {formatINR(Number(total))}
                      </strong>

                      {status !== 'cancelled' && (
                        <button
                          type="button"
                          onClick={() => handleCancel(booking.id)}
                          disabled={isCancelling}
                          className="
                            rounded-[5px] border
                            border-red-100 px-4 py-2
                            text-xs font-medium
                            uppercase tracking-widest
                            text-red-500 transition
                            hover:bg-red-50
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                          "
                        >
                          {isCancelling
                            ? 'Cancelling...'
                            : 'Cancel booking'}
                        </button>
                      )}

                    </div>

                  </article>
                );
              })}

            </div>
          )}

        </div>
      </section>
    </>
  );
}
