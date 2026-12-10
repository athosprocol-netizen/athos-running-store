import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useApp } from '../context';
import { whatsappLink } from '../lib/whatsapp';

// Mensaje prellenado según la página en la que está el visitante.
export const WhatsAppButton = () => {
    const { view, products, selectedProductId } = useApp();
    const product = view === 'product'
        ? products.find(p => p.id === selectedProductId || p.slug === selectedProductId)
        : undefined;

    let message = 'Hola ATHOS, estoy interesado en sus productos y quisiera más información.';
    if (product) {
        message = /medallero/i.test(product.name)
            ? `Hola ATHOS, me interesa el ${product.name}. ¿Me ayudan a personalizarlo con mi nombre? ¿Cuánto tarda en llegar?`
            : `Hola ATHOS, me interesa el producto "${product.name}". ¿Está disponible?`;
    } else if (view === 'medalleros') {
        message = 'Hola ATHOS, quiero un medallero personalizado. ¿Me ayudan a escoger el modelo?';
    } else if (view === 'events' || view === 'event-detail') {
        message = 'Hola ATHOS, quiero información sobre las próximas carreras.';
    } else if (view === 'support') {
        message = 'Hola ATHOS, tengo una consulta de soporte.';
    }
    const whatsappUrl = whatsappLink(message);

    return (
        <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="fixed bottom-6 right-6 group block"
            style={{ zIndex: 40 }}
            aria-label="Contactar por WhatsApp"
        >
            <div className="relative flex items-center justify-center w-12 h-12 md:w-14 md:h-14 bg-[#25D366] rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.25)] hover:scale-110 transition-transform duration-300 hover:shadow-[0_6px_20px_rgba(37,211,102,0.4)]">
                {/* Ping animation */}
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#25D366] opacity-75 animate-ping duration-[2s]"></span>

                {/* Icon */}
                <MessageCircle color="white" size={28} strokeWidth={2.5} className="relative z-10" />

                {/* Tooltip on hover (Desktop only) */}
                <div className="absolute right-full mr-4 bg-white text-athos-black text-xs font-bold py-2 px-4 rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap hidden md:block pointer-events-none">
                    Chatea con nosotros
                    {/* Arrow */}
                    <div className="absolute top-1/2 right-[-6px] -translate-y-1/2 w-3 h-3 bg-white transform rotate-45"></div>
                </div>
            </div>
        </a>
    );
};
