export const GOOGLE_REVIEW_URL =
  'https://www.google.com/maps/search/?api=1&query=One+Marine+Miami+Yacht+Charters';

export const REVIEW_STATS = {
  rating: '5.0',
  count: 24,
  source: 'Google',
};

export const CREDENTIALS = [
  {
    icon: 'star',
    image: '/media/reviews/cred-google-rating.jpg',
    en: { title: '5.0 ★ Google Rating', sub: '24 Verified Client Reviews' },
    es: { title: '5.0 ★ en Google', sub: '24 Reseñas Verificadas' },
  },
  {
    icon: 'shield-check',
    image: '/media/reviews/cred-uscg-captain.jpg',
    en: { title: 'USCG Licensed Captains', sub: 'Commercially Insured 13-Guest Fleet' },
    es: { title: 'Capitanes Licencia USCG', sub: 'Flota Comercial Asegurada · Máx. 13 Invitados' },
  },
  {
    icon: 'anchor',
    image: '/media/reviews/cred-3-marinas.jpg',
    en: { title: '3 Prime Miami Marinas', sub: 'Miami Beach · Regal · Sea Isle' },
    es: { title: '3 Marinas en Miami', sub: 'Miami Beach · Regal · Sea Isle' },
  },
  {
    icon: 'clock',
    image: '/media/reviews/cred-247-concierge.jpg',
    en: { title: '24/7 Bilingual Concierge', sub: 'Direct WhatsApp & Crew Coordination' },
    es: { title: 'Concierge Bilingüe 24/7', sub: 'Coordinación Directa por WhatsApp' },
  },
];

export const REVIEWS = [
  {
    id: 'rev-natalia',
    author: 'Natalia Guzman',
    image: '/media/reviews/author-natalia.jpg',
    verifiedGoogle: true,
    featured: true,
    rating: 5,
    vessel: 'Miami Charter Experience',
    en: {
      occasion: 'Verified Google Review',
      date: 'Google Reviews · Miami, FL',
      quote:
        'We chartered a boat with Julio this past weekend and had a fantastic experience from start to finish. His communication was excellent throughout the entire process, the boat was spotless, and the crew made our group feel right at home on Biscayne Bay.',
    },
    es: {
      occasion: 'Reseña Verificada en Google',
      date: 'Google Reviews · Miami, FL',
      quote:
        'Alquilamos un barco con Julio este pasado fin de semana y tuvimos una experiencia fantástica de principio a fin. Su comunicación fue excelente durante todo el proceso, el yate estaba impecable y la tripulación nos hizo sentir como en casa en Biscayne Bay.',
    },
  },
  {
    id: 'rev-birthday',
    author: 'Daniela & Sofía M.',
    image: '/media/reviews/author-daniela-sofia.jpg',
    verifiedGoogle: false,
    featured: false,
    rating: 5,
    vessel: '65FT Azimut Lchaim',
    en: {
      occasion: 'Milestone Birthday Charter',
      date: 'Miami Beach Marina · 6h Sunset Cruise',
      quote:
        'Booked the 65FT Azimut Lchaim for a 30th birthday with 12 guests and the floating pool. Boarding at Miami Beach Marina took 5 minutes and cruising past Star Island at sunset felt unforgettable.',
    },
    es: {
      occasion: 'Chárter de Cumpleaños',
      date: 'Miami Beach Marina · Crucero 6h al Atardecer',
      quote:
        'Reservamos el 65FT Azimut Lchaim para un cumpleaños de 30 años con 12 invitados y la piscina flotante. Embarcamos en 5 minutos en Miami Beach Marina y ver el atardecer frente a Star Island fue inolvidable.',
    },
  },
  {
    id: 'rev-bachelorette',
    author: 'Camila R.',
    image: '/media/reviews/author-camila.jpg',
    verifiedGoogle: false,
    featured: false,
    rating: 5,
    vessel: '60FT Azimut Freedom',
    en: {
      occasion: 'Bachelorette Celebration',
      date: 'Regal Marina · Nixon Sandbar & Bay',
      quote:
        'Our bride squad brought custom decor and Seabobs onto the 60FT Freedom. The captain kept our champagne glasses full, guided us to the clearest sandbar spot, and helped us capture every group reel.',
    },
    es: {
      occasion: 'Despedida de Soltera',
      date: 'Regal Marina · Nixon Sandbar',
      quote:
        'Llevamos decoración personalizada y Seabobs en el 60FT Freedom. El capitán cuidó cada detalle, nos llevó al mejor banco de arena cristalina y ayudó a capturar todos los videos del grupo.',
    },
  },
  {
    id: 'rev-sandbar',
    author: 'Marcus & Elena T.',
    image: '/media/reviews/author-marcus-elena.jpg',
    verifiedGoogle: false,
    featured: false,
    rating: 5,
    vessel: '53FT Azimut El Faraon',
    en: {
      occasion: 'Sunday Sandbar Escape',
      date: 'Miami Beach Marina · 4h Haulover Trip',
      quote:
        'Super clean Azimut, punctual captain, and effortless WhatsApp updates before arrival. Having cold coolers, paddleboards, and crystal-clear water within 20 minutes of leaving the dock made the entire Sunday seamless.',
    },
    es: {
      occasion: 'Escapada al Sandbar',
      date: 'Miami Beach Marina · Travesía 4h',
      quote:
        'El Azimut impecable, capitán puntual y comunicación al instante por WhatsApp antes de llegar. Tener hieleras listas, paddleboards y agua turquesa a 20 minutos del muelle fue perfecto.',
    },
  },
  {
    id: 'rev-corporate',
    author: 'Alejandro V.',
    image: '/media/reviews/author-alejandro.jpg',
    verifiedGoogle: false,
    featured: false,
    rating: 5,
    vessel: '105FT Dominator Senay',
    en: {
      occasion: 'Executive Client Charter',
      date: 'Miami Beach Marina · 8h Corporate Day',
      quote:
        'We hosted international partners aboard the 105FT Dominator Senay with catering platters and Sprinter port transfers. The crew handled hospitality like a five-star private club from dockside greeting to final drop-off.',
    },
    es: {
      occasion: 'Evento Corporativo VIP',
      date: 'Miami Beach Marina · Jornada 8h',
      quote:
        'Recibimos a socios internacionales en el 105FT Dominator Senay con bandejas gourmet y traslado privado en Sprinter. La tripulación brindó un servicio de hotel cinco estrellas de principio a fin.',
    },
  },
];

