import React, { useMemo, useState } from 'react';
import { useApp } from '../context';
import { supabase } from '../lib/supabase';
import { whatsappLink, WHATSAPP_DISPLAY } from '../lib/whatsapp';
import { Gift, Truck, Clock, ShieldCheck, Medal, Bell, MessageCircle } from 'lucide-react';

// â”€â”€ CampaÃ±a de temporada â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Fechas lÃ­mite (hora de Colombia). Cambiar aquÃ­ cada aÃ±o.
const CORTE_NACIONAL = '2026-12-11';
const CORTE_CARTAGO = '2026-12-16';
const FIN_NAVIDAD = '2026-12-24';

const hoyColombia = () => {
  const d = new Date(Date.now() - 5 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
};

const fase = (hoy: string) => {
  if (hoy <= CORTE_NACIONAL) return 'nacional';
  if (hoy <= CORTE_CARTAGO) return 'cartago';
  if (hoy < FIN_NAVIDAD) return 'tarde';
  return 'proposito';
};

// Desplazamiento sin cambiar la URL (un #ancla dispara popstate y el router volverÃ­a al inicio).
const irA = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const formatCOP = (n: number) => '$' + Math.round(n).toLocaleString('es-CO');

const COLORES = ['Negro', 'Naranja', 'Blanco', 'Rojo', 'Azul', 'Otro (lo hablamos)'];

export const Medalleros = () => {
  const { products, selectProduct, showNotification } = useApp();
  const etapa = fase(hoyColombia());

  const medalleros = useMemo(
    () => products
      .filter(p => p.category === 'medalleros' || /medallero/i.test(p.name))
      .sort((a, b) => b.price - a.price),
    [products]
  );

  // â”€â”€ Formulario de pedido â”€â”€
  const [modelo, setModelo] = useState('');
  const [nombre, setNombre] = useState('');
  const [texto, setTexto] = useState('');
  const [color, setColor] = useState(COLORES[0]);
  const [ciudad, setCiudad] = useState('');
  const [regalo, setRegalo] = useState(false);

  const pedidoUrl = () => {
    const lineas = [
      'Hola ATHOS, quiero pedir un medallero personalizado ðŸ…',
      `â€¢ Modelo: ${modelo || 'Quiero que me recomienden'}`,
      nombre && `â€¢ Nombre en el medallero: ${nombre}`,
      texto && `â€¢ Texto o carrera: ${texto}`,
      `â€¢ Color: ${color}`,
      ciudad && `â€¢ Ciudad de entrega: ${ciudad}`,
      regalo ? 'â€¢ Es un regalo ðŸŽ' : '',
      '',
      'Â¿Me confirman precio y fecha de entrega?',
    ].filter(Boolean);
    return whatsappLink(lineas.join('\n'));
  };

  // â”€â”€ AvÃ­same de la prÃ³xima carrera â”€â”€
  const [lNombre, setLNombre] = useState('');
  const [lWhats, setLWhats] = useState('');
  const [lCiudad, setLCiudad] = useState('');
  const [lAcepta, setLAcepta] = useState(false);
  const [lEstado, setLEstado] = useState<'idle' | 'enviando' | 'ok' | 'error'>('idle');

  const enviarLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const tel = lWhats.replace(/[^0-9+ ]/g, '').trim();
    if (lNombre.trim().length < 2 || tel.replace(/\D/g, '').length < 7 || !lAcepta) {
      showNotification?.('Escribe tu nombre, tu WhatsApp y acepta el uso de datos.');
      return;
    }
    setLEstado('enviando');
    const { error } = await supabase.from('leads').insert({
      nombre: lNombre.trim().slice(0, 80),
      whatsapp: tel.slice(0, 20),
      ciudad: lCiudad.trim().slice(0, 60) || null,
      interes: 'proxima-carrera',
      origen: 'web-medalleros',
      acepta_datos: true,
    });
    setLEstado(error ? 'error' : 'ok');
  };

  const leadWhatsUrl = whatsappLink(
    `Hola ATHOS, soy ${lNombre || '[mi nombre]'}${lCiudad ? ` de ${lCiudad}` : ''}. Quiero que me avisen de la prÃ³xima carrera y de las novedades de medalleros.`
  );

  const input = 'w-full bg-white border border-athos-border rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-athos-orange';
  const label = 'block text-[11px] font-black uppercase tracking-widest text-athos-muted mb-2';

  return (
    <article className="min-h-screen bg-athos-bg animate-fade-in">
      {/* HERO */}
      <section className="w-full max-w-[1200px] mx-auto px-6 pt-10 pb-12 md:pt-20 md:pb-16 text-center">
        {etapa !== 'proposito' ? (
          <p className="inline-flex items-center gap-2 bg-athos-orange/10 text-athos-orange text-xs font-black uppercase tracking-widest px-4 py-2 rounded-full mb-6">
            <Gift size={16} /> Regalos de Navidad para runners
          </p>
        ) : (
          <p className="inline-flex items-center gap-2 bg-athos-orange/10 text-athos-orange text-xs font-black uppercase tracking-widest px-4 py-2 rounded-full mb-6">
            <Medal size={16} /> PropÃ³sito 2027
          </p>
        )}
        <h1 className="text-4xl md:text-7xl font-black italic tracking-tighter uppercase text-athos-black leading-[0.95] mb-6">
          Medalleros <span className="text-athos-orange">personalizados</span>
        </h1>
        <p className="max-w-2xl mx-auto text-athos-muted font-bold text-base md:text-lg mb-8">
          Cada medalla cuenta una carrera. Dale un lugar en la pared, con su nombre.
          Impresos en 3D en Cartago, se envÃ­an armados y listos para colgar.
        </p>

        {/* Fechas lÃ­mite */}
        <div className="max-w-2xl mx-auto bg-athos-black text-white rounded-2xl p-5 md:p-6 mb-8 text-left md:text-center">
          {etapa === 'nacional' && (
            <p className="font-bold">
              ðŸŽ„ Para que llegue antes de Navidad: pide <span className="text-athos-orange">hasta el 11 de diciembre</span> (envÃ­os nacionales)
              o <span className="text-athos-orange">hasta el 16 de diciembre</span> en Cartago.
            </p>
          )}
          {etapa === 'cartago' && (
            <p className="font-bold">
              ðŸŽ„ Ãšltimo llamado: en <span className="text-athos-orange">Cartago</span> aÃºn llegas a Navidad si pides
              <span className="text-athos-orange"> hasta el 16 de diciembre</span>. Para otras ciudades, escrÃ­benos y revisamos.
            </p>
          )}
          {etapa === 'tarde' && (
            <p className="font-bold">
              ðŸŽ Â¿Se te hizo tarde? Regala el medallero con una tarjeta y lo entregamos para empezar el 2027.
            </p>
          )}
          {etapa === 'proposito' && (
            <p className="font-bold">
              ðŸ Empieza el 2027 con un lugar para cada medalla que vas a ganar.
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button type="button" onClick={() => irA('pedido')} className="bg-athos-orange text-white font-black uppercase tracking-[0.15em] px-8 py-4 rounded-2xl shadow-[0_10px_30px_rgba(255,77,0,0.3)] hover:-translate-y-1 transition-all">
            Pedir el mÃ­o
          </button>
          <button type="button" onClick={() => irA('modelos')} className="bg-white border border-athos-border text-athos-black font-black uppercase tracking-[0.15em] px-8 py-4 rounded-2xl hover:border-athos-orange transition-all">
            Ver modelos
          </button>
        </div>
      </section>

      {/* BENEFICIOS */}
      <section className="w-full max-w-[1200px] mx-auto px-6 pb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {[
            { icon: Medal, t: 'Personalizado', d: 'Incluido en modelos de mÃ¡s de $100.000; en los demÃ¡s, +$10.000.' },
            { icon: Clock, t: '1 semana', d: 'Tiempo aproximado de elaboraciÃ³n.' },
            { icon: Truck, t: 'EnvÃ­o $20.000', d: 'Gratis desde $120.000 a toda Colombia.' },
            { icon: ShieldCheck, t: 'GarantÃ­a 30 dÃ­as', d: 'PLA impreso en 3D, se envÃ­a armado.' },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="bg-white border border-athos-border rounded-2xl p-4 md:p-5">
              <Icon className="text-athos-orange mb-3" size={24} />
              <p className="font-black uppercase text-sm mb-1">{t}</p>
              <p className="text-xs text-athos-muted font-bold leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* MODELOS */}
      <section id="modelos" className="w-full max-w-[1200px] mx-auto px-6 pb-16 scroll-mt-28">
        <h2 className="text-3xl md:text-5xl font-black italic uppercase mb-8 text-center">
          Elige tu <span className="text-athos-orange">modelo</span>
        </h2>
        {medalleros.length === 0 ? (
          <p className="text-center text-athos-muted font-bold">Cargando modelosâ€¦</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {medalleros.map(p => (
              <div key={p.id} className="bg-white border border-athos-border rounded-2xl overflow-hidden flex flex-col">
                <button onClick={() => selectProduct(p.id)} className="aspect-square bg-gray-50 overflow-hidden">
                  <img src={p.image} alt={`${p.name} â€“ medallero personalizado ATHOS`} loading="lazy" className="w-full h-full object-cover hover:scale-105 transition-transform" />
                </button>
                <div className="p-4 flex flex-col flex-1">
                  <p className="font-black text-sm uppercase leading-tight mb-1">{p.name}</p>
                  <p className="text-athos-orange font-black mb-3">{formatCOP(p.price)}</p>
                  <div className="mt-auto flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => { setModelo(`${p.name} (${formatCOP(p.price)})`); irA('pedido'); }}
                      className="text-center bg-athos-black text-white text-xs font-black uppercase tracking-widest py-3 rounded-xl hover:bg-athos-orange transition-colors"
                    >
                      Pedir este
                    </button>
                    <button onClick={() => selectProduct(p.id)} className="text-xs font-bold text-athos-muted hover:text-athos-orange">
                      Ver detalle
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* FORMULARIO DE PEDIDO */}
      <section id="pedido" className="w-full bg-white py-16 scroll-mt-24">
        <div className="max-w-2xl mx-auto px-6">
          <h2 className="text-3xl md:text-5xl font-black italic uppercase mb-3 text-center">
            Arma tu <span className="text-athos-orange">pedido</span>
          </h2>
          <p className="text-center text-athos-muted font-bold mb-8 text-sm">
            Llena esto y te abrimos WhatsApp con el mensaje listo. Te confirmamos precio y fecha.
          </p>
          <form
            onSubmit={e => { e.preventDefault(); window.open(pedidoUrl(), '_blank', 'noopener'); }}
            className="grid gap-4"
          >
            <div>
              <label className={label} htmlFor="m-modelo">Modelo</label>
              <select id="m-modelo" value={modelo} onChange={e => setModelo(e.target.value)} className={input}>
                <option value="">Quiero que me recomienden</option>
                {medalleros.map(p => (
                  <option key={p.id} value={`${p.name} (${formatCOP(p.price)})`}>{p.name} â€“ {formatCOP(p.price)}</option>
                ))}
              </select>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={label} htmlFor="m-nombre">Nombre en el medallero</label>
                <input id="m-nombre" maxLength={30} value={nombre} onChange={e => setNombre(e.target.value)} className={input} placeholder="Ej: Laura" />
              </div>
              <div>
                <label className={label} htmlFor="m-texto">Texto o carrera (opcional)</label>
                <input id="m-texto" maxLength={60} value={texto} onChange={e => setTexto(e.target.value)} className={input} placeholder="Ej: Mi primera media maratÃ³n" />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={label} htmlFor="m-color">Color</label>
                <select id="m-color" value={color} onChange={e => setColor(e.target.value)} className={input}>
                  {COLORES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={label} htmlFor="m-ciudad">Ciudad de entrega</label>
                <input id="m-ciudad" maxLength={40} value={ciudad} onChange={e => setCiudad(e.target.value)} className={input} placeholder="Ej: Cartago" />
              </div>
            </div>
            <label className="flex items-center gap-3 text-sm font-bold cursor-pointer">
              <input type="checkbox" checked={regalo} onChange={e => setRegalo(e.target.checked)} className="w-5 h-5 accent-[#FF4D00]" />
              Es un regalo ðŸŽ
            </label>
            <button type="submit" className="flex items-center justify-center gap-2 bg-[#25D366] text-white font-black uppercase tracking-[0.15em] py-4 rounded-2xl hover:brightness-95 transition">
              <MessageCircle size={20} /> Enviar pedido por WhatsApp
            </button>
            <p className="text-center text-xs text-athos-muted font-bold">
              WhatsApp {WHATSAPP_DISPLAY} Â· Pago por la web o Nequi Â· Se cuelga con un clavo o tornillo
            </p>
          </form>
        </div>
      </section>

      {/* AVÃSAME DE LA PRÃ“XIMA CARRERA */}
      <section className="w-full max-w-2xl mx-auto px-6 py-16">
        <div className="bg-athos-black text-white rounded-3xl p-6 md:p-10">
          <p className="flex items-center gap-2 text-athos-orange font-black uppercase tracking-widest text-xs mb-3">
            <Bell size={16} /> AvÃ­same
          </p>
          <h2 className="text-2xl md:text-4xl font-black italic uppercase mb-3">Â¿CuÃ¡l es tu prÃ³xima carrera?</h2>
          <p className="text-gray-300 font-bold text-sm mb-6">
            Te avisamos por WhatsApp de las carreras del Eje Cafetero y el Valle, y de las novedades de medalleros. MÃ¡ximo 2 mensajes al mes.
          </p>

          {lEstado === 'ok' ? (
            <p className="font-black text-lg">Â¡Listo, {lNombre.split(' ')[0]}! Te escribimos cuando salga la prÃ³xima. ðŸƒ</p>
          ) : (
            <form onSubmit={enviarLead} className="grid gap-3">
              <div className="grid sm:grid-cols-3 gap-3">
                <input aria-label="Nombre" maxLength={80} value={lNombre} onChange={e => setLNombre(e.target.value)} className={input + ' text-athos-black'} placeholder="Tu nombre" />
                <input aria-label="WhatsApp" inputMode="tel" maxLength={20} value={lWhats} onChange={e => setLWhats(e.target.value)} className={input + ' text-athos-black'} placeholder="WhatsApp" />
                <input aria-label="Ciudad" maxLength={60} value={lCiudad} onChange={e => setLCiudad(e.target.value)} className={input + ' text-athos-black'} placeholder="Ciudad" />
              </div>
              <label className="flex items-start gap-3 text-xs text-gray-300 font-bold cursor-pointer">
                <input type="checkbox" checked={lAcepta} onChange={e => setLAcepta(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#FF4D00]" />
                Acepto que ATHOS guarde mis datos para escribirme por WhatsApp sobre carreras y productos (Ley 1581 de 2012). Puedo pedir que me borren cuando quiera.
              </label>
              <button type="submit" disabled={lEstado === 'enviando'} className="bg-athos-orange text-white font-black uppercase tracking-[0.15em] py-4 rounded-2xl hover:brightness-110 transition disabled:opacity-60">
                {lEstado === 'enviando' ? 'Guardandoâ€¦' : 'AvÃ­same'}
              </button>
              {lEstado === 'error' && (
                <p className="text-sm font-bold">
                  No pudimos guardarlo.{' '}
                  <a href={leadWhatsUrl} target="_blank" rel="noopener noreferrer" className="text-athos-orange underline">EscrÃ­benos por WhatsApp</a> y te anotamos.
                </p>
              )}
            </form>
          )}
        </div>
      </section>
    </article>
  );
};
