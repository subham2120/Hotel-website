
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import PageHero from '../components/common/PageHero';

import {
  getBookings,
  cancelBooking
} from '../services/bookingService';

import {
  getGuestFeedback,
  submitGuestFeedback
} from '../services/guestFeedbackService';

import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../services/supabase';
import { formatINR } from '../data/rooms';

export default function Dashboard() {
  const [rows, setRows] = useState([]);
  const [feedbackRows, setFeedbackRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const { user } = useAuth();

  const loadBookings = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);

    try {
      if (isSupabaseConfigured && !user?.id) {
        setRows([]);
        setFeedbackRows([]);
        setError('');
        return true;
      }

      const data = await getBookings();

      const filteredBookings = isSupabaseConfigured
        ? data.filter(booking => booking.user_id === user?.id)
        : data;

      setRows(filteredBookings);
      setError('');

      if (
        isSupabaseConfigured &&
        filteredBookings.length > 0
      ) {
        const feedback = await getGuestFeedback(
          filteredBookings.map(booking => booking.id)
        );

        setFeedbackRows(feedback);
      } else {
        setFeedbackRows([]);
      }

      return true;
    } catch (err) {
      setError(err.message || 'Could not load your bookings.');
      return false;
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async id => {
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

  const formatDate = value => {
    if (!value) return '—';

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatus = status =>
    String(status || 'confirmed').toLowerCase();

  const getStatusStyle = status => {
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

          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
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

          {loading ? (
            <div className="rounded-lg border border-[#eee7dc] bg-white px-6 py-16 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#e8dfd2] border-t-[#a17b4f]" />

              <p className="mt-4 text-sm text-stone-500">
                Loading your reservations...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-100 bg-white px-6 py-12 text-center">
              <h3 className="font-display text-2xl text-[#292820]">
                Unable to load bookings
              </h3>

              <p className="mt-3 text-sm text-red-600">
                {error}
              </p>

              <button
                type="button"
                onClick={() => loadBookings()}
                className="mt-6 rounded-[5px] bg-ink px-6 py-3 text-xs uppercase tracking-widest text-white transition hover:bg-[#a17b4f]"
              >
                Try again
              </button>
            </div>
          ) : rows.length === 0 ? (
            <div className="rounded-lg border border-[#eee7dc] bg-white px-6 py-14 text-center shadow-[0_3px_12px_rgba(46,36,23,0.03)]">
              <h3 className="font-display text-2xl text-[#292820]">
                No stays just yet.
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-neutral-500">
                Your next memorable stay is waiting.
                Explore our rooms and plan your Kolkata visit.
              </p>

              <Link
                to="/rooms"
                className="mt-7 inline-block rounded-[5px] bg-gold px-6 py-3 text-xs font-bold uppercase tracking-widest text-ink transition hover:bg-[#c5a16f]"
              >
                Explore rooms
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {rows.map(booking => {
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

                const bookingFeedback = feedbackRows.filter(
                  item => item.booking_id === booking.id
                );

                return (
                  <article
                    key={booking.id}
                    className="flex flex-col justify-between gap-5 rounded-lg border border-[#eee7dc] bg-white p-6 transition duration-200 hover:border-[#d7c4a8] hover:shadow-[0_5px_18px_rgba(46,36,23,0.05)]"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-block rounded-sm px-3 py-1 text-[10px] font-semibold uppercase tracking-widest ${getStatusStyle(status)}`}
                      >
                        {status}
                      </span>

                      {booking.demo && (
                        <span className="rounded-sm bg-[#f5efe6] px-3 py-1 text-[10px] uppercase tracking-widest text-[#9a774f]">
                          Demo
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                      <div className="min-w-0">
                        <h3 className="mt-3 break-words font-display text-2xl text-[#292820]">
                          {roomName}
                        </h3>

                        <p className="mt-2 text-xs leading-6 text-neutral-500">
                          {formatDate(checkIn)}
                          {' → '}
                          {formatDate(checkOut)}
                          {' · '}
                          {booking.guests} guests
                          {' · '}
                          {numberOfRooms} room(s)
                        </p>

                        <p className="mt-2 break-all text-xs text-neutral-400">
                          Reference: {booking.id}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-5 border-t border-[#eee7dc] pt-4 md:border-0 md:pt-0">
                        <strong className="font-display text-2xl text-[#292820]">
                          {formatINR(Number(total))}
                        </strong>

                        {status !== 'cancelled' &&
                          status !== 'completed' && (
                            <button
                              type="button"
                              onClick={() => handleCancel(booking.id)}
                              disabled={isCancelling}
                              className="rounded-[5px] border border-red-100 px-4 py-2 text-xs font-medium uppercase tracking-widest text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isCancelling
                                ? 'Cancelling...'
                                : 'Cancel booking'}
                            </button>
                          )}
                      </div>
                    </div>

                    {isSupabaseConfigured &&
                      status === 'confirmed' && (
                        <BookingFeedback
                          booking={booking}
                          feedback={bookingFeedback}
                          onSaved={() => loadBookings(false)}
                        />
                      )}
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

function BookingFeedback({ booking, feedback, onSaved }) {
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const [category, setCategory] = useState('');
  const [issueReported, setIssueReported] = useState(false);
  const [consent, setConsent] = useState(false);
  const [saving, setSaving] = useState(false);

  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-');

  const checkIn = booking.check_in || booking.checkIn;
  const checkOut = booking.check_out || booking.checkOut;

  let stage = null;

  if (checkIn && checkOut) {
    if (today === checkIn) {
      stage = 'check_in';
    } else if (today >= checkIn && today < checkOut) {
      stage = 'during_stay';
    } else if (today >= checkOut) {
      stage = 'check_out';
    }
  }

  if (!stage) return null;

  const config = {
    check_in: {
      title: 'Welcome to The Rajbari',
      description: 'How was your arrival and welcome experience?',
      categories: [
        { value: 'welcome', label: 'Welcome experience' },
        { value: 'checkin_process', label: 'Check-in process' }
      ]
    },
    during_stay: {
      title: 'How is your stay going?',
      description: 'Share your experience and let us improve your stay.',
      categories: [
        { value: 'room', label: 'Room cleanliness and comfort' },
        { value: 'food', label: 'Food quality and taste' },
        { value: 'staff_behaviour', label: 'Employee behaviour' },
        { value: 'facilities', label: 'Hotel facilities' },
        { value: 'issue_handling', label: 'Problem or complaint' }
      ]
    },
    check_out: {
      title: 'Thank you for staying with us',
      description: 'Share your final experience with The Rajbari.',
      categories: [
        { value: 'overall', label: 'Overall experience' },
        { value: 'recommendation', label: 'Would you recommend us?' }
      ]
    }
  }[stage];

  const submitted = feedback.filter(
    item => item.stage === stage
  );

  const remaining = config.categories.filter(
    item => !submitted.some(
      row => row.category === item.value
    )
  );

  const selectedCategory = remaining.some(
    item => item.value === category
  )
    ? category
    : remaining[0]?.value || '';

  const submit = async event => {
    event.preventDefault();

    if (!selectedCategory) return;

    if (
      selectedCategory === 'issue_handling' &&
      issueReported &&
      !comment.trim()
    ) {
      toast.error('Please describe the problem you are facing.');
      return;
    }

    if (
      selectedCategory === 'overall' &&
      !comment.trim()
    ) {
      toast.error('Please share your overall experience.');
      return;
    }

    setSaving(true);

    try {
      await submitGuestFeedback({
        bookingId: booking.id,
        stage,
        category: selectedCategory,
        rating,
        comment,
        issueReported:
          selectedCategory === 'issue_handling' &&
          issueReported,
        consentToPublish:
          stage === 'check_out' &&
          selectedCategory === 'overall' &&
          consent
      });

      toast.success('Thank you! Your feedback has been received.');

      setComment('');
      setRating('5');
      setCategory('');
      setIssueReported(false);
      setConsent(false);

      await onSaved();
    } catch (error) {
      toast.error(error.message || 'Unable to submit feedback.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="w-full rounded-lg border border-[#e8dfd2] bg-[#fffdfa] p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[2px] text-[#a17d4d]">
        GUEST EXPERIENCE
      </p>

      <h4 className="mt-2 font-display text-2xl">
        {config.title}
      </h4>

      <p className="mt-2 text-sm text-stone-500">
        {config.description}
      </p>

      {submitted.length > 0 && (
        <div className="mt-4 space-y-2">
          {submitted.map(item => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-[#f6f1e9] px-3 py-2"
            >
              <span className="text-xs capitalize">
                {item.category.replaceAll('_', ' ')}
              </span>

              <span className="text-xs text-[#9a7041]">
                {'★'.repeat(item.rating || 0)} Submitted
              </span>
            </div>
          ))}
        </div>
      )}

      {remaining.length > 0 ? (
        <form onSubmit={submit} className="mt-5 space-y-4">
          <label className="block space-y-2">
            <span className="text-xs font-semibold text-stone-600">
              Feedback category
            </span>

            <select
              className="field-input"
              value={selectedCategory}
              onChange={event => {
                setCategory(event.target.value);
                setIssueReported(false);
                setConsent(false);
                setComment('');
              }}
            >
              {remaining.map(item => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-semibold text-stone-600">
              Your rating
            </span>

            <select
              className="field-input"
              value={rating}
              onChange={event => setRating(event.target.value)}
            >
              <option value="5">★★★★★ — Excellent</option>
              <option value="4">★★★★☆ — Very good</option>
              <option value="3">★★★☆☆ — Good</option>
              <option value="2">★★☆☆☆ — Needs improvement</option>
              <option value="1">★☆☆☆☆ — Poor</option>
            </select>
          </label>

          {selectedCategory === 'issue_handling' && (
            <label className="flex items-center gap-2 text-sm text-stone-600">
              <input
                type="checkbox"
                checked={issueReported}
                onChange={event => setIssueReported(event.target.checked)}
              />
              I am facing a problem and need hotel assistance.
            </label>
          )}

          <label className="block space-y-2">
            <span className="text-xs font-semibold text-stone-600">
              {selectedCategory === 'issue_handling'
                ? 'Describe the problem or your feedback'
                : 'Your comments (optional)'}
            </span>

            <textarea
              rows={3}
              className="field-input"
              value={comment}
              onChange={event => setComment(event.target.value)}
              placeholder="Share your experience..."
            />
          </label>

          {stage === 'check_out' &&
            selectedCategory === 'overall' && (
              <label className="flex items-start gap-2 text-xs leading-5 text-stone-500">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={event => setConsent(event.target.checked)}
                  className="mt-1"
                />
                I agree that the hotel may publish my overall review
                on its website after admin approval.
              </label>
            )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-[5px] bg-[#20352b] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-white disabled:opacity-50"
          >
            {saving ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      ) : (
        <p className="mt-5 rounded-md bg-[#f6f1e9] p-4 text-sm text-stone-600">
          Thank you! You have submitted all feedback for this stage.
        </p>
      )}
    </section>
  );
}