export const REVIEW_PROMPTS = {
  en: [
    'Captains & crew communication',
    'Spotless yacht & sunset views',
    'Smooth Miami Beach boarding',
    'Sandbar & watersports fun',
  ],
  es: [
    'Comunicación y trato de la tripulación',
    'Yate impecable y vista al atardecer',
    'Embarque rápido en la marina',
    'Diversión en el sandbar y juguetes',
  ],
};

export function buildGuestReviewUrl({
  origin = 'https://www.onemarinemiami.com',
  basePath = '/',
  guest = '',
  yacht = '',
  occasion = '',
  lang = 'en',
} = {}) {
  const cleanOrigin = String(origin || '').replace(/\/+$/, '');
  let normalizedBase = String(basePath || '/').trim();
  if (!normalizedBase.startsWith('/')) normalizedBase = `/${normalizedBase}`;
  if (!normalizedBase.endsWith('/')) normalizedBase = `${normalizedBase}/`;

  const params = new URLSearchParams();
  if (guest && guest.trim()) params.set('guest', guest.trim());
  if (yacht && yacht.trim()) params.set('yacht', yacht.trim());
  if (occasion && occasion.trim()) params.set('occasion', occasion.trim());
  if (lang && (lang === 'en' || lang === 'es')) params.set('lang', lang);

  const query = params.toString();
  return `${cleanOrigin}${normalizedBase}review.html${query ? `?${query}` : ''}`;
}

export function buildReviewRequestMessage({
  guest = '',
  yacht = '',
  occasion = '',
  lang = 'en',
  reviewUrl = '',
} = {}) {
  const safeGuest = (guest || '').trim();
  const safeYacht = (yacht || '').trim();
  const safeOccasion = (occasion || '').trim();

  if (lang === 'es') {
    const greeting = safeGuest ? `¡Hola ${safeGuest}!` : '¡Hola!';
    const vesselPart = safeYacht ? ` a bordo del ${safeYacht}` : '';
    const occasionPart = safeOccasion ? ` para su ${safeOccasion}` : '';
    return `${greeting} Gracias por navegar con Julio y el equipo de One Marine Miami${vesselPart}${occasionPart}. Si disfrutaste la experiencia, nos ayudaría muchísimo si nos dejas tu reseña en menos de 30 segundos aquí:\n${reviewUrl}\n\n¡Esperamos verte pronto de regreso en Biscayne Bay!`;
  }

  const greeting = safeGuest ? `Hi ${safeGuest}!` : 'Hi there!';
  const vesselPart = safeYacht ? ` aboard the ${safeYacht}` : '';
  const occasionPart = safeOccasion ? ` for your ${safeOccasion}` : '';
  return `${greeting} Thank you for chartering with Julio & One Marine Miami${vesselPart}${occasionPart}. If you loved your day on the water, it means the world to us if you share a quick 30-second review here:\n${reviewUrl}\n\nHope to welcome you back on Biscayne Bay soon!`;
}
