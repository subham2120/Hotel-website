import {getRooms} from '../data/rooms';

// Demo-first room catalogue. Live inventory is seeded in Supabase using the same slugs.
export function getRoomList(){return getRooms();}
export function getRoomById(id){return getRooms().find(room=>room.id===id)||null;}
