import React, { createContext, useContext, useState, PropsWithChildren, useEffect, useRef } from 'react';
import { UserProfile, CartItem, Product, ViewState, CustomizationOptions, Review, Event, EventRegistration, EventResult, HeroBanner } from './types';
import { INITIAL_USER, MOCK_PRODUCTS } from './constants';
import { supabase } from './lib/supabase';

// Mock initial events to speed up UI development
const MOCK_EVENTS: Event[] = [
  {
    id: 'e1',
    title: 'Maratón Medellín 2026',
    date: '2025-11-15T07:00:00Z',
    location: 'Parque de la 93',
    city: 'Bogotá',
    description: 'La maratón más emblemática de la capital colombiana. Recorre las principales vías de Bogotá en un entorno lleno de energía, música y miles de corredores apasionados.\n\nExperimenta la altura de la ciudad y ponte a prueba en esta exigente pero gratificante competencia. Contaremos con puntos de hidratación cada 2KM, servicio médico especializado, y una espectacular zona de recuperación en la meta con masajes y sorpresas de nuestros patrocinadores.',
    price: 150000,
    image: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    organizerId: 'org1',
    isFeatured: true,
    distances: ['42K', '21K', '10K', '5K'],
    status: 'upcoming',
    maxParticipants: 15000,
    currentParticipants: 8500,
    gallery: [
      'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1533560904424-a0c61dc306fc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1486218119243-13883505764c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
    ]
  },
  {
    id: 'e2',
    title: 'Trail Run Andes',
    date: '2026-06-15T05:30:00Z',
    location: 'Represa del Sisga',
    city: 'Bogotá',
    description: 'Desafío en montaña con paisajes increíbles.',
    price: 120000,
    image: 'https://images.unsplash.com/photo-1502224562085-639556652f33?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    organizerId: 'org2',
    isFeatured: false,
    distances: ['21K', '10K'],
    status: 'upcoming',
    maxParticipants: 2000,
    currentParticipants: 1200
  },
  {
    id: 'e3',
    title: 'Carrera de la Mujer 2026',
    date: '2026-03-20T08:00:00Z',
    location: 'Parque Simón Bolívar',
    city: 'Bogotá',
    description: 'Únete a la marea rosa en esta carrera dedicada a la fuerza y valentía de la mujer colombiana.\n\nEs un evento pensado para inspirar, empoderar y celebrar la vida mediante el deporte. Todo el recorrido estará adornado y habrá actividades especiales de calentamiento, zonas de fotos exclusivas y una espectacular medalla conmemorativa al final. ¡Un evento imperdible para ti y tus amigas!',
    price: 90000,
    image: 'https://images.unsplash.com/photo-1571008887538-b36bb32f4571?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    organizerId: 'org1',
    isFeatured: true,
    distances: ['5K', '10K'],
    status: 'upcoming',
    maxParticipants: 8000,
    currentParticipants: 5000
  },
  {
    id: 'e4',
    title: 'Carrera Nocturna Neon 10K',
    date: '2026-03-20T19:00:00Z',
    location: 'Centro Histórico',
    city: 'Cartagena',
    description: 'Ilumina la noche de Cartagena en este evento espectacular. Corre 10 kilómetros por las murallas y las calles principales bajo la luz de la luna, con pintura de neón, música electrónica y un ambiente festivo como ningún otro.',
    price: 110000,
    image: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    organizerId: 'org2',
    distances: ['10K'],
    maxParticipants: 2000,
    currentParticipants: 1500,
    status: 'upcoming',
    isFeatured: false
  },
  {
    id: 'e5',
    title: 'Expedición Trail Andes',
    date: '2026-03-20T06:00:00Z',
    location: 'Reserva Natural',
    city: 'Manizales',
    description: 'Para los más aventureros. Una carrera de trail running que te llevará por los senderos más desafiantes y hermosos del eje cafetero. Prepárate para el barro, la montaña y la naturaleza en su estado más puro.',
    price: 130000,
    image: 'https://images.unsplash.com/photo-1502224562085-639556652f33?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    organizerId: 'org1',
    distances: ['15K', '30K'],
    maxParticipants: 800,
    currentParticipants: 600,
    status: 'upcoming',
    isFeatured: false
  }
];

interface AppContextType {
  user: UserProfile | null;
  products: Product[];
  cart: CartItem[];
  recentlyViewed: Product[];
  view: ViewState;
  isLoading: boolean; // New Loading State
  selectedProductId: string | null;
  selectedEventId: string | null;
  // Events state
  events: Event[];
  registrations: EventRegistration[];
  results: EventResult[];
  notification: string | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  setView: (view: ViewState) => void;
  selectProduct: (id: string) => void;
  addToCart: (product: Product, size?: string, customization?: CustomizationOptions) => void;
  removeFromCart: (cartId: string) => void;
  updateCartItemQuantity: (cartId: string, quantity: number) => void;
  clearCart: () => void;
  // Events Functions
  selectEvent: (id: string) => void;
  addEvent: (event: Event) => void;
  updateEvent: (event: Event) => void;
  deleteEvent: (id: string) => void;
  // Banners
  banners: HeroBanner[];
  addBanner: (banner: HeroBanner) => void;
  updateBanner: (banner: HeroBanner) => void;
  deleteBanner: (id: string) => void;
  registerForEvent: (registration: EventRegistration) => void;
  joinChallenge: (id: string) => void;
  checkout: () => void;
  confirmOrder: (proofUrl?: string | null) => void;
  showNotification: (msg: string) => void;
  login: (email: string, password?: string) => void;
  register: (name: string, email: string, password?: string) => void;
  logout: () => void;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => void;
  updateProduct: (product: Product) => void;
  addProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  addReview: (productId: string, review: Review) => void;
  addEventReview: (eventId: string, review: Review) => void;
  toggleWishlist: (productId: string) => void;
  shareWishlist: () => void;
  toggleEventFavorite: (eventId: string) => void;
  repairBrokenSlugs: () => Promise<void>;
}

export const slugify = (text: string) => {
  if (!text) return '';
  return text
    .toString()
    .normalize("NFD")                   // Divide caracteres con tildes (ej: 'ó' -> 'o' + '´')
    .replace(/[\u0300-\u036f]/g, "")   // Elimina los acentos
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')              // Espacios a guiones
    .replace(/[^\w\-]+/g, '')          // Elimina caracteres no alfanuméricos excepto guiones
    .replace(/\-\-+/g, '-')            // Colapsa múltiples guiones
    .replace(/^-+/, '')                // Limpia guiones al inicio
    .replace(/-+$/, '');               // Limpia guiones al final
};


