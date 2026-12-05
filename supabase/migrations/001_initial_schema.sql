
-- ============================================================
-- THE RAJBARI KOLKATA
-- SUPABASE DATABASE SETUP
-- ============================================================
-- Run in: Supabase Dashboard > SQL Editor > New Query
-- Purpose: Authentication, rooms, bookings, admin and website data
-- ============================================================


-- ============================================================
-- SECTION 1: EXTENSIONS AND ENUM TYPES
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
    CREATE TYPE public.app_role AS ENUM ('guest', 'admin');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE TYPE public.booking_status AS ENUM (
        'pending',
        'confirmed',
        'cancelled'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;


-- ============================================================
-- SECTION 2: DATABASE TABLES
-- ============================================================

-- 2.1 USER PROFILES

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    phone TEXT,
    role public.app_role NOT NULL DEFAULT 'guest',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 2.2 ROOMS

CREATE TABLE IF NOT EXISTS public.rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Deluxe',
    description TEXT NOT NULL DEFAULT '',
    price_per_night NUMERIC(10,2) NOT NULL CHECK (price_per_night > 0),
    max_guests INT NOT NULL DEFAULT 2
        CHECK (max_guests BETWEEN 1 AND 12),
    inventory_count INT NOT NULL DEFAULT 1
        CHECK (inventory_count > 0),
    image_url TEXT,
    features TEXT[] NOT NULL DEFAULT '{}',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 2.3 BOOKINGS

CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    room_id UUID NOT NULL REFERENCES public.rooms(id),
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    guests INT NOT NULL CHECK (guests > 0),
    rooms_count INT NOT NULL DEFAULT 1 CHECK (rooms_count > 0),
    guest_name TEXT NOT NULL,
    guest_email TEXT NOT NULL,
    guest_phone TEXT NOT NULL,
    total_price NUMERIC(10,2) NOT NULL CHECK (total_price >= 0),
    status public.booking_status NOT NULL DEFAULT 'confirmed',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_booking_dates
        CHECK (check_out > check_in)
);


-- 2.4 CONTACT MESSAGES

CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 2.5 TESTIMONIALS

CREATE TABLE IF NOT EXISTS public.testimonials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    location TEXT,
    quote TEXT NOT NULL,
    rating INT NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 2.6 GALLERY

CREATE TABLE IF NOT EXISTS public.gallery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    image_url TEXT NOT NULL,
    alt_text TEXT,
    sort_order INT NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT TRUE
);


-- 2.7 OFFERS

CREATE TABLE IF NOT EXISTS public.offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    discount_percent INT
        CHECK (discount_percent BETWEEN 1 AND 90),
    starts_on DATE,
    ends_on DATE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 2.8 NEWSLETTER SUBSCRIBERS

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- SECTION 3: DATABASE INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS bookings_room_dates_idx
ON public.bookings (room_id, check_in, check_out)
WHERE status = 'confirmed';

CREATE INDEX IF NOT EXISTS bookings_user_created_idx
ON public.bookings (user_id, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS newsletter_email_unique
ON public.newsletter_subscribers (LOWER(email));


-- ============================================================
-- SECTION 4: ADMIN ROLE FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
          AND role = 'admin'::public.app_role
    );
$$;


-- ============================================================
-- SECTION 5: AUTOMATIC PROFILE CREATION
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN

    INSERT INTO public.profiles (
        id,
        full_name,
        role
    )
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        'guest'
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;

END;
$$;


-- Recreate trigger safely

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();


