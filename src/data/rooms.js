
import { formatINR } from '../utils/formatters';

export { formatINR };

// --------------------------------------------------
// ROOM CATALOGUE — 6 ROOM CATEGORIES
// --------------------------------------------------

export const rooms = [
  {
    id: 'classic-comfort-room',
    name: 'Classic Comfort Room',
    category: 'Classic',
    price: 3999,
    guests: 2,
    inventory: 6,
    size: '26 m²',
    beds: '1 Queen Bed',
    description:
      'A comfortable and welcoming room with warm interiors, thoughtful essentials and a relaxing atmosphere. Ideal for couples and short city stays.',
    image:
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=85',
    images: [
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1617104678098-de229db51175?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1400&q=85'
    ],
    features: [
      'Queen-size bed',
      'Bedside tables',
      'Wardrobe and luggage space',
      'Comfortable seating chair',
      'Modern attached bathroom',
      'Rain shower',
      'Air conditioning',
      'Complimentary Wi-Fi',
      'Tea and coffee station'
    ]
  },

  {
    id: 'heritage-deluxe',
    name: 'Heritage Deluxe Room',
    category: 'Deluxe',
    price: 4999,
    guests: 2,
    inventory: 8,
    size: '32 m²',
    beds: '1 King Bed',
    description:
      'A warm, thoughtfully appointed room inspired by the character of old Kolkata. Handcrafted details, soft natural light and modern comforts create a relaxing private retreat.',
    image:
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1400&q=85',
    images: [
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85'
    ],
    features: [
      'King-size bed',
      'Elegant bedside tables',
      'Heritage-inspired interiors',
      'Writing and work desk',
      'Comfortable lounge chair',
      'Spacious wardrobe',
      'Modern attached bathroom',
      'Rain shower',
      'Tea and coffee station',
      'Air conditioning',
      'Complimentary Wi-Fi'
    ]
  },

  {
    id: 'premium-deluxe-room',
    name: 'Premium Deluxe Room',
    category: 'Premium',
    price: 5999,
    guests: 2,
    inventory: 5,
    size: '36 m²',
    beds: '1 King Bed',
    description:
      'A spacious room combining understated elegance with modern comforts. Enjoy a dedicated work area, comfortable seating and a calm setting after a day in the city.',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=85',
    images: [
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1400&q=85'
    ],
    features: [
      'Premium king-size bed',
      'Bedside tables',
      'Dedicated work desk',
      'Sofa and seating area',
      'Wardrobe',
      'Premium bathroom',
      'Rain shower',
      'Air conditioning',
      'Complimentary Wi-Fi',
      'Tea and coffee station'
    ]
  },

  {
    id: 'executive-business-room',
    name: 'Executive Business Room',
    category: 'Executive',
    price: 6499,
    guests: 2,
    inventory: 4,
    size: '38 m²',
    beds: '1 King Bed',
    description:
      'A practical yet refined space designed for business travellers. A comfortable sleeping area, dedicated workstation and modern facilities make work and relaxation equally convenient.',
    image:
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1400&q=85',
    images: [
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85'
    ],
    features: [
      'King-size bed',
      'Dedicated work desk',
      'Comfortable office chair',
      'Bedside tables',
      'Reading lights',
      'Wardrobe',
      'Modern attached bathroom',
      'High-speed Wi-Fi',
      'Tea and coffee station',
      'Air conditioning'
    ]
  },

  {
    id: 'bengal-courtyard-suite',
    name: 'Bengal Courtyard Suite',
    category: 'Suite',
    price: 7499,
    guests: 3,
    inventory: 4,
    size: '48 m²',
    beds: '1 King Bed + Sofa',
    description:
      'Inspired by the gracious homes of old Calcutta, this spacious suite pairs contemporary comfort with warm wood, woven textures and a generous sitting area for a relaxed extended stay.',
    image:
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1400&q=85',
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85'
    ],
    features: [
      'Separate sitting area',
      'King-size bed',
      'Comfortable sofa',
      'Coffee table',
      'Writing desk',
      'Bedside tables',
      'Spacious wardrobe',
      'Premium bath amenities',
      'Modern attached bathroom',
      'Tea and coffee station',
      'Air conditioning',
      'Complimentary Wi-Fi'
    ]
  },

  {
    id: 'rajbari-grand-suite',
    name: 'Rajbari Grand Suite',
    category: 'Signature',
    price: 11999,
    guests: 4,
    inventory: 2,
    size: '72 m²',
    beds: '1 King Bed + Twin',
    description:
      'Our signature suite offers generous space, a separate living room and an elevated setting. With elegant interiors and a dedicated relaxation area, it is ideal for families and special occasions.',
    image:
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1400&q=85',
    images: [
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1400&q=85'
    ],
    features: [
      'Separate living room',
      'Premium king-size bed',
      'Additional twin sleeping arrangement',
      'Private balcony',
      'Outdoor seating',
      'Sofa and coffee table',
      'Dedicated dining table',
      'Work desk',
      'Spacious wardrobe',
      'Premium attached bathroom',
      'Dedicated guest assistance',
      'Complimentary Wi-Fi',
      'Air conditioning'
    ]
  }
];

