
import { supabase, isSupabaseConfigured } from './supabase';

function requireSupabase() {
    if (!isSupabaseConfigured || !supabase) {
        throw new Error(
            'Reservation service is unavailable. Please contact the hotel.'
        );
    }
}

export function nightsBetween(checkIn, checkOut) {
    const start = new Date(`${checkIn}T00:00:00`);
    const end = new Date(`${checkOut}T00:00:00`);

    return Math.max(
        0,
        Math.round((end - start) / 86400000)
    );
}

export function datesOverlap(aStart, aEnd, bStart, bEnd) {
    return new Date(aStart) < new Date(bEnd) &&
        new Date(bStart) < new Date(aEnd);
}

export async function createBooking(input) {
    requireSupabase();

    if (
        !input.checkIn ||
        !input.checkOut ||
        input.checkOut <= input.checkIn
    ) {
        throw new Error('Check-out must be after check-in.');
    }

    const { data: authData, error: authError } =
        await supabase.auth.getUser();

    if (authError) throw authError;

    if (!authData.user) {
        throw new Error('Please sign in before making a reservation.');
    }

    const { data: room, error: roomError } = await supabase
        .from('rooms')
        .select('id, slug, name, price_per_night')
        .eq('slug', input.roomId)
        .eq('is_active', true)
        .single();

    if (roomError || !room) {
        throw new Error(
            'This room is not available in the live room inventory.'
        );
    }

    const { data, error } = await supabase.rpc(
        'create_room_booking',
        {
            p_room_id: room.id,
            p_check_in: input.checkIn,
            p_check_out: input.checkOut,
            p_guests: Number(input.guests),
            p_rooms_count: Number(input.roomCount || 1),
            p_guest_name: input.name.trim(),
            p_guest_email: input.email.trim().toLowerCase(),
            p_guest_phone: input.phone.trim()
        }
    );

    if (error) throw error;

    return {
        ...data,
        roomName: room.name
    };
}

export async function getBookings() {
    requireSupabase();

    const { data, error } = await supabase
        .from('bookings')
        .select('*, rooms(name)')
        .order('created_at', { ascending: false });

    if (error) throw error;

    return data || [];
}

export async function cancelBooking(id) {
    requireSupabase();

    const { data, error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', id)
        .select('id')
        .maybeSingle();

    if (error) throw error;

    if (!data) {
        throw new Error(
            'Booking could not be cancelled. Check its status or permissions.'
        );
    }

    return data;
}

export async function updateBookingStatus(id, status) {
    requireSupabase();

    const allowedStatuses = [
        'pending',
        'confirmed',
        'cancelled'
    ];

    if (!allowedStatuses.includes(status)) {
        throw new Error('Invalid booking status.');
    }

    const { data, error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', id)
        .select('id, status')
        .maybeSingle();

    if (error) throw error;

    if (!data) {
        throw new Error(
            'Status was not updated. Check admin permissions.'
        );
    }

    return data;
}

export async function submitContactMessage(input) {
    requireSupabase();

    const { error } = await supabase
        .from('contact_messages')
        .insert({
            name: input.name.trim(),
            email: input.email.trim().toLowerCase(),
            phone: input.phone?.trim() || null,
            message: input.message.trim()
        });

    if (error) throw error;
}

export async function subscribeNewsletter(email) {
    requireSupabase();

    const normalized = String(email || '').trim().toLowerCase();

    if (!/^\S+@\S+\.\S+$/.test(normalized)) {
        throw new Error('Please enter a valid email address.');
    }

    const { error } = await supabase
        .from('newsletter_subscribers')
        .insert({ email: normalized });

    if (error && error.code !== '23505') {
        throw error;
    }
}


export async function getLiveRoomAvailability(checkIn, checkOut) {
    requireSupabase();

    if (!checkIn || !checkOut || checkOut <= checkIn) {
        return [];
    }

    const { data, error } = await supabase.rpc(
        'get_room_availability',
        {
            p_check_in: checkIn,
            p_check_out: checkOut
        }
    );

    if (error) throw error;

    return data || [];
}

export async function getRoomAvailabilityBySlug(
    slug,
    checkIn,
    checkOut
) {
    requireSupabase();

    if (!slug || !checkIn || !checkOut || checkOut <= checkIn) {
        return null;
    }

    const { data, error } = await supabase.rpc(
        'get_room_availability',
        {
            p_check_in: checkIn,
            p_check_out: checkOut
        }
    );

    if (error) throw error;

    return (data || []).find(room => room.slug === slug) || null;
}

export async function getAdminRoomInventory(checkIn, checkOut) {
    requireSupabase();

    const [availability, bookingsResult] = await Promise.all([
        supabase.rpc('get_room_availability', {
            p_check_in: checkIn,
            p_check_out: checkOut
        }),
        supabase
            .from('bookings')
            .select('id, room_id, check_in, check_out, rooms_count, guests, guest_name, guest_email, guest_phone, total_price, status, created_at, rooms(name)')
            .order('created_at', { ascending: false })
    ]);

    if (availability.error) throw availability.error;
    if (bookingsResult.error) throw bookingsResult.error;

    return {
        inventory: availability.data || [],
        bookings: bookingsResult.data || []
    };
}