-- ============================================================
-- SECTION 6: SECURE ROOM BOOKING FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION public.create_room_booking(
    p_room_id UUID,
    p_check_in DATE,
    p_check_out DATE,
    p_guests INT,
    p_rooms_count INT,
    p_guest_name TEXT,
    p_guest_email TEXT,
    p_guest_phone TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE

    selected_room public.rooms%ROWTYPE;
    new_booking public.bookings%ROWTYPE;
    stay_nights INT;

BEGIN

    -- User authentication

    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Sign in is required to make a reservation';
    END IF;


    -- Validate dates

    IF p_check_in IS NULL
       OR p_check_out IS NULL
       OR p_check_out <= p_check_in
       OR p_check_in < (NOW() AT TIME ZONE 'Asia/Kolkata')::DATE
    THEN
        RAISE EXCEPTION 'Please select valid future dates';
    END IF;


    -- Validate guest details

    IF NULLIF(BTRIM(p_guest_name), '') IS NULL THEN
        RAISE EXCEPTION 'Guest name is required';
    END IF;

    IF NULLIF(BTRIM(p_guest_email), '') IS NULL THEN
        RAISE EXCEPTION 'Guest email is required';
    END IF;

    IF NULLIF(BTRIM(p_guest_phone), '') IS NULL THEN
        RAISE EXCEPTION 'Guest phone is required';
    END IF;


    -- Lock the selected room to prevent concurrent overbooking

    SELECT *
    INTO selected_room
    FROM public.rooms
    WHERE id = p_room_id
      AND is_active = TRUE
    FOR UPDATE;


    IF NOT FOUND THEN
        RAISE EXCEPTION 'Room is unavailable';
    END IF;


    -- Validate room count

    IF p_rooms_count IS NULL
       OR p_rooms_count < 1
       OR p_rooms_count > selected_room.inventory_count
    THEN
        RAISE EXCEPTION 'Requested room count is not available';
    END IF;


    -- Validate total guest capacity across selected rooms

    IF p_guests IS NULL
       OR p_guests < 1
       OR p_guests > (selected_room.max_guests * p_rooms_count)
    THEN
        RAISE EXCEPTION 'Guest count exceeds room capacity';
    END IF;


    -- Check availability for every night

    IF EXISTS (
        SELECT 1
        FROM GENERATE_SERIES(
            p_check_in::TIMESTAMP,
            (p_check_out - 1)::TIMESTAMP,
            INTERVAL '1 day'
        ) AS days(stay_day)

        WHERE (
            SELECT COALESCE(SUM(b.rooms_count), 0)
            FROM public.bookings b
            WHERE b.room_id = p_room_id
              AND b.status = 'confirmed'
              AND b.check_in <= days.stay_day::DATE
              AND b.check_out > days.stay_day::DATE
        ) + p_rooms_count > selected_room.inventory_count
    )
    THEN
        RAISE EXCEPTION 'Not enough rooms are available for these dates';
    END IF;


    -- Calculate stay duration

    stay_nights := p_check_out - p_check_in;


    -- Create booking using database room price

    INSERT INTO public.bookings (
        user_id,
        room_id,
        check_in,
        check_out,
        guests,
        rooms_count,
        guest_name,
        guest_email,
        guest_phone,
        total_price,
        status
    )
    VALUES (
        auth.uid(),
        p_room_id,
        p_check_in,
        p_check_out,
        p_guests,
        p_rooms_count,
        BTRIM(p_guest_name),
        LOWER(BTRIM(p_guest_email)),
        BTRIM(p_guest_phone),
        selected_room.price_per_night * stay_nights * p_rooms_count,
        'confirmed'
    )
    RETURNING * INTO new_booking;


    -- Return booking result

    RETURN JSONB_BUILD_OBJECT(
        'id', new_booking.id,
        'status', new_booking.status,
        'total_price', new_booking.total_price,
        'check_in', new_booking.check_in,
        'check_out', new_booking.check_out
    );

END;
$$;


-- Restrict booking function execution to authenticated users

REVOKE ALL ON FUNCTION public.create_room_booking(
    UUID, DATE, DATE, INT, INT, TEXT, TEXT, TEXT
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.create_room_booking(
    UUID, DATE, DATE, INT, INT, TEXT, TEXT, TEXT
) TO authenticated;


-- ============================================================
-- SECTION 7: ENABLE ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;


-- ============================================================
-- SECTION 8: RESET POLICIES
-- ============================================================
-- Allows this script to be safely executed again for these policies.

DROP POLICY IF EXISTS "profiles read own or admin" ON public.profiles;
DROP POLICY IF EXISTS "profiles update own basic details" ON public.profiles;

DROP POLICY IF EXISTS "rooms public read active" ON public.rooms;
DROP POLICY IF EXISTS "rooms admin manage" ON public.rooms;

DROP POLICY IF EXISTS "bookings read own or admin" ON public.bookings;
DROP POLICY IF EXISTS "bookings owner cancel own" ON public.bookings;
DROP POLICY IF EXISTS "bookings admin update" ON public.bookings;
DROP POLICY IF EXISTS "bookings admin delete" ON public.bookings;

DROP POLICY IF EXISTS "contact anyone can submit" ON public.contact_messages;
DROP POLICY IF EXISTS "contact admin read manage" ON public.contact_messages;

DROP POLICY IF EXISTS "testimonials public published" ON public.testimonials;
DROP POLICY IF EXISTS "testimonials admin manage" ON public.testimonials;

DROP POLICY IF EXISTS "gallery public published" ON public.gallery;
DROP POLICY IF EXISTS "gallery admin manage" ON public.gallery;

DROP POLICY IF EXISTS "offers public active" ON public.offers;
DROP POLICY IF EXISTS "offers admin manage" ON public.offers;

DROP POLICY IF EXISTS "newsletter public subscribe" ON public.newsletter_subscribers;
DROP POLICY IF EXISTS "newsletter admin read" ON public.newsletter_subscribers;


-- ============================================================
-- SECTION 9: PROFILES POLICIES
-- ============================================================

CREATE POLICY "profiles read own or admin"
ON public.profiles
FOR SELECT
TO authenticated
USING (
    id = auth.uid()
    OR public.is_admin()
);


CREATE POLICY "profiles update own basic details"
ON public.profiles
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());


-- ============================================================
-- SECTION 10: ROOMS POLICIES
-- ============================================================

CREATE POLICY "rooms public read active"
ON public.rooms
FOR SELECT
TO anon, authenticated
USING (
    is_active = TRUE
    OR public.is_admin()
);


CREATE POLICY "rooms admin manage"
ON public.rooms
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- ============================================================
-- SECTION 11: BOOKINGS POLICIES
-- ============================================================

CREATE POLICY "bookings read own or admin"
ON public.bookings
FOR SELECT
TO authenticated
USING (
    user_id = auth.uid()
    OR public.is_admin()
);


-- Users can cancel their own bookings

CREATE POLICY "bookings owner cancel own"
ON public.bookings
FOR UPDATE
TO authenticated
USING (
    user_id = auth.uid()
    AND status <> 'cancelled'
)
WITH CHECK (
    user_id = auth.uid()
    AND status = 'cancelled'
);


-- Admin can update bookings

CREATE POLICY "bookings admin update"
ON public.bookings
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- Admin can delete bookings

CREATE POLICY "bookings admin delete"
ON public.bookings
FOR DELETE
TO authenticated
USING (public.is_admin());


-- ============================================================
-- SECTION 12: CONTACT MESSAGE POLICIES
-- ============================================================

CREATE POLICY "contact anyone can submit"
ON public.contact_messages
FOR INSERT
TO anon, authenticated
WITH CHECK (TRUE);


CREATE POLICY "contact admin read manage"
ON public.contact_messages
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- ============================================================
-- SECTION 13: TESTIMONIAL POLICIES
-- ============================================================

CREATE POLICY "testimonials public published"
ON public.testimonials
FOR SELECT
TO anon, authenticated
USING (
    is_published = TRUE
    OR public.is_admin()
);


CREATE POLICY "testimonials admin manage"
ON public.testimonials
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- ============================================================
-- SECTION 14: GALLERY POLICIES
-- ============================================================

CREATE POLICY "gallery public published"
ON public.gallery
FOR SELECT
TO anon, authenticated
USING (
    is_published = TRUE
    OR public.is_admin()
);


CREATE POLICY "gallery admin manage"
ON public.gallery
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- ============================================================
-- SECTION 15: OFFERS POLICIES
-- ============================================================

CREATE POLICY "offers public active"
ON public.offers
FOR SELECT
TO anon, authenticated
USING (
    is_active = TRUE
    OR public.is_admin()
);


CREATE POLICY "offers admin manage"
ON public.offers
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- ============================================================
-- SECTION 16: NEWSLETTER POLICIES
-- ============================================================

CREATE POLICY "newsletter public subscribe"
ON public.newsletter_subscribers
FOR INSERT
TO anon, authenticated
WITH CHECK (
    email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
);


CREATE POLICY "newsletter admin read"
ON public.newsletter_subscribers
FOR SELECT
TO authenticated
USING (public.is_admin());


-- ============================================================
-- SECTION 17: DATABASE PERMISSIONS
-- ============================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;


-- Remove broad table permissions before granting required access

REVOKE ALL ON TABLE public.profiles FROM anon, authenticated;
REVOKE ALL ON TABLE public.rooms FROM anon, authenticated;
REVOKE ALL ON TABLE public.bookings FROM anon, authenticated;
REVOKE ALL ON TABLE public.contact_messages FROM anon, authenticated;
REVOKE ALL ON TABLE public.testimonials FROM anon, authenticated;
REVOKE ALL ON TABLE public.gallery FROM anon, authenticated;
REVOKE ALL ON TABLE public.offers FROM anon, authenticated;
REVOKE ALL ON TABLE public.newsletter_subscribers FROM anon, authenticated;


-- Profiles

GRANT SELECT ON public.profiles TO authenticated;

-- Users can update basic details, but not the role column.
GRANT UPDATE (full_name, phone)
ON public.profiles TO authenticated;


-- Rooms

GRANT SELECT ON public.rooms TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE
ON public.rooms TO authenticated;


-- Bookings

GRANT SELECT, UPDATE, DELETE
ON public.bookings TO authenticated;

-- Direct INSERT is intentionally not granted.
-- Live bookings must use create_room_booking().


-- Contact messages

GRANT INSERT
ON public.contact_messages TO anon, authenticated;

GRANT SELECT, UPDATE, DELETE
ON public.contact_messages TO authenticated;


-- Testimonials

GRANT SELECT
ON public.testimonials TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE
ON public.testimonials TO authenticated;


-- Gallery

GRANT SELECT
ON public.gallery TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE
ON public.gallery TO authenticated;


-- Offers

GRANT SELECT
ON public.offers TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE
ON public.offers TO authenticated;


-- Newsletter

GRANT INSERT
ON public.newsletter_subscribers TO anon, authenticated;

GRANT SELECT
ON public.newsletter_subscribers TO authenticated;


-- Allow authenticated and anonymous requests to evaluate admin policies.
GRANT EXECUTE ON FUNCTION public.is_admin()
TO anon, authenticated;


-- ============================================================
-- SECTION 18: SAMPLE ROOM DATA
-- ============================================================
-- These are sample prices, features and inventory.
-- Replace them with verified hotel information before launch.

INSERT INTO public.rooms (
    slug,
    name,
    category,
    description,
    price_per_night,
    max_guests,
    inventory_count,
    image_url,
    features
)
VALUES

(
    'heritage-deluxe',
    'Heritage Deluxe Room',
    'Deluxe',
    'A warm, thoughtfully appointed Kolkata hotel room.',
    4999,
    2,
    8,
    'https://images.unsplash.com/photo-1611892440504-42a792e24d32',
    ARRAY[
        'King-size bed',
        'Rain shower',
        'Tea and coffee station'
    ]
),

(
    'bengal-courtyard-suite',
    'Bengal Courtyard Suite',
    'Suite',
    'A spacious suite inspired by gracious Bengali homes.',
    7499,
    3,
    4,
    'https://images.unsplash.com/photo-1590490360182-c33d57733427',
    ARRAY[
        'Separate sitting area',
        'King-size bed',
        'Work desk'
    ]
),

(
    'rajbari-grand-suite',
    'Rajbari Grand Suite',
    'Signature',
    'A generous signature suite for a special stay.',
    11999,
    4,
    2,
    'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace',
    ARRAY[
        'Separate living room',
        'City view',
        'Dedicated guest assistance'
    ]
)

ON CONFLICT (slug) DO NOTHING;


-- ============================================================
-- SECTION 19: SETUP COMPLETE
-- ============================================================

-- Verify created tables with:
--
-- SELECT table_name
-- FROM information_schema.tables
-- WHERE table_schema = 'public'
--   AND table_type = 'BASE TABLE'
-- ORDER BY table_name;
--
-- Expected:
-- profiles
-- rooms
-- bookings
-- contact_messages
-- testimonials
-- gallery
-- offers
-- newsletter_subscribers
--
-- ============================================================
-- END OF THE RAJBARI KOLKATA DATABASE SETUP
-- ============================================================