// --------------------------------------------------
// GUEST TESTIMONIALS
// --------------------------------------------------

export const testimonials = [
  {
    name: 'Ananya Sen',
    place: 'Bengaluru, India',
    quote:
      'A lovely stay in Kolkata. The team was warm, the room was spotless and the little details made it feel personal.',
    rating: 5
  },
  {
    name: 'Rahul Mehta',
    place: 'Mumbai, India',
    quote:
      'Convenient for the city, peaceful inside and genuinely helpful service. Breakfast was a highlight.',
    rating: 5
  },
  {
    name: 'Priya Chatterjee',
    place: 'Delhi, India',
    quote:
      'The interiors have a lovely Bengali character without compromising on modern comfort. Would happily return.',
    rating: 5
  }
];

// --------------------------------------------------
// ROOM DATA — LOCAL STORAGE
// --------------------------------------------------

export const getRooms = () => {
  if (typeof window === 'undefined') {
    return rooms;
  }

  try {
    const savedRooms = localStorage.getItem('rajbari-admin-rooms');

    if (!savedRooms) {
      return rooms;
    }

    const parsedRooms = JSON.parse(savedRooms);

    if (!Array.isArray(parsedRooms)) {
      return rooms;
    }

    // Keep the six catalogue rooms and preserve admin edits.
    return rooms.map((defaultRoom) => {
      const savedRoom = parsedRooms.find(
        (room) => room.id === defaultRoom.id
      );

      return savedRoom
        ? { ...defaultRoom, ...savedRoom }
        : defaultRoom;
    });
  } catch (error) {
    console.error('Unable to load rooms:', error);
    return rooms;
  }
};

// --------------------------------------------------
// TESTIMONIAL DATA — LOCAL STORAGE
// --------------------------------------------------

export const getTestimonials = () => {
  if (typeof window === 'undefined') {
    return testimonials;
  }

  try {
    const savedTestimonials = localStorage.getItem(
      'rajbari-admin-testimonials'
    );

    return savedTestimonials
      ? JSON.parse(savedTestimonials)
      : testimonials;
  } catch (error) {
    console.error('Unable to load testimonials:', error);
    return testimonials;
  }
};

// --------------------------------------------------
// GALLERY — 9 IMAGES
// --------------------------------------------------

export const getGallery = () => {
  const fallback = [
    {
      id: 'g1',
      title: 'Heritage Lounge',
      url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85'
    },
    {
      id: 'g2',
      title: 'Classic Guest Room',
      url: rooms[0].image
    },
    {
      id: 'g3',
      title: 'Elegant Dining Space',
      url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85'
    },
    {
      id: 'g4',
      title: 'Premium Suite',
      url: rooms[2].image
    },
    {
      id: 'g5',
      title: 'Relaxing Bedroom',
      url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85'
    },
    {
      id: 'g6',
      title: 'Suite Living Area',
      url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=85'
    },
    {
      id: 'g7',
      title: 'Heritage Interiors',
      url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85'
    },
    {
      id: 'g8',
      title: 'Grand Suite',
      url: rooms[5].image
    },
    {
      id: 'g9',
      title: 'Comfortable Guest Space',
      url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85'
    }
  ];

  if (typeof window === 'undefined') {
    return fallback;
  }

  try {
    const savedGallery = localStorage.getItem('rajbari-admin-gallery');

    return savedGallery
      ? JSON.parse(savedGallery)
      : fallback;
  } catch (error) {
    console.error('Unable to load gallery:', error);
    return fallback;
  }
};

// --------------------------------------------------
// OFFERS — LOCAL STORAGE
// --------------------------------------------------

export const getOffers = () => {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const savedOffers = localStorage.getItem('rajbari-admin-offers');

    return savedOffers
      ? JSON.parse(savedOffers)
      : [];
  } catch (error) {
    console.error('Unable to load offers:', error);
    return [];
  }
};
