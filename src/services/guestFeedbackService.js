
import { supabase, isSupabaseConfigured } from './supabase';

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Guest feedback service is unavailable.');
  }
}

// Fetch feedback for the signed-in guest's bookings.
export async function getGuestFeedback(bookingIds = []) {
  requireSupabase();

  const ids = [...new Set((bookingIds || []).filter(Boolean))];
  if (!ids.length) return [];

  const { data, error } = await supabase
    .from('guest_feedback')
    .select('*')
    .in('booking_id', ids)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

// Submit the full checkout experience.
export async function submitCheckoutFeedback(input) {
  requireSupabase();

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;

  const user = authData?.user;
  if (!user) throw new Error('Please sign in to submit your review.');

  const bookingId = input?.bookingId;
  if (!bookingId) throw new Error('Booking reference is missing.');

  const ratings = {
    welcome: Number(input.welcomeRating),
    room: Number(input.roomRating),
    overall: Number(input.overallRating)
  };

  for (const [category, rating] of Object.entries(ratings)) {
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error(`Please select a star rating for ${category}.`);
    }
  }

  if (!['yes', 'no'].includes(input.recommendation)) {
    throw new Error('Please select your recommendation.');
  }

  const overallComment = String(input.overallComment || '').trim();

  if (overallComment.length < 5) {
    throw new Error('Please write at least 5 characters about your stay.');
  }

  const issueDetails = String(input.issueDetails || '').trim();

  if (input.issueReported && issueDetails.length < 5) {
    throw new Error('Please describe the problem.');
  }

  const base = {
    booking_id: bookingId,
    user_id: user.id,
    stage: 'check_out',
    is_published: false,
    resolution_status: 'pending',
    admin_note: null
  };

  const rows = [
    {
      ...base,
      category: 'welcome',
      rating: ratings.welcome,
      comment: null,
      issue_reported: false,
      issue_details: null,
      consent_to_publish: false
    },
    {
      ...base,
      category: 'room',
      rating: ratings.room,
      comment: null,
      issue_reported: false,
      issue_details: null,
      consent_to_publish: false
    },
    {
      ...base,
      category: 'overall',
      rating: ratings.overall,
      comment: overallComment,
      issue_reported: false,
      issue_details: null,
      consent_to_publish: Boolean(input.consentToPublish)
    },
    {
      ...base,
      category: 'recommendation',
      rating: null,
      comment: input.recommendation === 'yes'
        ? 'Yes, I would recommend The Rajbari.'
        : 'No, I would not recommend The Rajbari.',
      issue_reported: false,
      issue_details: null,
      consent_to_publish: false
    },
    {
      ...base,
      category: 'issue_handling',
      rating: null,
      comment: input.issueReported ? issueDetails : null,
      issue_reported: Boolean(input.issueReported),
      issue_details: input.issueReported ? issueDetails : null,
      consent_to_publish: false
    }
  ];

  const { data, error } = await supabase
    .from('guest_feedback')
    .insert(rows)
    .select('*');

  if (error) {
    if (error.code === '23505') {
      throw new Error(
        'Checkout feedback has already been submitted for this booking.'
      );
    }
    throw error;
  }

  return data || [];
}

// Single-category feedback support.
export async function submitGuestFeedback(input) {
  requireSupabase();

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;
  if (!authData?.user) {
    throw new Error('Please sign in to submit feedback.');
  }

  const allowedCategories = {
    check_in: ['welcome', 'checkin_process', 'room'],
    during_stay: [
      'food',
      'staff_behaviour',
      'facilities',
      'issue_handling'
    ],
    check_out: [
      'welcome',
      'room',
      'overall',
      'recommendation',
      'issue_handling'
    ]
  };

  if (!allowedCategories[input.stage]?.includes(input.category)) {
    throw new Error('Invalid feedback category.');
  }

  const comment = String(input.comment || '').trim();

  const { data, error } = await supabase
    .from('guest_feedback')
    .insert({
      booking_id: input.bookingId,
      user_id: authData.user.id,
      stage: input.stage,
      category: input.category,
      rating: input.rating == null ? null : Number(input.rating),
      comment: comment || null,
      issue_reported: Boolean(input.issueReported),
      issue_details: input.issueReported
        ? String(input.issueDetails || comment).trim() || null
        : null,
      consent_to_publish: Boolean(input.consentToPublish),
      is_published: false,
      resolution_status: 'pending'
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('You have already submitted this feedback.');
    }
    throw error;
  }

  return data;
}
