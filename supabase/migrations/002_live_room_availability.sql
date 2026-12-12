
-- RAJBARI: DATE-WISE LIVE ROOM AVAILABILITY

CREATE INDEX IF NOT EXISTS bookings_room_dates_status_idx
ON public.bookings (room_id, check_in, check_out, status);

CREATE OR REPLACE FUNCTION public.get_room_availability(
    p_check_in DATE,
    p_check_out DATE
)
RETURNS TABLE (
    room_id UUID,
    room_name TEXT,
    slug TEXT,
    price_per_night NUMERIC,
    total_rooms INT,
    booked_rooms INT,
    available_rooms INT,
    max_guests INT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF p_check_in IS NULL
       OR p_check_out IS NULL
       OR p_check_out <= p_check_in
       OR p_check_in < (NOW() AT TIME ZONE 'Asia/Kolkata')::DATE
    THEN
        RAISE EXCEPTION 'Please select valid check-in and check-out dates';
    END IF;

    RETURN QUERY
    SELECT
        r.id,
        r.name::TEXT,
        r.slug::TEXT,
        r.price_per_night,
        r.inventory_count::INT,
        (r.inventory_count - availability.minimum_available)::INT,
        availability.minimum_available::INT,
        r.max_guests::INT
    FROM public.rooms r

    CROSS JOIN LATERAL (
        SELECT
            COALESCE(
                MIN(
                    GREATEST(
                        r.inventory_count - COALESCE(day_bookings.booked, 0),
                        0
                    )
                ),
                r.inventory_count
            ) AS minimum_available

        FROM generate_series(
            p_check_in,
            p_check_out - 1,
            INTERVAL '1 day'
        ) AS stay_day(day_date)

        LEFT JOIN LATERAL (
            SELECT SUM(b.rooms_count)::INT AS booked
            FROM public.bookings b
            WHERE b.room_id = r.id
              AND b.status = 'confirmed'
              AND b.check_in <= stay_day.day_date::DATE
              AND b.check_out > stay_day.day_date::DATE
        ) day_bookings ON TRUE
    ) availability

    WHERE r.is_active = TRUE
    ORDER BY r.name;
END;
$$;

REVOKE ALL ON FUNCTION public.get_room_availability(DATE, DATE)
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.get_room_availability(DATE, DATE)
TO anon, authenticated;