const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const savedCart = localStorage.getItem('athos_cart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('athos_recent');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [view, _setView] = useState<ViewState>(() => {
    const path = window.location.pathname;

    // Spanish URL routes (canonical)
    if (path.startsWith('/tienda/producto/')) return 'product';
    if (path.startsWith('/eventos/') && path.includes('/registro')) return 'event-registration';
    if (path.startsWith('/eventos/') && path.includes('/resultados')) return 'event-results';
    if (path.startsWith('/eventos/') && path.split('/').length >= 3 && path.split('/')[2]) return 'event-detail';
    if (path === '/tienda') return 'shop';
    if (path === '/carrito') return 'cart';
    if (path === '/ingresar') return 'auth';
    if (path === '/perfil') return 'profile';
    if (path === '/eventos') return 'events';
    if (path === '/zona-running') return 'zona-running';
    if (path === '/admin') return 'admin';
    if (path === '/checkout') return 'checkout';
    if (path === '/marcas') return 'marcas';
    if (path === '/soporte') return 'support';
    if (path === '/guia-de-tallas') return 'size-guide';
    if (path === '/recuperar-contrasena') return 'forgot-password';
    if (path === '/actualizar-contrasena') return 'update-password';
    if (path === '/organizador') return 'organizer';
    if (path === '/patrocinar-evento') return 'sponsor-event';
    if (path === '/medalleros') return 'medalleros';

    // Legacy English routes (backward compat — Vercel redirects handle these but keep as fallback)
    if (path.startsWith('/product/')) return 'product';
    if (path.startsWith('/event/')) return 'event-detail';
    if (path === '/shop') return 'shop';
    if (path === '/cart') return 'cart';
    if (path === '/auth') return 'auth';
    if (path === '/profile') return 'profile';
    if (path === '/events') return 'events';
    if (path === '/support') return 'support';
    if (path === '/size-guide') return 'size-guide';
    if (path === '/zona-running') return 'zona-running';

    // Fallback for old query links
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view') as ViewState;
    if (viewParam) return viewParam;
    if (params.get('event')) return 'event-detail';
    if (params.get('product')) return 'product';
    return 'home';
  });

  const [selectedProductId, setSelectedProductId] = useState<string | null>(() => {
    const path = window.location.pathname;
    if (path.startsWith('/tienda/producto/')) return path.split('/')[3] || null;
    if (path.startsWith('/product/')) return path.split('/')[2] || null; // legacy
    const params = new URLSearchParams(window.location.search);
    return params.get('id') || params.get('product') || null;
  });

  const [selectedEventId, setSelectedEventId] = useState<string | null>(() => {
    const path = window.location.pathname;
    if (path.startsWith('/eventos/')) return path.split('/')[2] || null;
    if (path.startsWith('/event/')) return path.split('/')[2] || null; // legacy
    const params = new URLSearchParams(window.location.search);
    return params.get('id') || params.get('event') || null;
  });
  const [events, setEvents] = useState<Event[]>([]);
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [results, setResults] = useState<EventResult[]>([]);
  const [notification, setNotification] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true); // Start TRUE to wait for session check
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const fetchReviews = async () => {
    try {
      const { data: dbReviews, error } = await supabase.from('reviews').select('*');
      if (!error && dbReviews) {
        setProducts(prevProducts => prevProducts.map(p => {
          const productReviews = dbReviews.filter(r => r.product_id === p.id).map(r => ({
            id: r.id,
            userId: r.user_id,
            userName: r.user_name,
            userAvatar: r.user_avatar,
            rating: r.rating,
            comment: r.comment,
            date: new Date(r.created_at).toLocaleDateString(),
            image: r.image_url
          }));

          return {
            ...p,
            reviews: productReviews,
            reviewsCount: productReviews.length,
            rating: productReviews.length > 0
              ? Number((productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length).toFixed(1))
              : p.rating
          };
        }));

        setEvents(prevEvents => prevEvents.map(e => {
          const eventReviews = dbReviews.filter(r => r.event_id === e.id).map(r => ({
            id: r.id,
            userId: r.user_id,
            userName: r.user_name,
            userAvatar: r.user_avatar,
            rating: r.rating,
            comment: r.comment,
            date: new Date(r.created_at).toLocaleDateString(),
            image: r.image_url
          }));

          return {
            ...e,
            reviews: eventReviews,
            reviewsCount: eventReviews.length,
            rating: eventReviews.length > 0
              ? Number((eventReviews.reduce((sum, r) => sum + r.rating, 0) / eventReviews.length).toFixed(1))
              : e.rating
          };
        }));
      }
    } catch (e) {
      console.error("Error fetching reviews", e);
    }
  };

  // 1. SUPABASE AUTH & INITIAL LOAD
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      // Safety timeout to force loading false if Supabase hangs
      const safetyTimeout = setTimeout(() => {
        if (mounted) setIsLoading(false);
      }, 3000);

      try {
        // Fetch custom products
        const { data: dbProducts } = await supabase.from('products').select('*');
        if (dbProducts && dbProducts.length > 0) {
          const mappedCustomProducts = dbProducts.map(p => ({
            id: p.id,
            slug: p.slug,
            name: p.name,
            subtitle: p.subtitle || '',
            category: p.category as Product['category'],
            price: p.price,
            image: p.image,
            images: p.images || [],
            description: p.description || '',
            tags: p.tags || [],
            stock: p.stock || 0,
            variants: p.variants || [],
            rating: p.rating || 0,
            reviewsCount: p.reviews_count || 0
          }));

          // Render local mocks + loaded custom DB products ensuring no duplicates
          setProducts(prev => {
            const newIds = new Set(mappedCustomProducts.map(cp => cp.id));
            const filteredMocks = prev.filter(mp => !newIds.has(mp.id));
            return [...filteredMocks, ...mappedCustomProducts];
          });
        }

        // Fetch events from Supabase
        const { data: dbEvents } = await supabase.from('events').select('*');
        if (dbEvents && dbEvents.length > 0) {
          const mappedEvents = dbEvents.map(e => ({
            id: e.id,
            slug: e.slug,
            title: e.title,
            date: e.date,
            location: e.location,
            city: e.city,
            description: e.description || '',
            distances: e.distances || [],
            image: e.image || '',
            // La base deja muchos eventos en 'upcoming' aunque ya pasaron: se marcan como
            // 'past' cuando terminó el día del evento (margen de 24 h).
            status: e.status === 'past' || (e.date && new Date(e.date).getTime() + 86400000 < Date.now())
              ? 'past'
              : (e.status || 'upcoming'),
            isFeatured: e.is_featured,
            maxParticipants: e.max_participants,
            currentParticipants: e.current_participants,
            organizerId: e.organizer_id,
            photosLink: e.photos_link,
            price: e.price || 0,
            duration: e.duration,
            gradientColors: e.gradient_colors || [],
            gallery: e.gallery || [],
            reward: e.reward,
            daysLeft: e.days_left,
            participants: e.participants,
            difficulty: e.difficulty,
            type: e.type,
            externalUrl: e.external_url
          }));

          setEvents(mappedEvents);
        }

        // Fetch banners from Supabase
        const { data: dbBanners } = await supabase.from('banners').select('*');
        if (dbBanners && dbBanners.length > 0) {
          const mappedBanners = dbBanners.map(b => ({
            id: b.id,
            title: b.title || '',
            subtitle: b.subtitle || '',
            description: b.description || '',
            buttonText: b.button_text || '',
            image: b.image,
            gradientColors: b.gradient_colors || [],
            isActive: b.is_active,
            link: b.link
          }));
          setBanners(mappedBanners);
        }

        // Check for active session
        const { data: { session } } = await supabase.auth.getSession();

        await fetchReviews();

        if (mounted) {
          // Handle Hash routing for Password Recovery explicitly
          // Supabase uses the hash fragment instead of standard query params
          if (window.location.hash.includes('type=recovery')) {
            console.log("Detectado hash de type=recovery en carga inicial");
            _setView('update-password');
          } else if (session?.user) {
            console.log("Sesión activa:", session.user.email);
            // Load profile but don't block the entire UI if it takes too long
            await loadUserProfile(session.user);
          }
        }
      } catch (error) {
        console.error("Error inicializando:", error);
      } finally {
        clearTimeout(safetyTimeout);
        if (mounted) setIsLoading(false);
        // Reparación de slugs dañados (se ejecuta una vez al iniciar)
        repairBrokenSlugs();
      }
    };

    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log(`Auth Event: ${event}`, session?.user?.email);

      if (event === 'SIGNED_OUT') {
        // Double check: sometimes SIGNED_OUT fires but we still have a session in storage/memory
        // or it's a false positive during initial load.
        // We only clear if we are SURE.
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          console.log("Confirmed SIGNED_OUT, clearing user.");
          setUser(null);
          setCart([]);
          // Don't force redirect to home immediately, allows user to realize they were logged out
          // setViewWithHistory('home'); 
        } else {
          console.log("Ignored SIGNED_OUT because session still exists (race condition?)");
        }
      } else if (event === 'SIGNED_IN' && session?.user) {
        if (!user || user.id !== session.user.id) {
          // Do not await this. Blocking onAuthStateChange blocks the entire GoTrue 
          // state machine and prevents the login Promise from resolving.
          loadUserProfile(session.user).catch(console.error);
        }
      } else if (event === 'PASSWORD_RECOVERY') {
        console.log("Evento PASSWORD_RECOVERY detectado");
        setViewWithHistory('update-password');
      } else if (event === 'TOKEN_REFRESHED') {
        console.log("Token refreshed successfully");
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // --- Persistence ---
  useEffect(() => {
    localStorage.setItem('athos_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('athos_recent', JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);


  const setViewWithHistory = (newView: ViewState, idOrSlug?: string) => {
    const urlMap: Record<string, string> = {
      home: '/',
      shop: '/tienda',
      events: '/eventos',
      marcas: '/marcas',
      'zona-running': '/zona-running',
      support: '/soporte',
      'size-guide': '/guia-de-tallas',
      cart: '/carrito',
      checkout: '/checkout',
      profile: '/perfil',
      auth: '/ingresar',
      'forgot-password': '/recuperar-contrasena',
      'update-password': '/actualizar-contrasena',
      admin: '/admin',
      organizer: '/organizador',
      'sponsor-event': '/patrocinar-evento',
      medalleros: '/medalleros',
    };

    let url: string;
    if (newView === 'product' && idOrSlug) url = `/tienda/producto/${idOrSlug}`;
    else if (newView === 'event-detail' && idOrSlug) url = `/eventos/${idOrSlug}`;
    else if (newView === 'event-registration' && idOrSlug) url = `/eventos/${idOrSlug}/registro`;
    else if (newView === 'event-results' && idOrSlug) url = `/eventos/${idOrSlug}/resultados`;
    else url = urlMap[newView] ?? `/${newView}`;

    if (view !== newView || idOrSlug) {
      window.history.pushState({ view: newView, id: idOrSlug }, '', url);
      _setView(newView);
      window.scrollTo(0, 0);
    }
  };

  const setView = (newView: ViewState) => {
    setViewWithHistory(newView);
  };

  const selectProduct = (idOrSlug: string) => {
    const product = products.find(p => p.id === idOrSlug || p.slug === idOrSlug);
    const routeId = product?.slug || product?.id || idOrSlug;

    setSelectedProductId(routeId);
    setViewWithHistory('product', routeId);

    if (product) {
      setRecentlyViewed(prev => {
        const filtered = prev.filter(p => p.id !== product.id);
        return [product, ...filtered].slice(0, 4); // Keep only the first 4
      });
    }
  };

  const login = async (email: string, password?: string) => {
    if (!password) {
      alert("Se requiere contraseña");
      return;
    }

    try {
      console.log("Iniciando sesión con:", email);
      showNotification("Conectando con el servidor...");

      setIsLoading(true);

      // Wrapper with explicit timeout in case Supabase network hangs
      const loginPromise = supabase.auth.signInWithPassword({
        email,
        password
      });

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Tiempo de espera agotado. Verifica tu conexión e intenta nuevamente.")), 10000)
      );

      const { data, error } = await Promise.race([loginPromise, timeoutPromise]) as any;

      if (error) {
        console.error("Error Login:", error.message);

        // If it was a timeout, it means the Supabase SDK is stuck. 
        // The most reliable way to unstick it is a full page reload.
        if (error.message.includes("Tiempo de espera agotado")) {
          showNotification("Reconectando sesión...");
          setTimeout(() => {
            window.location.reload();
          }, 1000);
          return;
        }

        showNotification(error.message === "Invalid login credentials" ? "Credenciales incorrectas" : error.message);
      } else if (data.session) {
        console.log("Login exitoso en Login Function. Delegando carga de perfil al ON_AUTH_STATE_CHANGE...");

        // We set a placeholder immediately so the UI responds
        const sessionUser = data.session.user;
        setUser({
          id: sessionUser.id,
          email: sessionUser.email || '',
          name: sessionUser.user_metadata?.name || 'Cargando...',
          role: 'user',
          avatar: sessionUser.user_metadata?.avatar_url,
          wishlist: [],
          coupons: [],
          favoriteEvents: []
        });

        // 2. NAVIGATE IMMEDIATELY
        setViewWithHistory('home');
        showNotification("¡Bienvenido de nuevo!");

        // Profile loading is handled by the onAuthStateChange listener on SIGNED_IN event.
      } else if (data.user && !data.session) {
        // Email not confirmed case
        console.warn("Usuario identificado pero sin sesión (Email no confirmado).");
        alert("Por favor confirma tu correo electrónico para iniciar sesión.");
        showNotification("Verifica tu correo electrónico.");
      } else {
        console.error("Estado desconocido post-login:", data);
        showNotification("Error desconocido al iniciar sesión.");
      }
    } catch (e: any) {
      console.error("Excepción en login:", e);
      // Show actual error message to user
      showNotification(e.message || "Error desconocido al iniciar sesión.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadUserProfile = async (authUser: any) => {
    try {
      console.log("Cargando perfil para:", authUser.email);
      // Fetch detailed profile with a strict timeout to prevent infinite hangs on second login
      const profilePromise = supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      const profileTimeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Timeout cargando perfil")), 5000)
      );

      const { data: profile, error } = await Promise.race([profilePromise, profileTimeout]) as any;

      if (profile) {
        console.log("Perfil encontrado en DB");
        const profileEmail = profile.email || authUser.email || '';
        setUser({
          id: profile.id,
          email: profileEmail,
          name: profile.name,
          role: ['kaieke37@gmail.com', 'eyder.ar@gmail.com'].includes(profileEmail.toLowerCase()) ? 'admin' : (profile.role || 'user'),
          avatar: profile.avatar_url,
          age: profile.age,
          location: profile.location,
          address: profile.address,
          phone: profile.phone,
          wishlist: [],
          coupons: [],
          favoriteEvents: []
        });
      } else {
        console.warn("Perfil no encontrado en DB, usando metadatos. Error:", error?.message);
        // Fallback to metadata
        const authEmail = authUser.email || '';
        setUser({
          id: authUser.id,
          email: authEmail,
          name: authUser.user_metadata?.name || 'Usuario',
          role: ['kaieke37@gmail.com', 'eyder.ar@gmail.com'].includes(authEmail.toLowerCase()) ? 'admin' : 'user',
          avatar: authUser.user_metadata?.avatar_url,
          wishlist: [],
          coupons: [],
          favoriteEvents: []
        });
      }
    } catch (e) {
      console.error("EXCEPCIÓN cargando perfil:", e);
      //CRITICAL FALLBACK: Ensure user is set even if DB fails/throws
      const fallbackEmail = authUser.email || '';
      setUser({
        id: authUser.id,
        email: fallbackEmail,
        name: authUser.user_metadata?.name || 'Usuario',
        role: ['kaieke37@gmail.com', 'eyder.ar@gmail.com'].includes(fallbackEmail.toLowerCase()) ? 'admin' : 'user',
        avatar: authUser.user_metadata?.avatar_url,
        wishlist: [],
        coupons: [],
        favoriteEvents: []
      });
    }
  };

  // After Supabase data loads, resolve selectedEventId/ProductId from the URL slug
  // This is critical for SEO: Google crawls /eventos/slug and we must display the correct event
  useEffect(() => {
    if (events.length === 0) return; // Wait for events to load
    const path = window.location.pathname;
    if (path.startsWith('/eventos/') && path.split('/').length >= 3 && path.split('/')[2]) {
      const slug = path.split('/')[2];
      if (slug && slug !== 'registro' && slug !== 'resultados') {
        const ev = events.find(e => e.id === slug || e.slug === slug);
        if (ev) {
          setSelectedEventId(ev.slug || ev.id);
        }
      }
    }
  }, [events]);

  useEffect(() => {
    if (products.length === 0) return; // Wait for products to load
    const path = window.location.pathname;
    if (path.startsWith('/tienda/producto/') && path.split('/')[3]) {
      const slug = path.split('/')[3];
      if (slug) {
        const prod = products.find(p => p.id === slug || p.slug === slug);
        if (prod) {
          setSelectedProductId(prod.slug || prod.id);
        }
      }
    }
  }, [products]);

  // Browser History Handling — supports both state object and URL parsing
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const path = window.location.pathname;

      if (event.state && event.state.view) {
        _setView(event.state.view);
        if (event.state.id) {
          if (event.state.view === 'product') setSelectedProductId(event.state.id);
          if (['event-detail', 'event-registration', 'event-results'].includes(event.state.view))
            setSelectedEventId(event.state.id);
        }
      } else {
        // Fallback: parse current URL to restore view and IDs (e.g. direct back navigation)
        if (path.startsWith('/tienda/producto/')) {
          setSelectedProductId(path.split('/')[3] || null);
          _setView('product');
        } else if (path.startsWith('/eventos/') && path.includes('/registro')) {
          setSelectedEventId(path.split('/')[2] || null);
          _setView('event-registration');
        } else if (path.startsWith('/eventos/') && path.includes('/resultados')) {
          setSelectedEventId(path.split('/')[2] || null);
          _setView('event-results');
        } else if (path.startsWith('/eventos/') && path.split('/').length >= 3 && path.split('/')[2]) {
          setSelectedEventId(path.split('/')[2] || null);
          _setView('event-detail');
        } else if (path === '/medalleros') {
          _setView('medalleros');
        } else {
          _setView('home');
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const notificationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showNotification = (msg: string | null, persistent: boolean = false) => {
    setNotification(msg);
    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current);
    }
    if (msg && !persistent) {
      notificationTimeoutRef.current = setTimeout(() => {
        setNotification(null);
      }, 4500);
    }
  };

  // --- SUPABASE ACTIONS ---



  const register = async (name: string, email: string, password?: string) => {
    if (!password) {
      alert("Contraseña requerida");
      return;
    }

    setIsLoading(true);

    try {
      console.log("Intentando registro con:", email);

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name,
            avatar_url: `https://ui-avatars.com/api/?name=${name}&background=FF4D00&color=fff`
          }
        }
      });

      console.log("Respuesta Supabase:", data, error);

      if (error) {
        console.error("Error en registro:", error);
        showNotification(error.message);
        alert("Error: " + error.message); // Force visibility
      } else {
        if (data.user && !data.session) {
          console.log("Usuario creado pero sin sesión (¿Esperando confirmación de email?)");
          alert("Cuenta creada. REVISA TU EMAIL para confirmar antes de iniciar sesión.");
        }

        // Backup: Manually create profile if session exists (Auto Confirm ON)
        if (data.session?.user) {
          console.log("Sesión activa, intentando crear perfil manual...");
          const { error: profileError } = await supabase.from('profiles').upsert({
            id: data.user!.id,
            email: email,
            name: name,
            role: 'user',
            avatar_url: `https://ui-avatars.com/api/?name=${name}&background=FF4D00&color=fff`
          });
          if (profileError) {
            console.error("Error creando perfil manual:", profileError);
            alert("Error guardando perfil: " + profileError.message);
          } else {
            console.log("Perfil creado manualmente con éxito.");
          }
        }

        showNotification("Cuenta creada. ¡Bienvenido al Club!");
        if (data.session) {
          setViewWithHistory('home');
        }
      }
    } catch (e: any) {
      console.error("Unexpected error in register:", e);
      showNotification("Error inesperado en registro");
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    // Optimistic logout to make the UI feel fast
    setUser(null);
    setCart([]);
    setViewWithHistory('home');
    showNotification("Sesión cerrada correctamente");

    // Aggressively clear localStorage tokens
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith('sb-') && key.endsWith('-auth-token')) {
        localStorage.removeItem(key);
      }
    });

    try {
      // Fire and forget server logout. Do NOT await this, as it can hang
      // if the token was just wiped from localStorage.
      supabase.auth.signOut({ scope: 'local' }).catch(() => { });
    } catch (e) {
      console.error("Error en logout:", e);
    }

    // Force strict reload to completely wipe React memory state
    setTimeout(() => {
      window.location.href = '/';
    }, 500);
  };

  const resetPassword = async (email: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/actualizar-contrasena`,
      });
      if (error) throw error;
      showNotification("Correo de recuperación enviado. Revisa tu bandeja de entrada.", true);
      setViewWithHistory('home');
    } catch (e: any) {
      console.error(e);
      showNotification(e.message || "Error al enviar el correo.", true);
    } finally {
      setIsLoading(false);
    }
  };

  const updatePassword = async (password: string) => {
    setIsLoading(true);
    try {
      const updatePromise = supabase.auth.updateUser({ password });

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Tiempo de espera agotado. Verifica tu conexión e intenta nuevamente.")), 10000)
      );

      const { data, error } = await Promise.race([updatePromise, timeoutPromise]) as any;

      if (error) throw error;

      showNotification("Contraseña actualizada exitosamente.");

      // Auto-logout so they are forced to log in with the new password
      // We use a delayed full page reload to completely wipe the recovery session 
      // from memory and state, preventing the "hanging login" bug on the next attempt.
      await supabase.auth.signOut({ scope: 'local' });

      setTimeout(() => {
        window.location.href = '/';
      }, 1500);
    } catch (e: any) {
      console.error(e);
      showNotification(e.message || "Error al actualizar contraseña.", true);
    } finally {
      setIsLoading(false);
    }
  };

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;

    // Update local state
    setUser({ ...user, ...data });

    // Update DB
    const updates: any = {};
    if (data.name !== undefined) updates.name = data.name;
    if (data.avatar !== undefined) updates.avatar_url = data.avatar;
    if (data.age !== undefined) updates.age = data.age;
    if (data.location !== undefined) updates.location = data.location;
    if (data.address !== undefined) updates.address = data.address;
    if (data.phone !== undefined) updates.phone = data.phone;

    if (Object.keys(updates).length > 0) {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id);

      if (error) console.error(error);
    }

    showNotification("Perfil actualizado");
  };

  // IMAGE UPLOADER HELPER
  const dataURItoBlob = (dataURI: string) => {
    const split = dataURI.split(',');
    const byteString = atob(split[1]);
    const mimeString = split[0].split(':')[1].split(';')[0];
    const ia = new Uint8Array(byteString.length);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ia], { type: mimeString });
  };

  const uploadProductImage = async (base64Image: string, productId: string, suffix: string = '') => {
    if (!base64Image.startsWith('data:')) return base64Image;
    try {
      const blob = dataURItoBlob(base64Image);
      const fileName = `${productId}${suffix}-${Date.now()}.jpg`;

      const uploadPromise = supabase.storage.from('product-images').upload(fileName, blob);
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("La subida de la imagen tardó demasiado (Timeout). Intenta con una foto más ligera.")), 15000)
      );

      const { data, error } = await Promise.race([uploadPromise, timeoutPromise]) as any;

      if (!error && data) {
        return supabase.storage.from('product-images').getPublicUrl(fileName).data.publicUrl;
      } else {
        console.error("Error al subir imagen Supabase:", error);
        throw new Error(error?.message || "Error desconocido en el servidor de fotos.");
      }
    } catch (e: any) {
      console.error("Excepción al subir foto:", e);
      throw new Error(e?.message || "El navegador falló al procesar la imagen.");
    }
  };

  const uploadImageArray = async (images: string[] | undefined, productId: string, suffix: string) => {
    if (!images || images.length === 0) return [];
    const uploadedUrls: string[] = [];
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      if (img.startsWith('data:')) {
        const url = await uploadProductImage(img, productId, `${suffix}-${i}`);
        uploadedUrls.push(url);
      } else {
        uploadedUrls.push(img);
      }
    }
    return uploadedUrls;
  };

  // PERSISTENT PRODUCTS
  const updateProduct = async (updatedProduct: Product) => {
    // Optimistic UI Update
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    showNotification("⏳ Guardando cambios en la nube... No cierres esta ventana.", true);

    let productToSave = { ...updatedProduct };

    try {
      let mainImg = updatedProduct.image;
      if (mainImg.startsWith('data:')) {
        mainImg = await uploadProductImage(mainImg, updatedProduct.id);
        if (mainImg.startsWith('data:')) throw new Error("Falló subida de foto principal.");
      }

      let galleryImgs = await uploadImageArray(updatedProduct.images, updatedProduct.id, '-gallery');

      // Process Variants
      let processedVariants = updatedProduct.variants ? [...updatedProduct.variants] : [];
      for (let i = 0; i < processedVariants.length; i++) {
        if (processedVariants[i].image?.startsWith('data:')) {
          processedVariants[i].image = await uploadProductImage(
            processedVariants[i].image,
            updatedProduct.id,
            `-var-${processedVariants[i].id}`
          );
          if (processedVariants[i].image.startsWith('data:')) throw new Error("Falló subida de foto de variante.");
        }
        processedVariants[i].images = await uploadImageArray(
          processedVariants[i].images,
          updatedProduct.id,
          `-var-${processedVariants[i].id}-gallery`
        );
      }

      productToSave = { ...updatedProduct, image: mainImg, images: galleryImgs, variants: processedVariants, slug: updatedProduct.slug || slugify(updatedProduct.name) };
      setProducts(prev => prev.map(p => p.id === updatedProduct.id ? productToSave : p)); // Update with real URLs

      const cleanPayload = {
        id: productToSave.id,
        slug: productToSave.slug || slugify(productToSave.name),
        name: productToSave.name || 'Sin Título',
        subtitle: productToSave.subtitle || '',
        price: productToSave.price || 0,
        category: productToSave.category || 'shoes',
        description: productToSave.description || '',
        image: productToSave.image || '',
        images: Array.isArray(productToSave.images) ? productToSave.images : [],
        tags: Array.isArray(productToSave.tags) ? productToSave.tags : [],
        variants: Array.isArray(productToSave.variants) ? productToSave.variants.map(v => ({
          id: v.id,
          colorName: v.colorName || '',
          price: v.price || 0,
          image: v.image || '',
          images: Array.isArray(v.images) ? v.images : []
        })) : [],
        stock: productToSave.stock || 0,
        sku: productToSave.sku || '',
        is_customizable: productToSave.isCustomizable || false
      };

      console.log("Enviando a BD (UPDATE):", cleanPayload);

      const { error } = await supabase.from('products').upsert(cleanPayload);

      if (error) throw error;
      showNotification("Producto actualizado exitosamente");

    } catch (e: any) {
      console.error("Excepción actualizando producto:", e);
      showNotification("Error crítico: " + (e?.message || "No se pudo actualizar"));
    }
  };

  const addProduct = async (newProduct: Product) => {
    // Optimistic UI Update
    setProducts(prev => [...prev, newProduct]);
    showNotification("⏳ Subiendo producto y fotos... No cierres esta ventana.", true);

    let productToSave = { ...newProduct };

    try {
      let mainImg = newProduct.image;
      if (mainImg.startsWith('data:')) {
        mainImg = await uploadProductImage(mainImg, newProduct.id);
        if (mainImg.startsWith('data:')) throw new Error("Falló subida de foto principal.");
      }

      let galleryImgs = await uploadImageArray(newProduct.images, newProduct.id, '-gallery');

      // Process Variants
      let processedVariants = newProduct.variants ? [...newProduct.variants] : [];
      for (let i = 0; i < processedVariants.length; i++) {
        if (processedVariants[i].image?.startsWith('data:')) {
          processedVariants[i].image = await uploadProductImage(
            processedVariants[i].image,
            newProduct.id,
            `-var-${processedVariants[i].id}`
          );
          if (processedVariants[i].image.startsWith('data:')) throw new Error("Falló subida de foto de variante.");
        }
        processedVariants[i].images = await uploadImageArray(
          processedVariants[i].images,
          newProduct.id,
          `-var-${processedVariants[i].id}-gallery`
        );
      }

      productToSave = { ...newProduct, image: mainImg, images: galleryImgs, variants: processedVariants, slug: newProduct.slug || slugify(newProduct.name) };
      setProducts(prev => prev.map(p => p.id === newProduct.id ? productToSave : p)); // Update with real URLs

      const cleanPayload = {
        id: productToSave.id,
        slug: productToSave.slug || slugify(productToSave.name),
        name: productToSave.name || 'Sin Título',
        subtitle: productToSave.subtitle || '',
        price: productToSave.price || 0,
        category: productToSave.category || 'shoes',
        description: productToSave.description || '',
        image: productToSave.image || '',
        images: Array.isArray(productToSave.images) ? productToSave.images : [],
        tags: Array.isArray(productToSave.tags) ? productToSave.tags : [],
        variants: Array.isArray(productToSave.variants) ? productToSave.variants.map(v => ({
          id: v.id,
          colorName: v.colorName || '',
          price: v.price || 0,
          image: v.image || '',
          images: Array.isArray(v.images) ? v.images : []
        })) : [],
        stock: productToSave.stock || 0,
        sku: productToSave.sku || '',
        is_customizable: productToSave.isCustomizable || false
      };

      console.log("Enviando a BD (INSERT):", cleanPayload);

      const { error } = await supabase.from('products').insert(cleanPayload);

      if (error) throw error;
      showNotification("Producto guardado permanente");

    } catch (e: any) {
      console.error("Excepción insertando producto:", e);
      showNotification("Error crítico al crear: " + (e?.message || "Desconocido"));
    }
  };

  const deleteProduct = async (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    await supabase.from('products').delete().eq('id', id);
    showNotification("Producto eliminado");
  };

  // REVIEWS: INSERT INTO SUPABASE
  const addReview = async (productId: string, review: Review) => {
    if (!user) return;

    // 1. Upload Image if present (Base64 -> Blob -> Storage)
    let imageUrl = null;
    if (review.image && review.image.startsWith('data:')) {
      try {
        const blob = dataURItoBlob(review.image);
        const fileName = `${Date.now()}-${productId}.jpg`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('review-images')
          .upload(fileName, blob);

        if (!uploadError && uploadData) {
          const { data: { publicUrl } } = supabase.storage
            .from('review-images')
            .getPublicUrl(fileName);
          imageUrl = publicUrl;
        } else {
          console.error("Supabase Storage Error:", uploadError);
          throw uploadError;
        }
      } catch (e) {
        console.error("Error uploading review image", e);
        showNotification("Hubo un problema subiendo tu foto, intenta sin ella o con una más ligera.");
        return; // Stop review submission if photo upload explicitly failed
      }
    }

    // 2. Insert Review to DB
    const { error } = await supabase.from('reviews').insert({
      product_id: productId,
      user_id: user.id,
      user_name: user.name,
      user_avatar: user.avatar,
      rating: review.rating,
      comment: review.comment,
      image_url: imageUrl || review.image
    });

    if (error) {
      showNotification("Error al guardar reseña");
      console.error(error);
      return;
    }

    showNotification("¡Reseña publicada!");
    await fetchReviews(); // Refresh
  };

  const addEventReview = async (eventId: string, review: Review) => {
    if (!user) return;

    // 1. Upload Image if present (Base64 -> Blob -> Storage)
    let imageUrl = null;
    if (review.image && review.image.startsWith('data:')) {
      try {
        const blob = dataURItoBlob(review.image);
        const fileName = `${Date.now()}-${eventId}.jpg`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('review-images')
          .upload(fileName, blob);

        if (!uploadError && uploadData) {
          const { data: { publicUrl } } = supabase.storage
            .from('review-images')
            .getPublicUrl(fileName);
          imageUrl = publicUrl;
        } else {
          console.error("Supabase Storage Error:", uploadError);
          throw uploadError;
        }
      } catch (e) {
        console.error("Error uploading event review image", e);
        showNotification("Hubo un problema subiendo tu foto, intenta sin ella o con una más ligera.");
        return; // Stop review submission if photo upload explicitly failed
      }
    }

    // 2. Insert Review to DB
    const { error } = await supabase.from('reviews').insert({
      event_id: eventId,
      product_id: null, // Ensure product_id is null for event reviews
      user_id: user.id,
      user_name: user.name,
      user_avatar: user.avatar,
      rating: review.rating,
      comment: review.comment,
      image_url: imageUrl || review.image
    });

    if (error) {
      showNotification("Error al guardar reseña del evento");
      console.error(error);
      return;
    }

    showNotification("¡Reseña del evento publicada!");
    await fetchReviews(); // Refresh
  };

  const addToCart = (product: Product, size?: string, customization?: CustomizationOptions) => {
    const newItem: CartItem = {
      cartId: Math.random().toString(36).substr(2, 9),
      product,
      quantity: 1,
      size,
      customization
    };
    setCart([...cart, newItem]);
    showNotification("Agregado al Carrito");
  };

  const removeFromCart = (cartId: string) => {
    setCart(prev => prev.filter(item => item.cartId !== cartId));
  };

  const updateCartItemQuantity = (cartId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartId);
      return;
    }
    setCart(prev => prev.map(item => item.cartId === cartId ? { ...item, quantity } : item));
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleWishlist = (productId: string) => {
    if (!user) {
      setViewWithHistory('auth');
      return;
    }
    const exists = user.wishlist.includes(productId);
    const newWishlist = exists
      ? user.wishlist.filter(id => id !== productId)
      : [...user.wishlist, productId];

    setUser({ ...user, wishlist: newWishlist });
    showNotification(exists ? "Eliminado de Deseos" : "Agregado a Deseos");
  };

  const toggleEventFavorite = (eventId: string) => {
    if (!user) {
      setViewWithHistory('auth');
      return;
    }
    const currentFavorites = user.favoriteEvents || [];
    const exists = currentFavorites.includes(eventId);
    const newFavorites = exists
      ? currentFavorites.filter(id => id !== eventId)
      : [...currentFavorites, eventId];

    setUser({ ...user, favoriteEvents: newFavorites });
    showNotification(exists ? "Evento eliminado de Favoritos" : "Evento guardado en Favoritos");
  };

  const shareWishlist = () => {
    const dummyLink = `https://athos.co/wishlist/${user?.id || 'guest'}`;
    navigator.clipboard.writeText(dummyLink);
    showNotification("Enlace copiado al portapapeles");
  };

  const selectEvent = (idOrSlug: string) => {
    const ev = events.find(e => e.id === idOrSlug || e.slug === idOrSlug);
    const routeId = ev?.slug || ev?.id || idOrSlug;

    setSelectedEventId(routeId);
    setViewWithHistory('event-detail', routeId);
  };

  const addEvent = async (event: Event) => {
    try {
      showNotification("⏳ Subiendo evento... No cierres esta ventana.", true);
      let mainImg = event.image;
      if (mainImg?.startsWith('data:')) {
        mainImg = await uploadProductImage(mainImg, event.id, '-event');
      }

      let galleryImgs = await uploadImageArray(event.gallery, event.id, '-event-gallery');

      const eventToSave = { ...event, image: mainImg, gallery: galleryImgs, slug: event.slug || slugify(event.title) };

      const cleanPayload = {
        title: eventToSave.title,
        slug: eventToSave.slug || slugify(eventToSave.title),
        date: eventToSave.date,
        location: eventToSave.location,
        city: eventToSave.city,
        description: eventToSave.description,
        distances: eventToSave.distances,
        image: eventToSave.image,
        gallery: Array.isArray(eventToSave.gallery) ? eventToSave.gallery : [],
        status: eventToSave.status,
        is_featured: eventToSave.isFeatured,
        max_participants: eventToSave.maxParticipants,
        current_participants: eventToSave.currentParticipants,
        organizer_id: eventToSave.organizerId,
        photos_link: eventToSave.photosLink,
        price: eventToSave.price,
        duration: eventToSave.duration,
        gradient_colors: eventToSave.gradientColors,
        external_url: eventToSave.externalUrl,
        reward: eventToSave.reward,
        days_left: eventToSave.daysLeft,
        participants: eventToSave.participants,
        difficulty: eventToSave.difficulty,
        type: eventToSave.type
      };

      const { data, error } = await supabase.from('events').insert(cleanPayload).select().single();
      if (error) throw error;

      setEvents(prev => [...prev, { ...eventToSave, id: data.id, slug: data.slug || eventToSave.slug }]);
      showNotification("Evento creado exitosamente");
    } catch (e: any) {
      console.error("Error creating event:", e);
      showNotification("Error: No se pudo crear el evento en la nube.");
    }
  };

  const updateEvent = async (updatedEvent: Event) => {
    try {
      showNotification("⏳ Actualizando evento... No cierres esta ventana.", true);
      let mainImg = updatedEvent.image;
      if (mainImg?.startsWith('data:')) {
        mainImg = await uploadProductImage(mainImg, updatedEvent.id, '-event');
      }

      let galleryImgs = await uploadImageArray(updatedEvent.gallery, updatedEvent.id, '-event-gallery');

      const eventToSave = { ...updatedEvent, image: mainImg, gallery: galleryImgs, slug: updatedEvent.slug || slugify(updatedEvent.title) };

      const cleanPayload = {
        title: eventToSave.title,
        slug: eventToSave.slug || slugify(eventToSave.title),
        date: eventToSave.date,
        location: eventToSave.location,
        city: eventToSave.city,
        description: eventToSave.description,
        distances: eventToSave.distances,
        image: eventToSave.image,
        gallery: Array.isArray(eventToSave.gallery) ? eventToSave.gallery : [],
        status: eventToSave.status,
        is_featured: eventToSave.isFeatured,
        max_participants: eventToSave.maxParticipants,
        current_participants: eventToSave.currentParticipants,
        organizer_id: eventToSave.organizerId,
        photos_link: eventToSave.photosLink,
        price: eventToSave.price,
        duration: eventToSave.duration,
        gradient_colors: eventToSave.gradientColors,
        external_url: eventToSave.externalUrl,
        reward: eventToSave.reward,
        days_left: eventToSave.daysLeft,
        participants: eventToSave.participants,
        difficulty: eventToSave.difficulty,
        type: eventToSave.type
      };

      // Ensure we have an ID for updating
      if (eventToSave.id.startsWith('e') && isNaN(Number(eventToSave.id.replace('e', '')))) {
        // Fallback if it's a mock event being updated
        const { error } = await supabase.from('events').update(cleanPayload).eq('id', eventToSave.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('events').update(cleanPayload).eq('id', eventToSave.id);
        if (error) throw error;
      }

      setEvents(prev => prev.map(e => e.id === eventToSave.id ? eventToSave : e));
      showNotification("Evento actualizado exitosamente");
    } catch (e: any) {
      console.error("Error updating event:", e);
      showNotification("Error: No se pudo actualizar el evento.");
    }
  };

  const deleteEvent = async (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    await supabase.from('events').delete().eq('id', id);
    showNotification("Evento eliminado");
  };

  const addBanner = async (banner: HeroBanner) => {
    try {
      let mainImg = banner.image;
      if (mainImg?.startsWith('data:')) {
        mainImg = await uploadProductImage(mainImg, banner.id, '-banner');
      }
      const bannerToSave = { ...banner, image: mainImg };

      const cleanPayload = {
        title: bannerToSave.title,
        subtitle: bannerToSave.subtitle,
        description: bannerToSave.description,
        button_text: bannerToSave.buttonText,
        image: bannerToSave.image,
        gradient_colors: bannerToSave.gradientColors,
        is_active: bannerToSave.isActive,
        link: bannerToSave.link
      };

      const { data, error } = await supabase.from('banners').insert(cleanPayload).select().single();
      if (error) throw error;

      setBanners(prev => [...prev, { ...bannerToSave, id: data.id }]);
      showNotification("Encabezado creado exitosamente");
    } catch (e: any) {
      console.error("Error creating banner:", e);
      showNotification("Error: No se pudo crear el encabezado.");
    }
  };

  const updateBanner = async (banner: HeroBanner) => {
    try {
      let mainImg = banner.image;
      if (mainImg?.startsWith('data:')) {
        mainImg = await uploadProductImage(mainImg, banner.id, '-banner');
      }
      const bannerToSave = { ...banner, image: mainImg };

      const cleanPayload = {
        title: bannerToSave.title,
        subtitle: bannerToSave.subtitle,
        description: bannerToSave.description,
        button_text: bannerToSave.buttonText,
        image: bannerToSave.image,
        gradient_colors: bannerToSave.gradientColors,
        is_active: bannerToSave.isActive,
        link: bannerToSave.link
      };

      const { error } = await supabase.from('banners').update(cleanPayload).eq('id', banner.id);
      if (error) throw error;

      setBanners(prev => prev.map(b => b.id === banner.id ? bannerToSave : b));
      showNotification("Encabezado actualizado exitosamente");
    } catch (e: any) {
      console.error("Error updating banner:", e);
      showNotification("Error: No se pudo actualizar el encabezado.");
    }
  };

  const deleteBanner = async (id: string) => {
    setBanners(prev => prev.filter(b => b.id !== id));
    await supabase.from('banners').delete().eq('id', id);
    showNotification("Encabezado eliminado");
  };

  const registerForEvent = (registration: EventRegistration) => {
    setRegistrations(prev => [...prev, registration]);
    // update user history logic would go here if backend supported
    showNotification("Inscripción confirmada. ¡Nos vemos en la meta!");
  };

  const joinChallenge = (id: string) => {
    if (!user) {
      setViewWithHistory('auth');
      return;
    }
    setUser(prev => prev ? ({ ...prev, activeChallengeId: id }) : null);
    showNotification("¡Te uniste al reto!");
  };

  const checkout = () => {
    if (!user) {
      setViewWithHistory('auth');
      showNotification("Inicia sesión para comprar");
      return;
    }
    setViewWithHistory('checkout');
    window.scrollTo(0, 0);
  };

  const confirmOrder = (proofUrl?: string | null) => {
    console.log("Order Confirmed. Proof:", proofUrl);
    setCart([]);
    showNotification("Orden recibida. Te contactaremos pronto.");
  };

  const repairBrokenSlugs = async () => {
    try {
      console.log("Iniciando reparación de slugs...");
      
      // Repair Events
      const { data: dbEvents } = await supabase.from('events').select('id, title, slug');
      if (dbEvents) {
        for (const event of dbEvents) {
          const expectedSlug = slugify(event.title);
          if (event.slug !== expectedSlug) {
            console.log(`Reparando slug de evento: "${event.title}" -> ${expectedSlug}`);
            await supabase.from('events').update({ slug: expectedSlug }).eq('id', event.id);
          }
        }
      }

      // Repair Products
      const { data: dbProducts } = await supabase.from('products').select('id, name, slug');
      if (dbProducts) {
        for (const product of dbProducts) {
          const expectedSlug = slugify(product.name);
          if (product.slug !== expectedSlug) {
            console.log(`Reparando slug de producto: "${product.name}" -> ${expectedSlug}`);
            await supabase.from('products').update({ slug: expectedSlug }).eq('id', product.id);
          }
        }
      }
      
      console.log("Reparación de slugs completada.");
    } catch (e) {
      console.error("Error en reparación de slugs:", e);
    }
  };

  return (
    <AppContext.Provider value={{
      user,
      products,
      cart,
      recentlyViewed,
      view,
      isLoading,
      selectedProductId,
      selectedEventId,
      events,
      registrations,
      results,
      notification,
      searchQuery,
      setSearchQuery,
      activeCategory,
      setActiveCategory,
      setView: setViewWithHistory,
      selectProduct,
      addToCart,
      removeFromCart,
      updateCartItemQuantity,
      clearCart,
      selectEvent,
      addEvent,
      banners,
      addBanner,
      updateBanner,
      deleteBanner,
      updateEvent,
      deleteEvent,
      registerForEvent,
      joinChallenge,
      checkout,
      confirmOrder,
      showNotification,
      login,
      register,
      logout,
      resetPassword,
      updatePassword,
      updateUserProfile,
      updateProduct,
      addProduct,
      deleteProduct,
      addReview,
      addEventReview,
      toggleWishlist,
      shareWishlist,
      toggleEventFavorite,
      repairBrokenSlugs
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
