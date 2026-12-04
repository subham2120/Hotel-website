-- The Rajbari Kolkata starter schema. Run in Supabase SQL Editor or with Supabase CLI.
create extension if not exists pgcrypto;
create type public.app_role as enum ('guest','admin');
create type public.booking_status as enum ('pending','confirmed','cancelled');
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text,
 phone text,
 role public.app_role not null default 'guest',
 created_at timestamptz not null default now()
);
create table public.rooms (
 id uuid primary key default gen_random_uuid(),
 slug text unique not null,
 name text not null,
 category text not null default 'Deluxe',
 description text not null default '',
 price_per_night numeric(10,2) not null check(price_per_night > 0),
 max_guests int not null default 2 check(max_guests between 1 and 12),
 inventory_count int not null default 1 check(inventory_count > 0),
 image_url text,
 features text[] not null default '{}',
 is_active boolean not null default true,
 created_at timestamptz not null default now()
);
create table public.bookings (
 id uuid primary key default gen_random_uuid(),
 user_id uuid references auth.users(id) on delete set null,
 room_id uuid not null references public.rooms(id),
 check_in date not null,
 check_out date not null,
 guests int not null check(guests > 0),
 rooms_count int not null default 1 check(rooms_count > 0),
 guest_name text not null,
 guest_email text not null,
 guest_phone text not null,
 total_price numeric(10,2) not null check(total_price >= 0),
 status public.booking_status not null default 'confirmed',
 created_at timestamptz not null default now(),
 constraint valid_booking_dates check(check_out > check_in)
);
create index bookings_room_dates_idx on public.bookings(room_id,check_in,check_out) where status='confirmed';
create index bookings_user_created_idx on public.bookings(user_id,created_at desc);
create table public.contact_messages (
 id uuid primary key default gen_random_uuid(),
 name text not null,email text not null,phone text,message text not null,
 created_at timestamptz not null default now()
);
create table public.testimonials (
 id uuid primary key default gen_random_uuid(),name text not null,location text,quote text not null,
 rating int not null default 5 check(rating between 1 and 5),is_published boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.gallery (
 id uuid primary key default gen_random_uuid(),title text not null,image_url text not null,alt_text text,
 sort_order int not null default 0,is_published boolean not null default true
);
create table public.offers (
 id uuid primary key default gen_random_uuid(),title text not null,description text,discount_percent int check(discount_percent between 1 and 90),
 starts_on date,ends_on date,is_active boolean not null default true,created_at timestamptz not null default now()
);
create table public.newsletter_subscribers (id uuid primary key default gen_random_uuid(),email text not null,created_at timestamptz not null default now());
create unique index newsletter_email_unique on public.newsletter_subscribers(lower(email));
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.profiles where id=auth.uid() and role='admin');
$$;
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.profiles(id,full_name) values(new.id,coalesce(new.raw_user_meta_data->>'full_name','')); return new; end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
-- Atomic reservation endpoint. Row lock serializes reservations for the selected room.
create or replace function public.create_room_booking(p_room_id uuid,p_check_in date,p_check_out date,p_guests int,p_rooms_count int,p_guest_name text,p_guest_email text,p_guest_phone text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare r public.rooms%rowtype; new_booking public.bookings%rowtype; nights int;
begin
 if auth.uid() is null then raise exception 'Sign in is required to make a live reservation'; end if;
 if p_check_out<=p_check_in or p_check_in<current_date then raise exception 'Please select valid future dates'; end if;
 select * into r from public.rooms where id=p_room_id and is_active=true for update;
 if not found then raise exception 'Room is unavailable'; end if;
 if p_guests<1 or p_guests>r.max_guests then raise exception 'Guest count exceeds room capacity'; end if;
 if p_rooms_count<1 or p_rooms_count>r.inventory_count then raise exception 'Requested room count is not available'; end if;
 if exists(select 1 from generate_series(p_check_in,p_check_out-1,interval '1 day') as days(stay_day) where (select coalesce(sum(b.rooms_count),0) from public.bookings b where b.room_id=p_room_id and b.status='confirmed' and b.check_in<=days.stay_day::date and b.check_out>days.stay_day::date)+p_rooms_count>r.inventory_count) then raise exception 'Not enough rooms are available for these dates'; end if;
 nights:=p_check_out-p_check_in;
 insert into public.bookings(user_id,room_id,check_in,check_out,guests,rooms_count,guest_name,guest_email,guest_phone,total_price,status)
 values(auth.uid(),p_room_id,p_check_in,p_check_out,p_guests,p_rooms_count,p_guest_name,p_guest_email,p_guest_phone,r.price_per_night*nights*p_rooms_count,'confirmed') returning * into new_booking;
 return jsonb_build_object('id',new_booking.id,'status',new_booking.status,'total_price',new_booking.total_price,'check_in',new_booking.check_in,'check_out',new_booking.check_out);
end; $$;
grant execute on function public.create_room_booking(uuid,date,date,int,int,text,text,text) to authenticated;
-- RLS
alter table public.profiles enable row level security;alter table public.rooms enable row level security;alter table public.bookings enable row level security;alter table public.contact_messages enable row level security;alter table public.testimonials enable row level security;alter table public.gallery enable row level security;alter table public.offers enable row level security;alter table public.newsletter_subscribers enable row level security;
create policy "profiles read own or admin" on public.profiles for select using(id=auth.uid() or public.is_admin());
create policy "profiles update own basic details" on public.profiles for update using(id=auth.uid()) with check(id=auth.uid() and role='guest');
create policy "rooms public read active" on public.rooms for select using(is_active=true or public.is_admin());
create policy "rooms admin manage" on public.rooms for all using(public.is_admin()) with check(public.is_admin());
create policy "bookings read own or admin" on public.bookings for select using(user_id=auth.uid() or public.is_admin());
create policy "bookings owner cancel own" on public.bookings for update using(user_id=auth.uid() and status <> 'cancelled') with check((user_id=auth.uid() and status = 'cancelled') or public.is_admin());
create policy "bookings admin update" on public.bookings for update using(public.is_admin()) with check(public.is_admin());
create policy "bookings admin delete" on public.bookings for delete using(public.is_admin());
create policy "contact anyone can submit" on public.contact_messages for insert with check(true);
create policy "contact admin read manage" on public.contact_messages for all using(public.is_admin()) with check(public.is_admin());
create policy "testimonials public published" on public.testimonials for select using(is_published=true or public.is_admin());
create policy "testimonials admin manage" on public.testimonials for all using(public.is_admin()) with check(public.is_admin());
create policy "gallery public published" on public.gallery for select using(is_published=true or public.is_admin());
create policy "gallery admin manage" on public.gallery for all using(public.is_admin()) with check(public.is_admin());
create policy "offers public active" on public.offers for select using(is_active=true or public.is_admin());
create policy "offers admin manage" on public.offers for all using(public.is_admin()) with check(public.is_admin());
-- Seed example rooms; update imagery/prices to match the real property before launch.
insert into public.rooms(slug,name,category,description,price_per_night,max_guests,inventory_count,image_url,features) values
('heritage-deluxe','Heritage Deluxe Room','Deluxe','A warm, thoughtfully appointed Kolkata hotel room.',4999,2,8,'https://images.unsplash.com/photo-1611892440504-42a792e24d32','{"King-size bed","Rain shower","Tea and coffee station"}'),
('bengal-courtyard-suite','Bengal Courtyard Suite','Suite','A spacious suite inspired by gracious Bengali homes.',7499,3,4,'https://images.unsplash.com/photo-1590490360182-c33d57733427','{"Separate sitting area","King-size bed","Work desk"}'),
('rajbari-grand-suite','Rajbari Grand Suite','Signature','A generous signature suite for a special stay.',11999,4,2,'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace','{"Separate living room","City view","Dedicated guest assistance"}')
on conflict (slug) do nothing;

create policy "newsletter public subscribe" on public.newsletter_subscribers for insert with check(email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$');
create policy "newsletter admin read" on public.newsletter_subscribers for select using(public.is_admin());
