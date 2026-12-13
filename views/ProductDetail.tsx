
import React, { useState, useRef } from 'react';
import { useApp } from '../context';
import { ArrowLeft, ChevronLeft, ChevronRight, Star, Heart, Minus, Plus, Share2, RefreshCw, Camera, Upload, X, User, StarHalf, Smartphone, Facebook, Twitter, Link as LinkIcon, Instagram, Send, MessageCircle, Music2, Gamepad2, Truck, ShieldCheck } from 'lucide-react';
import { CustomizationOptions, Review, ProductVariant } from '../types';
import { Breadcrumbs, StockIndicator } from '../components/Shared';

export const ProductDetail = () => {
    const { selectedProductId, setView, addToCart, products, user, toggleWishlist, showNotification, addReview } = useApp();

    const product = products.find(p => p.id === selectedProductId || p.slug === selectedProductId);

    const [quantity, setQuantity] = useState(1);
    const [activeSize, setActiveSize] = useState<string | null>(null);
    const [activeVariant, setActiveVariant] = useState<ProductVariant | null>(null);
    const [activeGalleryImage, setActiveGalleryImage] = useState<string | null>(null);
    const [selectedGender, setSelectedGender] = useState<'Hombre' | 'Mujer' | 'Niños'>('Hombre');
    const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

    const [showReviewForm, setShowReviewForm] = useState(false);
    const [newReviewRating, setNewReviewRating] = useState(0);
    const [newReviewComment, setNewReviewComment] = useState('');
    const [newReviewImage, setNewReviewImage] = useState<string | null>(null);
    const [hoverRating, setHoverRating] = useState(0);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isFullScreenImage, setIsFullScreenImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Reset size selection when changing products
    React.useEffect(() => {
        setActiveSize(null);
        setSelectedGender('Hombre');
    }, [selectedProductId]);

    // Shoe sizes by gender (standard Colombia)
    const SHOE_SIZES = {
        'Hombre': ['38', '39', '40', '41', '42', '43', '44', '45'],
        'Mujer':  ['35', '36', '37', '38', '39', '40', '41'],
        'Niños':  ['28', '29', '30', '31', '32', '33', '34', '35']
    };

    const APPAREL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

    // Helper functions to support both English (from mocks) and Spanish (from Admin/DB)
    const isShoeCategory = (cat: string) =>
        ['shoes', 'calzado', 'zapatos', 'footwear', 'zapatillas', 'tenis'].includes((cat || '').toLowerCase());

    const isApparelCategory = (cat: string) =>
        ['apparel', 'ropa', 'clothing', 'camisetas', 'pantalones', 'chaquetas', 'shorts', 'conjuntos'].includes((cat || '').toLowerCase());

    if (!product) return <div>Producto no encontrado</div>;

    const isWishlisted = user?.wishlist.includes(product.id);

    const handleAddToCart = () => {
        const needsSize = isShoeCategory(product.category) || isApparelCategory(product.category);

        if (!activeSize && needsSize) {
            alert('¡Espera! Por favor selecciona una talla antes de agregar el producto al carrito.');
            showNotification('Por favor selecciona una talla');
            return;
        }

        // Format size nicely for Colombian customers
        let finalSize = 'Única';
        if (activeSize) {
            if (isShoeCategory(product.category)) {
                finalSize = `EU ${activeSize} (${selectedGender})`;
            } else if (isApparelCategory(product.category)) {
                finalSize = activeSize; // Clean: XS, S, M, L, XL, XXL
            } else {
                finalSize = activeSize;
            }
        }

        const productToCart = activeVariant
            ? { ...product, price: activeVariant.price, image: activeVariant.image }
            : product;

        for (let i = 0; i < quantity; i++) {
            addToCart(productToCart, finalSize);
        }
    };

    const handleShareClick = async () => {
        const shareData = {
            title: `ATHOS - ${product.name}`,
            text: `¡Mira esto! ${product.name} en ATHOS`,
            url: window.location.href
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (err) {
                setIsShareModalOpen(true);
            }
        } else {
            setIsShareModalOpen(true);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(window.location.href);
        showNotification('Enlace copiado al portapapeles');
        setIsShareModalOpen(false);
    };

    // --- REVIEW LOGIC ---
    const handleStarClick = (e: React.MouseEvent<HTMLButtonElement>, index: number) => {
        setNewReviewRating(index + 1);
    };

    const handleStarHover = (e: React.MouseEvent<HTMLButtonElement>, index: number) => {
        setHoverRating(index + 1);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = (event) => {
                const img = new window.Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const MAX_WIDTH = 1000;
                    const MAX_HEIGHT = 1000;
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > MAX_WIDTH) {
                            height *= MAX_WIDTH / width;
                            width = MAX_WIDTH;
                        }
                    } else {
                        if (height > MAX_HEIGHT) {
                            width *= MAX_HEIGHT / height;
                            height = MAX_HEIGHT;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, width, height);

                    // Uploads as JPEG at 80% quality
                    const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
                    setNewReviewImage(compressedDataUrl);
                };
                img.src = event.target?.result as string;
            };
            reader.readAsDataURL(file);
        }
    };

    const submitReview = () => {
        if (!user) {
            showNotification('Debes iniciar sesión para comentar.');
            setView('auth');
            return;
        }
        if (newReviewRating === 0) {
            showNotification('Por favor califica con estrellas.');
            return;
        }
        if (!newReviewComment.trim()) {
            showNotification('Por favor escribe un comentario.');
            return;
        }

        const review: Review = {
            id: Math.random().toString(36).substr(2, 9),
            userId: user.id,
            userName: user.name,
            userAvatar: user.avatar,
            rating: newReviewRating,
            comment: newReviewComment,
            date: new Date().toLocaleDateString(),
            image: newReviewImage || undefined
        };

        addReview(product.id, review);
        setShowReviewForm(false);
        setNewReviewRating(0);
        setNewReviewComment('');
        setNewReviewImage(null);
    };

    const renderStars = (rating: number, size = 16) => {
        return (
            <div className="flex gap-0.5">
                {[0, 1, 2, 3, 4].map((i) => {
                    const full = rating >= i + 1;
                    const half = rating >= i + 0.5 && rating < i + 1;
                    return (
                        <div key={i} className="relative">
                            <Star size={size} className={full ? "fill-athos-orange text-athos-orange" : "text-gray-300"} />
                            {half && (
                                <div className="absolute top-0 left-0 overflow-hidden w-[50%]">
                                    <Star size={size} className="fill-athos-orange text-athos-orange" />
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        );
    };

    const allProductImages = [
        activeVariant ? activeVariant.image : product.image,
        ...((activeVariant ? activeVariant.images : product.images) || [])
    ];

    const fullScreenImageIndex = isFullScreenImage ? allProductImages.indexOf(isFullScreenImage) : -1;

    const handleNextImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (fullScreenImageIndex !== -1) {
            const nextIndex = (fullScreenImageIndex + 1) % allProductImages.length;
            setIsFullScreenImage(allProductImages[nextIndex]);
            setActiveGalleryImage(allProductImages[nextIndex]);
        }
    };

    const handlePrevImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (fullScreenImageIndex !== -1) {
            const prevIndex = (fullScreenImageIndex - 1 + allProductImages.length) % allProductImages.length;
            setIsFullScreenImage(allProductImages[prevIndex]);
            setActiveGalleryImage(allProductImages[prevIndex]);
        }
    };

    return (
        <div className="bg-transparent min-h-screen relative animate-fade-in">

            {/* FULLSCREEN IMAGE MODAL */}
            {isFullScreenImage && (
                <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 md:p-10 animate-fade-in" onClick={() => setIsFullScreenImage(null)}>
                    <button
                        className="absolute top-6 right-6 text-white bg-white/10 p-3 rounded-full hover:bg-white/20 transition-colors z-[110]"
                        onClick={() => setIsFullScreenImage(null)}
                    >
                        <X size={24} />
                    </button>

                    {/* Navigation Arrows */}
                    {fullScreenImageIndex !== -1 && allProductImages.length > 1 && (
                        <>
                            <button
                                className="absolute left-4 md:left-10 top-1/2 -translate-y-1/2 text-white bg-white/10 p-3 rounded-full hover:bg-white/20 transition-colors z-[110]"
                                onClick={handlePrevImage}
                            >
                                <ChevronLeft size={32} />
                            </button>
                            <button
                                className="absolute right-4 md:right-10 top-1/2 -translate-y-1/2 text-white bg-white/10 p-3 rounded-full hover:bg-white/20 transition-colors z-[110]"
                                onClick={handleNextImage}
                            >
                                <ChevronRight size={32} />
                            </button>
                        </>
                    )}

                    <img
                        src={isFullScreenImage}
                        className="max-w-full max-h-full object-contain drop-shadow-2xl cursor-zoom-out z-[105]"
                        alt="Visor de imagen"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsFullScreenImage(null);
                        }}
                    />
                </div>
            )}

            <div className="pt-6 md:pt-10 px-6 max-w-[1400px] mx-auto">
                <Breadcrumbs items={[
                    { label: 'Inicio', action: () => setView('home') },
                    { label: 'Tienda', action: () => setView('shop') },
                    { label: product.name }
                ]} />
            </div>

            <div className="pt-4 md:pt-10 pb-10 px-6 max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-start border-b border-gray-100 mb-12">

                {/* IMAGE SECTION */}
                <div className="relative flex flex-col items-center py-4">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-gray-100 rounded-full blur-[80px] opacity-60 pointer-events-none"></div>
                    <img
                        src={activeGalleryImage || (activeVariant ? activeVariant.image : product.image)}
                        className="w-full max-w-[350px] md:max-w-[500px] object-contain mix-blend-multiply drop-shadow-2xl z-10 transition-transform duration-300 mb-8 cursor-zoom-in"
                        alt={product.name}
                        onClick={() => setIsFullScreenImage(activeGalleryImage || (activeVariant ? activeVariant.image : product.image))}
                        title="Ver en pantalla completa"
                    />

                    {/* Thumbnail Gallery Carousel */}
                    <div className="flex flex-wrap gap-3 max-w-full px-4 z-20 pb-2">
                        {/* Always show main cover as first thumb */}
                        <button
                            onClick={() => setActiveGalleryImage(activeVariant ? activeVariant.image : product.image)}
                            className={`relative w-16 h-16 rounded-xl flex-shrink-0 bg-white overflow-hidden transition-all ${(!activeGalleryImage || activeGalleryImage === (activeVariant ? activeVariant.image : product.image)) ? 'border-none ring-2 ring-athos-orange ring-offset-2 shadow-md' : 'border border-gray-200 hover:border-gray-300'}`}
                        >
                            <img src={activeVariant ? activeVariant.image : product.image} className="w-full h-full object-cover mix-blend-multiply" />
                        </button>

                        {/* Map over the respective array */}
                        {(activeVariant ? activeVariant.images : product.images)?.map((img, idx) => (
                            <button
                                key={idx}
                                onClick={() => setActiveGalleryImage(img)}
                                className={`relative w-16 h-16 rounded-xl flex-shrink-0 bg-white overflow-hidden transition-all ${activeGalleryImage === img ? 'border-none ring-2 ring-athos-orange ring-offset-2 shadow-md' : 'border border-gray-200 hover:border-gray-300'}`}
                            >
                                <img src={img} className="w-full h-full object-cover mix-blend-multiply" />
                            </button>
                        ))}
                    </div>
                </div>

                {/* INFO SECTION */}
                <div className="flex flex-col h-full justify-center pt-4">
                    <div className="mb-6 flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl md:text-5xl font-black italic text-athos-black uppercase leading-none mb-2">{product.name}</h1>
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-wide">
                                {product.category}
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={handleShareClick}
                                className="p-3 bg-white border border-gray-100 rounded-full shadow-sm hover:bg-gray-50 transition-colors text-athos-black"
                            >
                                <Share2 size={24} />
                            </button>
                            <button
                                onClick={() => toggleWishlist(product.id)}
                                className="p-3 bg-white border border-gray-100 rounded-full shadow-sm hover:bg-gray-50 transition-colors"
                            >
                                <Heart size={24} fill={isWishlisted ? "red" : "none"} className={isWishlisted ? "text-red-500" : "text-black"} />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 mb-6 bg-gray-50 w-fit px-3 py-1.5 rounded-lg">
                        {renderStars(product.rating, 18)}
                        {product.rating > 0 ? (
                            <>
                                <span className="text-sm font-bold text-athos-black">{product.rating}</span>
                                <span className="text-xs text-gray-400 font-medium border-l border-gray-300 pl-3">({product.reviewsCount} reseñas)</span>
                            </>
                        ) : (
                            <span className="text-xs text-gray-400 font-medium">Sé el primero en opinar</span>
                        )}
                    </div>

                    {/* Stock & Shipping Info */}
                    <div className="flex items-center gap-4 mb-6 text-xs text-gray-500 font-medium">
                        <StockIndicator stock={product.stock} />
                        <span className="flex items-center gap-1"><Truck size={12} /> Envío gratis desde $120.000</span>
                        <span className="flex items-center gap-1"><ShieldCheck size={12} /> Garantía 30 días</span>
                    </div>

                    {/* Expandable Description */}
                    <div className="mb-8 max-w-md">
                        <div className={`relative overflow-hidden transition-all duration-300 ${isDescriptionExpanded ? 'max-h-[1000px]' : 'max-h-24'}`}>
                            <p className="text-gray-500 text-sm leading-relaxed font-medium whitespace-pre-wrap">
                                {product.description}
                            </p>
                            {!isDescriptionExpanded && (
                                <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-bg-athos-bg to-transparent pointer-events-none" />
                            )}
                        </div>
                        <button
                            onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                            className="text-xs font-bold text-athos-orange hover:text-orange-600 mt-2 flex items-center gap-1 uppercase tracking-wide transition-colors"
                        >
                            {isDescriptionExpanded ? 'Ver Menos' : 'Ver Más'}
                            {isDescriptionExpanded ? <ChevronLeft size={14} className="rotate-90" /> : <ChevronRight size={14} className="rotate-90" />}
                        </button>
                    </div>

                    {/* COLOR & SIZE SELECTOR */}
                    <div className="space-y-6 mb-8">
                        {product.variants && product.variants.length > 0 && (
                            <div className="flex flex-col gap-3">
                                <span className="font-bold text-athos-black text-sm uppercase">Color: <span className="text-gray-500 ml-1">{activeVariant ? activeVariant.colorName : 'Original'}</span></span>
                                <div className="flex flex-wrap gap-4 pb-2">
                                    {/* Main Color Option */}
                                    <button
                                        onClick={() => { setActiveVariant(null); setActiveGalleryImage(null); }}
                                        className={`relative w-16 h-16 rounded-2xl flex-shrink-0 overflow-hidden border-2 transition-all ${!activeVariant ? 'border-athos-orange shadow-md' : 'border-gray-200 hover:border-gray-300'}`}
                                        title="Original"
                                    >
                                        <img src={product.image} className="w-full h-full object-cover mix-blend-multiply" alt="Main Color" />
                                    </button>

                                    {/* Dynamic Variant Options */}
                                    {product.variants.map((v) => (
                                        <button
                                            key={v.id}
                                            onClick={() => { setActiveVariant(v); setActiveGalleryImage(null); }}
                                            className={`relative w-16 h-16 rounded-2xl flex-shrink-0 overflow-hidden border-2 transition-all ${activeVariant?.id === v.id ? 'border-athos-orange shadow-md' : 'border-gray-200 hover:border-gray-300'}`}
                                            title={v.colorName}
                                        >
                                            <img src={v.image} className="w-full h-full object-cover mix-blend-multiply" alt={v.colorName} />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* SIZE SELECTOR - Category aware for Colombian market */}
                        {(isShoeCategory(product.category) || isApparelCategory(product.category)) && (
                            <div className="flex flex-col gap-3">
                                {/* Header with link to size guide */}
                                <div className="flex items-center justify-between">
                                    <span className="font-bold text-athos-black text-sm uppercase">
                                        Talla {isShoeCategory(product.category) ? '(EU - Estándar Colombia)' : ''}
                                    </span>
                                    <button
                                        onClick={() => setView('size-guide')}
                                        className="text-xs font-bold text-athos-orange hover:underline"
                                    >
                                        Guía de tallas →
                                    </button>
                                </div>

                                {/* SHOES: Gender + EU numeric sizes (standard in Colombia) */}
                                {isShoeCategory(product.category) && (
                                    <>
                                        <div className="flex gap-4 border-b border-gray-100 pb-2">
                                            <button onClick={() => { setSelectedGender('Hombre'); setActiveSize(null); }} className={`text-xs font-bold uppercase ${selectedGender === 'Hombre' ? 'text-athos-black' : 'text-gray-400 hover:text-gray-600'}`}>Hombre</button>
                                            <button onClick={() => { setSelectedGender('Mujer'); setActiveSize(null); }} className={`text-xs font-bold uppercase ${selectedGender === 'Mujer' ? 'text-athos-black' : 'text-gray-400 hover:text-gray-600'}`}>Mujer</button>
                                            <button onClick={() => { setSelectedGender('Niños'); setActiveSize(null); }} className={`text-xs font-bold uppercase ${selectedGender === 'Niños' ? 'text-athos-black' : 'text-gray-400 hover:text-gray-600'}`}>Niños</button>
                                        </div>
                                        <div className="flex flex-wrap gap-2 py-2">
                                            {SHOE_SIZES[selectedGender].map((size) => (
                                                <button
                                                    key={size}
                                                    onClick={() => setActiveSize(size)}
                                                    className={`min-w-[52px] h-[48px] rounded-xl text-sm font-bold border ${activeSize === size ? 'bg-black text-white border-black' : 'bg-white text-gray-500 border-gray-200'}`}
                                                >
                                                    {size}
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                )}

                                {/* APPAREL: Letter sizes (XS, S, M, L, XL, XXL) */}
                                {isApparelCategory(product.category) && (
                                    <div className="flex flex-wrap gap-2 py-1">
                                        {APPAREL_SIZES.map((size) => (
                                            <button
                                                key={size}
                                                onClick={() => setActiveSize(size)}
                                                className={`min-w-[52px] h-[48px] rounded-xl text-sm font-bold border ${activeSize === size ? 'bg-black text-white border-black' : 'bg-white text-gray-500 border-gray-200'}`}
                                            >
                                                {size}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* QUANTITY & ADD */}
                    <div className="flex items-center gap-6 mb-12">
                        <div className="flex items-center gap-4 bg-gray-50 px-3 py-2 rounded-xl border border-gray-100">
                            <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm hover:text-athos-orange"><Minus size={16} /></button>
                            <span className="font-bold text-sm w-4 text-center">{quantity}</span>
                            <button onClick={() => setQuantity(quantity + 1)} className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm hover:text-athos-orange"><Plus size={16} /></button>
                        </div>

                        <div className="flex flex-col">
                            <span className="text-[10px] text-gray-400 font-bold uppercase">Total</span>
                            <span className="text-2xl font-black text-athos-black">${((activeVariant ? activeVariant.price : product.price) * quantity).toLocaleString('es-CO')}</span>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={handleAddToCart}
                            disabled={product.stock === 0}
                            className={`flex-grow h-14 rounded-2xl font-black uppercase tracking-widest shadow-xl transition-colors flex items-center justify-center gap-2 ${product.stock === 0 ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-athos-black text-white shadow-athos-black/20 hover:bg-athos-orange'}`}
                        >
                            {product.stock === 0 ? 'Agotado' : 'Agregar al Carrito'}
                        </button>
                    </div>
                </div>
            </div>

            {/* REVIEWS SECTION & SHARE MODAL (Kept same as previous) */}
            <div className="px-6 max-w-[1400px] mx-auto pb-32">
                {/* ... existing reviews UI ... */}
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className="text-3xl font-black italic text-athos-black uppercase mb-2">Reseñas de Corredores</h2>
                        <div className="flex items-center gap-2">
                            <span className="text-4xl font-black text-athos-orange">{product.rating}</span>
                            <div className="flex flex-col">
                                {renderStars(product.rating, 14)}
                                <span className="text-xs text-gray-400 font-bold mt-1">Basado en {product.reviewsCount} opiniones</span>
                            </div>
                        </div>
                    </div>

                    {!showReviewForm && (
                        <button
                            onClick={() => setShowReviewForm(true)}
                            className="px-6 py-3 border-2 border-athos-black rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-athos-black hover:text-white transition-colors"
                        >
                            Escribir Reseña
                        </button>
                    )}
                </div>

                {showReviewForm && (
                    <div className="bg-gray-50 p-6 md:p-8 rounded-[30px] mb-12 animate-fade-in border border-gray-100 relative overflow-hidden">
                        <div className="relative z-10">
                            <h3 className="text-xl font-black italic text-athos-black uppercase mb-6">Escribe tu Reseña</h3>

                            {/* Rating */}
                            <div className="mb-8">
                                <label className="block text-xs font-bold uppercase text-gray-400 mb-3">Calificación</label>
                                <div className="flex gap-2" onMouseLeave={() => setHoverRating(0)}>
                                    {[0, 1, 2, 3, 4].map((index) => {
                                        const rating = hoverRating || newReviewRating;
                                        const full = rating >= index + 1;
                                        const half = rating >= index + 0.5 && rating < index + 1;

                                        return (
                                            <button
                                                key={index}
                                                className="relative w-8 h-8 focus:outline-none transition-transform hover:scale-110"
                                                onClick={(e) => handleStarClick(e, index)}
                                                onMouseMove={(e) => handleStarHover(e, index)}
                                            >
                                                <Star
                                                    size={32}
                                                    className={`${full ? "fill-athos-orange text-athos-orange" : "text-gray-300"} transition-colors`}
                                                />
                                                {half && (
                                                    <div className="absolute top-0 left-0 overflow-hidden w-[50%] pointer-events-none">
                                                        <Star size={32} className="fill-athos-orange text-athos-orange" />
                                                    </div>
                                                )}
                                            </button>
                                        )
                                    })}
                                </div>
                                <p className="text-sm font-bold text-athos-orange mt-2 ml-1">
                                    {newReviewRating > 0 ? `${newReviewRating} de 5 estrellas` : 'Toque para calificar'}
                                </p>
                            </div>

                            {/* Comment */}
                            <div className="mb-8">
                                <label className="block text-xs font-bold uppercase text-gray-400 mb-3">Tu Experiencia</label>
                                <textarea
                                    value={newReviewComment}
                                    onChange={(e) => setNewReviewComment(e.target.value)}
                                    placeholder="Cuéntanos qué te pareció el producto, calidad, talla, etc..."
                                    className="w-full p-5 rounded-2xl border-none bg-white shadow-sm ring-1 ring-gray-100 focus:ring-2 focus:ring-athos-orange/20 outline-none font-medium h-32 resize-none placeholder:text-gray-300 text-athos-black"
                                ></textarea>
                            </div>

                            {/* Image Upload */}
                            <div className="mb-8">
                                <label className="block text-xs font-bold uppercase text-gray-400 mb-3">Foto (Opcional)</label>
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="flex items-center gap-2 px-5 py-3 bg-white border border-gray-100 rounded-xl font-bold text-gray-600 hover:bg-gray-50 hover:text-athos-black transition-colors shadow-sm"
                                    >
                                        <Camera size={20} />
                                        <span>Subir Foto</span>
                                    </button>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                    />
                                    {newReviewImage && (
                                        <div className="relative w-20 h-20 rounded-xl overflow-hidden border-2 border-white shadow-md group">
                                            <img src={newReviewImage} className="w-full h-full object-cover" />
                                            <button
                                                onClick={() => setNewReviewImage(null)}
                                                className="absolute top-1 right-1 bg-black/50 hover:bg-athos-orange text-white p-1 rounded-full backdrop-blur-sm transition-colors"
                                            >
                                                <X size={12} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-4 pt-2">
                                <button
                                    onClick={() => setShowReviewForm(false)}
                                    className="px-8 py-3 rounded-xl font-bold text-gray-400 hover:bg-gray-200 hover:text-gray-600 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={submitReview}
                                    className="px-10 py-3 bg-athos-black text-white rounded-xl font-black uppercase tracking-widest hover:bg-athos-orange transition-colors shadow-lg shadow-athos-orange/20"
                                >
                                    Publicar
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                {/* REVIEWS LIST */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {product.reviews && product.reviews.length > 0 ? (
                        product.reviews.map((review) => (
                            <div key={review.id} className="bg-white border border-gray-100 p-6 rounded-[24px] hover:shadow-lg transition-shadow">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gray-100 overflow-hidden">
                                            {review.userAvatar ? (
                                                <img src={review.userAvatar} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                    <User size={20} />
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-sm text-athos-black">{review.userName}</h4>
                                            <p className="text-[10px] font-bold text-gray-400">{review.date}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-1">
                                        {renderStars(review.rating, 14)}
                                    </div>
                                </div>
                                <p className="text-sm text-gray-600 font-medium leading-relaxed mb-4">"{review.comment}"</p>
                                {review.image && (
                                    <div
                                        className="mt-4 rounded-xl overflow-hidden h-40 bg-gray-50 border border-gray-100 cursor-zoom-in flex items-center justify-center relative hover:shadow-md transition-shadow"
                                        onClick={() => setIsFullScreenImage(review.image || null)}
                                        title="Ver foto cargada"
                                    >
                                        <div className="absolute top-2 right-2 bg-black/40 p-1.5 rounded-lg text-white backdrop-blur">
                                            <Camera size={16} />
                                        </div>
                                        <img src={review.image} className="w-full h-full object-contain max-h-[160px]" alt="Foto adjunta en la reseña" />
                                    </div>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full py-12 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                            <p className="text-gray-400 font-bold mb-2">Aún no hay reseñas.</p>
                            <p className="text-sm text-gray-500">Sé el primero en compartir tu experiencia con el equipo ATHOS.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* SHARE MODAL */}
            {
                isShareModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsShareModalOpen(false)}>
                        <div className="bg-white rounded-[32px] p-6 w-full max-w-sm animate-slide-up" onClick={e => e.stopPropagation()}>
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-black italic uppercase">Compartir</h3>
                                <button onClick={() => setIsShareModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full"><X size={20} /></button>
                            </div>

                            <div className="flex items-center gap-4 mb-6 p-3 bg-gray-50 rounded-2xl border border-gray-100">
                                <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
                                    <img src={product.image} className="w-12 h-12 object-contain mix-blend-multiply" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm text-athos-black line-clamp-1">{product.name}</h4>
                                    <p className="text-xs text-athos-orange font-bold">${product.price.toLocaleString('es-CO')}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4 mb-2">
                                <button onClick={copyToClipboard} className="flex flex-col items-center gap-2 group col-span-3">
                                    <div className="w-12 h-12 rounded-full bg-gray-100 text-athos-black flex items-center justify-center shadow-md group-hover:bg-gray-200 transition-colors">
                                        <LinkIcon size={20} />
                                    </div>
                                    <span className="text-[10px] font-bold text-gray-500 uppercase">Copiar Enlace</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};
