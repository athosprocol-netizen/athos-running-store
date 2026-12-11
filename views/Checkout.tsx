
import React, { useState, useEffect } from 'react';
import { useApp } from '../context';
import { COLOMBIA_LOCATIONS } from '../constants/colombia';
import { supabase } from '../lib/supabase';
import emailjs from '@emailjs/browser';
import { ArrowLeft, Box, CreditCard, CheckCircle, MapPin, Truck, ChevronDown, Trophy, ShoppingBag, ShieldCheck, Loader, Upload, Image as ImageIcon } from 'lucide-react';

export const Checkout = () => {
    const { setView, cart, confirmOrder, user, showNotification } = useApp();
    const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
    const [isProcessing, setIsProcessing] = useState(false);

    // Form States with Validation
    const [shipping, setShipping] = useState({
        fullName: '',
        phone: '',
        email: '',
        province: '',
        city: '',
        address: '',
        deliveryNotes: ''
    });
    const [errors, setErrors] = useState<Record<string, boolean>>({});

    // Derived State for Cities based on selected Province
    const availableCities = shipping.province ? COLOMBIA_LOCATIONS[shipping.province] || [] : [];

    const [paymentMethod, setPaymentMethod] = useState<'nequi' | 'bancolombia'>('nequi');
    const [proofFile, setProofFile] = useState<File | null>(null);

    const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    // Envío $20.000; gratis desde $120.000 (decisión del 9-dic-2026).
    const shippingFee = subtotal >= 120000 ? 0 : 20000;
    const total = subtotal + shippingFee;

    // Validation Logic
    const validateStep1 = () => {
        const newErrors: Record<string, boolean> = {};
        if (!shipping.fullName.trim()) newErrors.fullName = true;
        if (!shipping.address.trim()) newErrors.address = true;
        if (!shipping.province) newErrors.province = true;
        if (!shipping.city) newErrors.city = true;
        if (!shipping.email.trim()) newErrors.email = true;

        const phoneDigits = shipping.phone.replace(/\D/g, '');
        if (phoneDigits.length !== 10) {
            newErrors.phone = true;
        }

        if (shipping.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shipping.email)) {
            newErrors.email = true;
            showNotification("Por favor ingresa un correo electrónico válido");
            return false;
        }

        setErrors(newErrors);

        if (newErrors.phone) {
            showNotification("El teléfono debe tener 10 dígitos (Ej: 3001234567)");
            return false;
        }

        if (Object.keys(newErrors).length > 0) {
            showNotification("Por favor completa los campos obligatorios");
            return false;
        }
        return true;
    };

    // Auto-fill from localStorage or user context on mount
    useEffect(() => {
        const savedShipping = localStorage.getItem('athos_saved_shipping');
        if (savedShipping) {
            try {
                const parsed = JSON.parse(savedShipping);
                if (user?.email && !parsed.email) parsed.email = user.email;
                setShipping(parsed);
            } catch (e) {
                console.error("Failed to parse saved shipping info");
            }
        } else if (user?.email) {
            setShipping(prev => ({ ...prev, email: user.email }));
        }
    }, [user]);

    const validateStep2 = () => {
        if (!proofFile) {
            showNotification("Por favor sube tu comprobante de pago para continuar.");
            return false;
        }
        return true;
    };

    const nextStep = () => {
        if (step === 1) {
            if (!validateStep1()) return;
            // Save valid shipping info to auto-fill future checkouts
            localStorage.setItem('athos_saved_shipping', JSON.stringify(shipping));
        }
        if (step === 2 && !validateStep2()) return;

        setErrors({});
        window.scrollTo(0, 0);
        setStep(prev => (prev < 4 ? prev + 1 : prev) as any);
    };

    const prevStep = () => {
        window.scrollTo(0, 0);
        setStep(prev => (prev > 1 ? prev - 1 : prev) as any);
    };

    const handleConfirmOrder = async () => {
        setIsProcessing(true);

        try {
            // 1. Upload Proof if exists
            let proofUrl = null;
            if (proofFile) {
                const fileName = `${Date.now()}-${user?.id || 'guest'}-proof.jpg`;

                // Add an 8-second timeout for the upload
                const uploadPromise = supabase.storage
                    .from('payment-proofs')
                    .upload(fileName, proofFile);

                const timeoutUpload = new Promise((_, reject) =>
                    setTimeout(() => reject(new Error("Timeout: Supabase no respondió al subir imagen. (Servidor lento o sin permisos)")), 8000)
                );

                // @ts-ignore
                const { data, error } = await Promise.race([uploadPromise, timeoutUpload]);

                if (error) {
                    console.error("Upload error", error);
                    alert("Hubo un error al subir la imagen. Por favor, intenta de nuevo.");
                    return; // Detener flujo, se dispara finally
                }

                if (data) {
                    const { data: publicUrlData } = supabase.storage
                        .from('payment-proofs')
                        .getPublicUrl(data.path || fileName);
                    proofUrl = publicUrlData?.publicUrl || '';
                }
            }

            // 2. Format Order Details for Email
            const orderItemsHtml = cart.map(item =>
                `<tr>
                    <td style="padding: 10px; border-bottom: 1px solid #eee; color: #444;">${item.quantity}x ${item.product.name} (${item.size || 'N/A'})</td>
                    <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right; color: #444;">$${(item.product.price * item.quantity).toLocaleString('es-CO')}</td>
                </tr>`
            ).join('');

            // 3. Send Email Via EmailJS
            try {
                const emailParams = {
                    customer_name: shipping.fullName,
                    customer_phone: shipping.phone,
                    customer_email: user?.email || shipping.email || 'Invitado',
                    shipping_address: `${shipping.address}, ${shipping.city}, ${shipping.province}`,
                    delivery_notes: shipping.deliveryNotes || 'Sin indicaciones adicionales',
                    order_items_html: `<table style="width: 100%; border-collapse: collapse;">${orderItemsHtml}</table>`,
                    subtotal: `$${subtotal.toLocaleString('es-CO')}`,
                    shipping_cost: `$${shippingFee.toLocaleString('es-CO')}`,
                    total: `$${total.toLocaleString('es-CO')}`,
                    payment_method: paymentMethod.toUpperCase(),
                    proof_url: proofUrl || '#',
                    order_date: new Date().toLocaleDateString('es-CO'),
                    order_time: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
                };

                const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'Ze2no8CSyEuXkoj2H';

                // 1. Enviar notificación al Admin
                try {
                    await emailjs.send(
                        'service_w0gw0zj',
                        import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_uo3yssb',
                        emailParams,
                        publicKey
                    );
                    console.log("Correo de administrador enviado.");
                } catch (adminErr) {
                    console.error("Error enviando correo al admin:", adminErr);
                }

                // 2. Enviar recibo al Cliente (Solo si hay email válido)
                if (emailParams.customer_email && emailParams.customer_email !== 'Invitado') {
                    try {
                        await emailjs.send(
                            'service_w0gw0zj',
                            'template_ty33v7t', // Receipt Template ID
                            emailParams,
                            publicKey
                        );
                        console.log("Recibo enviado al cliente.");
                    } catch (clientErr: any) {
                        console.error("Error enviando recibo al cliente:", clientErr?.text || clientErr);
                    }
                } else {
                    console.log("No se envió recibo porque el cliente es un invitado sin correo.");
                }

                console.log("Email request successfully handled via EmailJS.");
            } catch (emailError: any) {
                console.error("Warning: Error sending email", emailError);
                // We do NOT block the checkout progress if email fails. Order is still valid.
                alert("La orden se procesó, pero hubo demora en el envío del correo de recibo. ¡No te preocupes, ya la guardamos!");
            }

            // 4. Clear cart and finalize
            confirmOrder();
            setStep(4);
            window.scrollTo(0, 0);

        } catch (e: any) {
            console.error("Global checkout error", e);
            alert("Ocurrió un error inesperado procesando tu orden: " + (e.message || "Error desconocido"));
        } finally {
            // Este bloque garantiza que el botón SIEMPRE vuelva a habilitarse
            setIsProcessing(false);
        }
    };

    // ---- STEP 4: SUCCESS SCREEN ----
    if (step === 4) {
        return (
            <div className="min-h-screen bg-athos-bg flex flex-col items-center justify-center p-8 animate-fade-in text-center">
                <div className="w-32 h-32 bg-athos-orange/10 rounded-full flex items-center justify-center mb-8 animate-pulse-slow">
                    <Trophy size={64} className="text-athos-orange drop-shadow-lg" />
                </div>

                <h1 className="text-4xl font-black italic text-athos-black uppercase mb-4 tracking-tight">
                    ¡Orden Recibida!
                </h1>

                <p className="text-gray-500 mb-12 max-w-xs mx-auto leading-relaxed">
                    Gracias por elegir ATHOS. Prepárate para romper tus marcas. Hemos enviado la confirmación a <strong>{user?.email}</strong>.
                </p>

                <button
                    onClick={() => setView('shop')}
                    className="w-full max-w-xs bg-athos-black text-white h-14 rounded-full font-black uppercase tracking-widest hover:bg-athos-orange transition-all shadow-xl"
                >
                    Seguir Comprando
                </button>
            </div>
        );
    }

    // ---- MAIN CHECKOUT LAYOUT ----
    return (
        <div className="min-h-screen bg-transparent pb-32">
            {/* HEADER */}
            <div className={`sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-100 px-4 h-16 flex items-center justify-between transition-all duration-300`}>
                <button
                    onClick={() => step === 1 ? setView('cart') : prevStep()}
                    className="p-2 -ml-2 text-athos-black hover:bg-gray-100 rounded-full z-50 relative"
                >
                    <ArrowLeft size={24} />
                </button>
                <span className="font-black italic text-lg uppercase tracking-wide">Finalizar Compra</span>
                <div className="relative">
                    <ShoppingBag size={24} className="text-athos-black" />
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-athos-orange text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {cart.length}
                    </span>
                </div>
            </div>

            {/* PROGRESS BAR */}
            <div className="px-8 py-8">
                <div className="flex justify-between items-center relative max-w-md mx-auto">
                    {/* Connecting Line */}
                    <div className="absolute left-0 top-5 w-full h-[2px] bg-gray-200 z-0"></div>
                    <div className={`absolute left-0 top-5 h-[2px] bg-athos-orange z-0 transition-all duration-500`} style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }}></div>

                    {/* Steps */}
                    {[
                        { id: 1, label: 'Envío', icon: Box },
                        { id: 2, label: 'Pago', icon: CreditCard },
                        { id: 3, label: 'Revisar', icon: CheckCircle }
                    ].map((s) => {
                        const isActive = s.id <= step;
                        const isCurrent = s.id === step;
                        return (
                            <div key={s.id} className="relative z-10 flex flex-col items-center gap-2">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${isActive ? 'bg-athos-orange border-athos-orange text-white' : 'bg-white border-gray-300 text-gray-300'}`}>
                                    <s.icon size={18} strokeWidth={2.5} />
                                </div>
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${isCurrent ? 'text-athos-black' : 'text-gray-400'}`}>
                                    {s.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* STEP CONTENT */}
            <div className="px-6 max-w-lg mx-auto animate-fade-in">

                {/* STEP 1: SHIPPING DETAILS */}
                {step === 1 && (
                    <div className="space-y-6">
                        <div className="text-center mb-6">
                            <h2 className="text-xl font-black italic text-athos-black uppercase">Detalles de Envío</h2>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-athos-black uppercase mb-1 block">Nombre Completo <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    value={shipping.fullName}
                                    onChange={e => setShipping({ ...shipping, fullName: e.target.value })}
                                    className={`w-full bg-gray-50 border-2 rounded-lg p-4 font-bold text-sm focus:bg-white ${errors.fullName ? 'border-red-500' : 'border-gray-200'}`}
                                    placeholder="Ej: Alejandro Corredor"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-athos-black uppercase mb-1 block">Correo Electrónico <span className="text-red-500">*</span></label>
                                <input
                                    type="email"
                                    value={shipping.email}
                                    onChange={e => setShipping({ ...shipping, email: e.target.value })}
                                    className={`w-full bg-gray-50 border-2 rounded-lg p-4 font-bold text-sm focus:bg-white ${errors.email ? 'border-red-500' : 'border-gray-200'}`}
                                    placeholder="Para enviarte el recibo"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-athos-black uppercase mb-1 block">Teléfono <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">+57</span>
                                    <input
                                        type="tel"
                                        value={shipping.phone}
                                        onChange={e => setShipping({ ...shipping, phone: e.target.value })}
                                        className={`w-full bg-gray-50 border-2 rounded-lg p-4 pl-12 font-bold text-sm focus:bg-white ${errors.phone ? 'border-red-500' : 'border-gray-200'}`}
                                        placeholder="310 439 2250"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-athos-black uppercase mb-1 block">Departamento</label>
                                    <div className="relative">
                                        <select
                                            value={shipping.province}
                                            onChange={e => setShipping({ ...shipping, province: e.target.value, city: '' })} // Reset city on province change
                                            className="w-full bg-gray-50 border-2 border-gray-200 rounded-lg p-4 font-bold text-sm appearance-none focus:bg-white truncate pr-8"
                                        >
                                            <option value="">Seleccionar</option>
                                            {Object.keys(COLOMBIA_LOCATIONS).sort().map(dept => (
                                                <option key={dept} value={dept}>{dept}</option>
                                            ))}
                                        </select>
                                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-athos-black uppercase mb-1 block">Ciudad</label>
                                    <div className="relative">
                                        <select
                                            value={shipping.city}
                                            onChange={e => setShipping({ ...shipping, city: e.target.value })}
                                            className="w-full bg-gray-50 border-2 border-gray-200 rounded-lg p-4 font-bold text-sm appearance-none focus:bg-white truncate pr-8"
                                            disabled={!shipping.province}
                                        >
                                            <option value="">{shipping.province ? 'Seleccionar' : '-'}</option>
                                            {availableCities.map(city => (
                                                <option key={city} value={city}>{city}</option>
                                            ))}
                                        </select>
                                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-athos-black uppercase mb-1 block">Dirección <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    value={shipping.address}
                                    onChange={e => setShipping({ ...shipping, address: e.target.value })}
                                    className={`w-full bg-gray-50 border-2 rounded-lg p-4 font-bold text-sm focus:bg-white ${errors.address ? 'border-red-500' : 'border-gray-200'}`}
                                    placeholder="Calle 123 # 45 - 67, Apto 201"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-athos-black uppercase mb-1 block">Indicaciones de Entrega</label>
                                <textarea
                                    value={shipping.deliveryNotes}
                                    onChange={e => setShipping({ ...shipping, deliveryNotes: e.target.value })}
                                    className="w-full bg-gray-50 border-2 border-gray-200 rounded-lg p-4 font-bold text-sm focus:bg-white resize-none"
                                    rows={3}
                                    placeholder="Ej: Fachada color verde, casa de 2 pisos, unidad residencial El Prado, tocar timbre 3 veces..."
                                />
                                <p className="text-[10px] text-gray-400 mt-1">Color de fachada, número de pisos, nombre de unidad, referencias adicionales, etc.</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* STEP 2: PAYMENT METHOD */}
                {step === 2 && (
                    <div className="space-y-6">
                        <div className="text-center mb-6">
                            <h2 className="text-xl font-black italic text-athos-black uppercase">Método de Pago</h2>
                        </div>

                        <div className="space-y-3">
                            {['nequi', 'bancolombia'].map((method) => (
                                <div
                                    key={method}
                                    onClick={() => setPaymentMethod(method as any)}
                                    className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === method ? 'border-athos-black bg-gray-50' : 'border-gray-100 bg-white hover:border-gray-200'}`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-white rounded-lg border border-gray-200 flex items-center justify-center p-1">
                                            {method === 'nequi' && <img src="/nequi.jpg" className="w-full h-full object-contain mix-blend-multiply" alt="Nequi" />}
                                            {method === 'bancolombia' && <img src="/bancolombia.png" className="w-full h-full object-contain mix-blend-multiply" alt="Bancolombia" />}
                                        </div>
                                        <span className="font-bold text-sm text-athos-black uppercase">
                                            {method === 'nequi' ? 'Nequi' : 'Bancolombia'}
                                        </span>
                                    </div>
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === method ? 'border-athos-black' : 'border-gray-300'}`}>
                                        {paymentMethod === method && <div className="w-2.5 h-2.5 rounded-full bg-athos-black"></div>}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Payment Instructions & Proof Upload */}
                        <div className="animate-slide-up bg-gray-50 p-6 rounded-xl border border-gray-200 text-center">
                            <p className="text-sm font-bold text-gray-500 uppercase mb-2">
                                {paymentMethod === 'nequi' ? 'Envía a Nequi' : 'Transferencia Bancolombia'}
                            </p>
                            <p className="text-2xl font-black text-athos-black tracking-widest select-all mb-6">
                                {paymentMethod === 'nequi' ? '311 710 7008' : '813 782 32538'}
                            </p>

                            {/* Upload Section */}
                            <div className="bg-white p-4 rounded-lg border-2 border-dashed border-gray-300 relative group hover:border-athos-orange transition-colors">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            setProofFile(e.target.files[0]);
                                        }
                                    }}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                />
                                <div className="flex flex-col items-center gap-2">
                                    {proofFile ? (
                                        <>
                                            <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                                                <CheckCircle size={20} />
                                            </div>
                                            <span className="text-xs font-bold text-green-600 line-clamp-1">{proofFile.name}</span>
                                            <span className="text-[10px] text-gray-400">Click para cambiar</span>
                                        </>
                                    ) : (
                                        <>
                                            <div className="w-10 h-10 bg-gray-100 text-gray-400 group-hover:bg-athos-orange/10 group-hover:text-athos-orange rounded-full flex items-center justify-center transition-colors">
                                                <Upload size={20} />
                                            </div>
                                            <span className="text-xs font-bold text-gray-500 group-hover:text-athos-black">Subir Comprobante</span>
                                            <span className="text-[10px] text-gray-400">Captura de pantalla requerida</span>
                                        </>
                                    )}
                                </div>
                            </div>

                            <p className="text-xs text-gray-400 mt-4 font-medium">
                                * Tu orden no será procesada sin el comprobante.
                            </p>
                        </div>
                    </div>
                )}

                {/* STEP 3: REVIEW ORDER */}
                {step === 3 && (
                    <div className="space-y-6">
                        <div className="text-center mb-2">
                            <h2 className="text-xl font-black italic text-athos-black uppercase">Resumen</h2>
                        </div>

                        {/* Order Items */}
                        <div className="space-y-3">
                            {cart.map((item) => (
                                <div key={item.cartId} className="flex gap-4 bg-gray-50 p-3 rounded-xl border border-gray-100 items-center">
                                    <div className="w-16 h-16 bg-white rounded-lg overflow-hidden flex-shrink-0">
                                        <img src={item.product.image} className="w-full h-full object-cover mix-blend-multiply" />
                                    </div>
                                    <div className="flex-grow">
                                        <h4 className="font-bold text-sm text-athos-black uppercase line-clamp-1">{item.product.name}</h4>
                                        <p className="text-xs text-gray-500 italic mb-1">{item.product.category}</p>
                                        <div className="flex justify-between items-center">
                                            <span className="font-black text-athos-black text-sm">${item.product.price.toLocaleString('es-CO')}</span>
                                            <span className="text-xs font-bold text-gray-400">Cant: {item.quantity}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Shipping Address Summary */}
                        <div className="bg-white border border-dashed border-gray-300 p-4 rounded-xl">
                            <h4 className="text-xs font-bold text-gray-400 uppercase mb-2 flex items-center gap-2">
                                <Truck size={14} /> Envío a:
                            </h4>
                            <p className="text-sm font-bold text-athos-black">{shipping.fullName}</p>
                            <p className="text-xs text-gray-600">{shipping.address}</p>
                            <p className="text-xs text-gray-600">{shipping.city}, {shipping.province}</p>
                            {shipping.deliveryNotes && (
                                <div className="mt-2 pt-2 border-t border-gray-100">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Indicaciones:</p>
                                    <p className="text-xs text-gray-600 italic">{shipping.deliveryNotes}</p>
                                </div>
                            )}
                        </div>

                        {/* Cost Breakdown */}
                        <div className="bg-white pt-4">
                            <div className="flex justify-between text-sm mb-2 text-gray-500">
                                <span>Subtotal</span>
                                <span className="font-bold text-athos-black">${subtotal.toLocaleString('es-CO')}</span>
                            </div>
                            <div className="flex justify-between text-sm mb-4 text-gray-500">
                                <span>Envío</span>
                                <span className="font-bold text-athos-black">${shippingFee.toLocaleString('es-CO')}</span>
                            </div>
                            <div className="flex justify-between items-end border-t border-gray-100 pt-4">
                                <span className="font-black text-lg text-athos-black uppercase">Total</span>
                                <span className="font-black text-2xl text-athos-orange">${total.toLocaleString('es-CO')}</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* ACTION BUTTON (Sticky Bottom) */}
                <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-100 p-6 z-50 md:static md:bg-transparent md:border-0 md:p-0 md:mt-8">
                    <button
                        onClick={step === 3 ? handleConfirmOrder : nextStep}
                        disabled={isProcessing}
                        className="w-full bg-athos-black text-white h-14 rounded-full font-black text-lg uppercase tracking-wide shadow-xl shadow-athos-black/20 flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isProcessing ? (
                            <>
                                <Loader size={20} className="animate-spin" /> Procesando...
                            </>
                        ) : (
                            <>
                                {step === 1 && 'Ir al Pago'}
                                {step === 2 && 'Revisar Orden'}
                                {step === 3 && (
                                    <>
                                        Confirmar Orden <ShieldCheck size={20} />
                                    </>
                                )}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};
