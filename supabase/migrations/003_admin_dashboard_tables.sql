
-- ============================================
-- THE RAJBARI: ADMIN DASHBOARD SUPPORT TABLES
-- ============================================

-- 1. GUEST FEEDBACK
CREATE TABLE IF NOT EXISTS public.guest_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    booking_id UUID NOT NULL
        REFERENCES public.bookings(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    stage TEXT NOT NULL CHECK (
        stage IN ('check_in', 'during_stay', 'check_out')
    ),

    category TEXT NOT NULL CHECK (
        category IN (
            'welcome',
            'checkin_process',
            'room',
            'food',
            'staff_behaviour',
            'facilities',
            'issue_handling',
            'overall',
            'recommendation'
        )
    ),

    rating INTEGER CHECK (
        rating IS NULL OR rating BETWEEN 1 AND 5
    ),

    comment TEXT,
    issue_reported BOOLEAN NOT NULL DEFAULT FALSE,
    issue_details TEXT,
    consent_to_publish BOOLEAN NOT NULL DEFAULT FALSE,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,

    resolution_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (
            resolution_status IN ('pending', 'in_progress', 'resolved')
        ),

    admin_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT guest_feedback_unique_category
        UNIQUE (booking_id, stage, category)
);

CREATE INDEX IF NOT EXISTS guest_feedback_booking_idx
ON public.guest_feedback (booking_id, created_at DESC);


-- 2. WEBSITE CONTENT
CREATE TABLE IF NOT EXISTS public.site_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_key TEXT NOT NULL UNIQUE,
    content JSONB NOT NULL DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 3. WEBSITE IMAGES
CREATE TABLE IF NOT EXISTS public.site_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    image_key TEXT NOT NULL UNIQUE,
    page TEXT NOT NULL,
    image_url TEXT NOT NULL,
    alt_text TEXT DEFAULT '',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================
-- ENABLE RLS
-- ============================================

ALTER TABLE public.guest_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_images ENABLE ROW LEVEL SECURITY;


-- ============================================
-- GUEST FEEDBACK POLICIES
-- ============================================

DROP POLICY IF EXISTS "feedback owner or admin read"
ON public.guest_feedback;

CREATE POLICY "feedback owner or admin read"
ON public.guest_feedback
FOR SELECT
TO authenticated
USING (
    user_id = auth.uid()
    OR public.is_admin()
);

DROP POLICY IF EXISTS "feedback guest insert own booking"
ON public.guest_feedback;

CREATE POLICY "feedback guest insert own booking"
ON public.guest_feedback
FOR INSERT
TO authenticated
WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
        SELECT 1
        FROM public.bookings b
        WHERE b.id = booking_id
          AND b.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "feedback admin manage"
ON public.guest_feedback;

CREATE POLICY "feedback admin manage"
ON public.guest_feedback
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- ============================================
-- WEBSITE CONTENT POLICIES
-- ============================================

DROP POLICY IF EXISTS "site content public read"
ON public.site_content;

CREATE POLICY "site content public read"
ON public.site_content
FOR SELECT
TO anon, authenticated
USING (TRUE);

DROP POLICY IF EXISTS "site content admin manage"
ON public.site_content;

CREATE POLICY "site content admin manage"
ON public.site_content
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- ============================================
-- WEBSITE IMAGES POLICIES
-- ============================================

DROP POLICY IF EXISTS "site images public read"
ON public.site_images;

CREATE POLICY "site images public read"
ON public.site_images
FOR SELECT
TO anon, authenticated
USING (
    is_active = TRUE
    OR public.is_admin()
);

DROP POLICY IF EXISTS "site images admin manage"
ON public.site_images;

CREATE POLICY "site images admin manage"
ON public.site_images
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- ============================================
-- TABLE PERMISSIONS
-- ============================================

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.guest_feedback TO authenticated;

GRANT SELECT
ON public.site_content, public.site_images
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE
ON public.site_content, public.site_images
TO authenticated;
