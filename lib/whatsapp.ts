// Número oficial de WhatsApp de ATHOS (único lugar para cambiarlo).
export const WHATSAPP_NUMBER = '573104392250';
export const WHATSAPP_DISPLAY = '+57 310 439 2250';

export const whatsappLink = (message: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
