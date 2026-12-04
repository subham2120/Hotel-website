import {formatINR} from '../utils/formatters';
export {formatINR};
export const rooms = [
  {
    id: 'heritage-deluxe', name: 'Heritage Deluxe Room', category: 'Deluxe', price: 4999,
    guests: 2, inventory: 8, size: '32 m²', beds: '1 King Bed',
    description: 'A warm, thoughtfully appointed room with soft natural light, handcrafted details and the quiet comfort of a private Kolkata residence. Ideal for a relaxed city break or a business stay.',
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1400&q=85',
    features: ['King-size bed', 'Rain shower', 'Tea and coffee station', 'Complimentary Wi-Fi', 'Air conditioning']
  },
  {
    id: 'bengal-courtyard-suite', name: 'Bengal Courtyard Suite', category: 'Suite', price: 7499,
    guests: 3, inventory: 4, size: '48 m²', beds: '1 King Bed + Sofa',
    description: 'Inspired by the gracious homes of old Calcutta, this spacious suite pairs contemporary comfort with warm wood, woven textures and a generous sitting area for longer stays.',
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1400&q=85',
    features: ['Separate sitting area', 'King-size bed', 'Premium bath amenities', 'Work desk', 'Tea and coffee station']
  },
  {
    id: 'rajbari-grand-suite', name: 'Rajbari Grand Suite', category: 'Signature', price: 11999,
    guests: 4, inventory: 2, size: '72 m²', beds: '1 King Bed + Twin',
    description: 'Our signature suite offers generous space, a separate living room and elevated city views. A considered choice for families, celebrations and guests who enjoy a little more room.',
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=85',
    features: ['Separate living room', 'Premium king bed', 'City view', 'Dedicated guest assistance', 'Complimentary breakfast for two']
  }
];

export const testimonials = [
  { name: 'Ananya Sen', place: 'Bengaluru, India', quote: 'A lovely stay in Kolkata. The team was warm, the room was spotless and the little details made it feel personal.', rating: 5 },
  { name: 'Rahul Mehta', place: 'Mumbai, India', quote: 'Convenient for the city, peaceful inside and genuinely helpful service. Breakfast was a highlight.', rating: 5 },
  { name: 'Priya Chatterjee', place: 'Delhi, India', quote: 'The interiors have a lovely Bengali character without compromising on modern comfort. Would happily return.', rating: 5 }
];



export const getRooms = () => {
  if (typeof window === 'undefined') return rooms;
  try { return JSON.parse(localStorage.getItem('rajbari-admin-rooms')) || rooms; }
  catch { return rooms; }
};
export const getTestimonials = () => {
  if (typeof window === 'undefined') return testimonials;
  try { return JSON.parse(localStorage.getItem('rajbari-admin-testimonials')) || testimonials; }
  catch { return testimonials; }
};
export const getGallery = () => {
  const fallback = [
    {id:'g1',title:'Heritage lounge',url:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85'},
    {id:'g2',title:'Guest room',url:rooms[0].image},
    {id:'g3',title:'Dining room',url:'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=85'}
  ];
  if (typeof window === 'undefined') return fallback;
  try { return JSON.parse(localStorage.getItem('rajbari-admin-gallery')) || fallback; }
  catch { return fallback; }
};
export const getOffers = () => {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem('rajbari-admin-offers')) || []; }
  catch { return []; }
};
