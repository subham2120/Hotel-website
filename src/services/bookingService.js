import { supabase, isSupabaseConfigured } from './supabase';
const STORAGE_KEY='the-rajbari-bookings';
export const getLocalBookings=()=>JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');
const saveLocal=(rows)=>localStorage.setItem(STORAGE_KEY,JSON.stringify(rows));
export function nightsBetween(checkIn,checkOut){return Math.max(1,Math.ceil((new Date(checkOut+'T00:00:00')-new Date(checkIn+'T00:00:00'))/86400000));}
export function datesOverlap(aStart,aEnd,bStart,bEnd){return new Date(aStart)<new Date(bEnd)&&new Date(bStart)<new Date(aEnd);}
export async function createBooking(input){
 if(input.checkOut<=input.checkIn) throw new Error('Check-out must be after check-in.');
 if(isSupabaseConfigured){
  const {data:auth}=await supabase.auth.getUser(); if(!auth.user) throw new Error('Please sign in before confirming a live reservation.');
  const {data:room,error:roomError}=await supabase.from('rooms').select('id,price_per_night').eq('slug',input.roomId).eq('is_active',true).single();
  if(roomError||!room) throw new Error('This room is not configured in the live inventory yet. Add the matching room slug in Supabase.');
  const {data,error}=await supabase.rpc('create_room_booking',{p_room_id:room.id,p_check_in:input.checkIn,p_check_out:input.checkOut,p_guests:input.guests,p_rooms_count:input.roomCount||1,p_guest_name:input.name,p_guest_email:input.email,p_guest_phone:input.phone});
  if(error) throw error; return {...data,demo:false};
 }
 const rows=getLocalBookings();
 const overlapping=rows.filter(b=>b.roomId===input.roomId&&b.status==='confirmed'&&datesOverlap(input.checkIn,input.checkOut,b.checkIn,b.checkOut));
 const maxBooked=Math.max(0,...Array.from({length:nightsBetween(input.checkIn,input.checkOut)},(_,i)=>{const date=new Date(input.checkIn+'T00:00:00');date.setDate(date.getDate()+i);const day=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;return overlapping.filter(b=>b.checkIn<=day&&b.checkOut>day).reduce((sum,b)=>sum+Number(b.roomCount||1),0);}));
 if(maxBooked+Number(input.roomCount||1)>Number(input.roomInventory||1)) throw new Error('Not enough rooms are available for those dates. Please reduce the room count or choose other dates.');
 const booking={id:'DEMO-'+Date.now(),...input,status:'confirmed',createdAt:new Date().toISOString(),demo:true}; saveLocal([booking,...rows]); return booking;
}
export async function getBookings(){if(isSupabaseConfigured){const {data,error}=await supabase.from('bookings').select('*, rooms(name)').order('created_at',{ascending:false});if(error)throw error;return data;}return getLocalBookings();}
export async function cancelBooking(id){if(isSupabaseConfigured){const {error}=await supabase.from('bookings').update({status:'cancelled'}).eq('id',id);if(error)throw error;return;}saveLocal(getLocalBookings().map(b=>b.id===id?{...b,status:'cancelled'}:b));}

export async function submitContactMessage(input){if(isSupabaseConfigured){const {error}=await supabase.from('contact_messages').insert({name:input.name,email:input.email,phone:input.phone,message:input.message});if(error)throw error;return {demo:false};}const key='the-rajbari-messages';const old=JSON.parse(localStorage.getItem(key)||'[]');localStorage.setItem(key,JSON.stringify([{...input,id:Date.now(),createdAt:new Date().toISOString(),demo:true},...old]));return {demo:true};}
export async function updateBookingStatus(id,status){if(isSupabaseConfigured){const {error}=await supabase.from('bookings').update({status}).eq('id',id);if(error)throw error;return;}saveLocal(getLocalBookings().map(b=>b.id===id?{...b,status}:b));}

export async function subscribeNewsletter(email){
 const normalized=String(email||'').trim().toLowerCase();
 if(!/^\S+@\S+\.\S+$/.test(normalized)) throw new Error('Please enter a valid email address.');
 if(isSupabaseConfigured){const {error}=await supabase.from('newsletter_subscribers').insert({email:normalized});if(error&&error.code!=='23505')throw error;return {demo:false};}
 const key='the-rajbari-newsletter';const rows=JSON.parse(localStorage.getItem(key)||'[]');if(!rows.includes(normalized))localStorage.setItem(key,JSON.stringify([normalized,...rows]));return {demo:true};
}
