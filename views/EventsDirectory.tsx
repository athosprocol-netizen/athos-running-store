import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context';
import { Calendar, MapPin, Search, ChevronRight } from 'lucide-react';

const EVENTS_PER_PAGE = 12;

export const EventsDirectory = () => {
    const { events, selectEvent } = useApp();
    const [searchTerm, setSearchTerm] = useState('');
    const [visibleCount, setVisibleCount] = useState(EVENTS_PER_PAGE);

    const matchesSearch = (event: any, term: string) => {
        if (!term.trim()) return true;
        const searchWords = term.toLowerCase().split(/\s+/).filter(w => w.trim() !== '');
        const eventString = `${event.title} ${event.city} ${event.location || ''}`.toLowerCase();

        return searchWords.every(word => eventString.includes(word));
    };

    const isFutureEvent = (dateString: string) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Include events happening today as upcoming
        return new Date(dateString).getTime() >= today.getTime();
    };

    const allUpcomingEvents = events
        .filter(e => isFutureEvent(e.date) && matchesSearch(e, searchTerm))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const upcomingEvents = allUpcomingEvents.slice(0, visibleCount);
    const remainingEvents = allUpcomingEvents.length - upcomingEvents.length;

    const pastEvents = events
        .filter(e => !isFutureEvent(e.date) && matchesSearch(e, searchTerm))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // --- CALENDAR LOGIC ---
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDayEvents, setSelectedDayEvents] = useState<any[] | null>(null);

    // Manual Touch Scroll for Events List in Mobile
    const eventsListRef = useRef<HTMLDivElement>(null);
    const [touchStart, setTouchStart] = useState(0);
    const [scrollStart, setScrollStart] = useState(0);

    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchStart(e.targetTouches[0].clientY);
        if (eventsListRef.current) {
            setScrollStart(eventsListRef.current.scrollTop);
        }
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (!eventsListRef.current) return;
        const currentTouch = e.targetTouches[0].clientY;
        const diff = touchStart - currentTouch;
        eventsListRef.current.scrollTop = scrollStart + diff;
        e.stopPropagation(); // Prevent Chrome/Safari body scroll
    };

    // Reset day events list if month changes
    useEffect(() => {
        setSelectedDayEvents(null);
    }, [currentMonth]);

    const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
    const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));

    const generateCalendarDays = () => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1;
        const days = [];
        for (let i = 0; i < adjustedFirstDay; i++) {
            days.push(null);
        }
        for (let i = 1; i <= daysInMonth; i++) {
            days.push(new Date(year, month, i));
        }
        return days;
    };

    const isToday = (date: Date) => {
        const today = new Date();
        return date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
    };

    const getEventsForDay = (date: Date) => {
        return events.filter(e => {
            const d = new Date(e.date);
            return d.getDate() === date.getDate() && d.getMonth() === date.getMonth() && d.getFullYear() === date.getFullYear();
        });
    };

    return (
        <div className="pt-24 pb-20 px-6 max-w-[1400px] mx-auto min-h-[80vh] animate-fade-in">
            {/* Header & Search */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-4xl md:text-5xl font-black italic text-athos-black mb-2 uppercase">DIRECTORIO DE <span className="text-athos-orange">EVENTOS</span></h1>
                    <p className="text-gray-500 font-bold max-w-lg">Encuentra tu próximo desafío. Explora el calendario oficial y prepárate para cruzar la meta.</p>
                </div>

                <div className="relative w-full md:w-96">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar carrera o ciudad..."
                        className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-gray-200 text-sm font-bold text-athos-black focus:ring-2 focus:ring-athos-orange/20 shadow-sm"
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setVisibleCount(EVENTS_PER_PAGE); }}
                    />
                </div>
            </div>

            {/* Interactive Calendar Section */}
            <section className="mb-16 bg-white p-4 md:p-12 rounded-[32px] md:rounded-[40px] shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-gray-100 flex flex-col lg:flex-row gap-8 md:gap-12">

                {/* Calendar Grid */}
                <div className="w-full lg:w-1/2">
                    <div className="flex items-center gap-3 mb-4 md:mb-6">
                        <Calendar size={24} className="text-athos-orange md:w-7 md:h-7" />
                        <h2 className="text-2xl md:text-3xl font-black italic text-athos-black uppercase">Calendario</h2>
                    </div>

                    {/* Month Selector */}
                    <div className="flex justify-between items-center mb-4 md:mb-6 px-3 py-2 md:px-4 md:py-3 bg-gray-50 rounded-xl md:rounded-2xl">
                        <button onClick={prevMonth} className="p-1.5 md:p-2 hover:bg-white rounded-lg md:rounded-xl shadow-sm border border-transparent hover:border-gray-200 transition-all text-athos-black hover:text-athos-orange"><ChevronRight size={20} className="rotate-180 md:w-6 md:h-6" /></button>
                        <span className="font-black text-sm md:text-lg uppercase tracking-widest text-athos-black">
                            {currentMonth.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })}
                        </span>
                        <button onClick={nextMonth} className="p-1.5 md:p-2 hover:bg-white rounded-lg md:rounded-xl shadow-sm border border-transparent hover:border-gray-200 transition-all text-athos-black hover:text-athos-orange"><ChevronRight size={20} className="md:w-6 md:h-6" /></button>
                    </div>

                    {/* Calendar Days */}
                    <div className="grid grid-cols-7 gap-2 mb-2 text-center pb-2">
                        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
                            <div key={i} className="text-xs font-black text-gray-400 uppercase">{d}</div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1 md:gap-2">
                        {generateCalendarDays().map((day, idx) => {
                            if (!day) return <div key={idx} className="p-3" />;
                            const dayEvents = getEventsForDay(day);
                            const isCurr = isToday(day);
                            const hasEvents = dayEvents.length > 0;
                            const isMultiple = dayEvents.length > 1;

                            let btnClass = 'p-1.5 md:p-3 w-full aspect-square flex flex-col items-center justify-center rounded-xl md:rounded-2xl relative transition-all ';
                            let style: React.CSSProperties = {};
                            let showDot = false;

                            if (hasEvents) {
                                if (isMultiple) {
                                    btnClass += 'text-white font-bold shadow-md hover:-translate-y-1 border-transparent shadow-inner';
                                    const colors = dayEvents.map(e => (e.gradientColors && e.gradientColors.length > 0) ? e.gradientColors[0] : '#FF4D00');
                                    if (colors.length === 2) {
                                        style = { background: `linear-gradient(135deg, ${colors[0]} 50%, ${colors[1]} 50%)` };
                                    } else if (colors.length === 3) {
                                        style = { background: `linear-gradient(135deg, ${colors[0]} 33.3%, ${colors[1]} 33.3% 66.6%, ${colors[2]} 66.6%)` };
                                    } else {
                                        style = { background: `linear-gradient(135deg, ${colors[0]} 0%, ${colors[1]} 50%, ${colors[2]} 100%)` };
                                    }
                                    showDot = true;
                                } else if (dayEvents[0].gradientColors && dayEvents[0].gradientColors.length > 0) {
                                    btnClass += 'text-white font-bold shadow-md hover:-translate-y-1 border-transparent shadow-inner';
                                    style = { background: `linear-gradient(135deg, ${dayEvents[0].gradientColors.join(', ')})` };
                                } else if (isCurr) {
                                    btnClass += 'bg-athos-black text-white shadow-lg';
                                    showDot = true;
                                } else {
                                    btnClass += 'bg-athos-orange/10 text-athos-black font-bold border border-athos-orange/30 hover:bg-athos-orange/20 hover:-translate-y-1';
                                    showDot = true;
                                }
                            } else if (isCurr) {
                                btnClass += 'bg-athos-black text-white shadow-lg';
                            } else {
                                btnClass += 'text-gray-500 hover:bg-gray-50 border border-gray-100 hover:border-gray-300';
                            }

                            return (
                                <button
                                    key={idx}
                                    onClick={() => {
                                        if (hasEvents) {
                                            if (dayEvents.length === 1) {
                                                selectEvent(dayEvents[0].id);
                                            } else {
                                                setSelectedDayEvents(dayEvents);
                                            }
                                        }
                                    }}
                                    className={btnClass}
                                    style={style}
                                >
                                    <span className={`text-xs md:text-base tracking-tighter ${isCurr || hasEvents ? 'font-black' : 'font-medium'}`}>{day.getDate()}</span>
                                    {showDot && (
                                        <div className="absolute bottom-1 md:bottom-1 w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-athos-orange animate-pulse" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Event List aside */}
                <div className="w-full lg:w-1/2 bg-gray-50 rounded-[24px] md:rounded-[32px] p-3 md:p-8 border border-gray-100 flex-grow">
                    <div
                        ref={eventsListRef}
                        onTouchStart={handleTouchStart}
                        onTouchMove={handleTouchMove}
                        style={{ touchAction: 'none' }}
                        className="h-full max-h-[600px] overflow-y-auto pr-2 custom-scrollbar block"
                    >
                        {selectedDayEvents ? (
                            <>
                                <div className="flex justify-between items-center mb-4 sticky top-0 bg-gray-50 z-[20] pb-4 pt-2">
                                    <h4 className="text-lg font-black text-athos-orange uppercase tracking-widest flex items-center gap-2">
                                        <div className="w-1.5 h-6 bg-athos-orange rounded-full"></div>
                                        Eventos del {new Date(selectedDayEvents[0].date).getDate()}
                                    </h4>
                                    <button onClick={() => setSelectedDayEvents(null)} className="text-xs font-bold text-gray-500 hover:text-athos-black underline">Volver al mes</button>
                                </div>
                                <div className="space-y-4">
                                    {selectedDayEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(e => (
                                        <div
                                            key={e.id}
                                            onClick={() => selectEvent(e.id)}
                                            className="relative flex items-center gap-3 md:gap-4 p-3 md:p-4 overflow-hidden rounded-2xl cursor-pointer transition-all border border-transparent shadow-sm hover:shadow-md hover:-translate-y-1 group bg-white"
                                        >
                                            {/* Background Gradient with Low Opacity */}
                                            <div
                                                className="absolute inset-0 opacity-[0.10] pointer-events-none transition-opacity group-hover:opacity-[0.20]"
                                                style={e.gradientColors && e.gradientColors.length > 0 ? { background: `linear-gradient(135deg, ${e.gradientColors.join(', ')})` } : { backgroundColor: '#f9fafb' }}
                                            />

                                            <div
                                                className={`relative w-14 h-14 md:w-16 md:h-16 bg-white rounded-xl flex flex-col items-center justify-center flex-shrink-0 border z-10 transition-colors ${e.gradientColors ? 'border-transparent shadow-sm' : 'border-gray-100 group-hover:border-athos-orange/30'}`}
                                            >
                                                <span className={`text-[10px] md:text-xs font-bold uppercase leading-none mb-0.5 md:mb-1 ${e.gradientColors ? 'text-gray-500' : 'text-gray-400'}`}>
                                                    {new Date(e.date).toLocaleDateString('es-CO', { month: 'short' }).replace('.', '')}
                                                </span>
                                                <span className={`text-xl md:text-2xl font-black leading-none ${e.gradientColors ? 'text-athos-black' : 'text-athos-orange'}`}>{new Date(e.date).getDate()}</span>
                                            </div>
                                            <div className="relative flex-grow z-10">
                                                <h5 className="font-bold text-[13px] md:text-base text-athos-black leading-tight">{e.title}</h5>
                                                <p className="text-xs md:text-sm text-gray-600 font-medium flex items-center gap-1.5 mt-0.5 md:mt-1"><MapPin size={14} className="text-gray-400 group-hover:text-athos-orange transition-colors" /> {e.city}</p>
                                            </div>
                                            <ChevronRight size={20} className="relative z-10 text-gray-300 group-hover:text-athos-black transition-colors md:w-5 md:h-5 w-4 h-4" />
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="flex items-center gap-2 mb-4 sticky top-0 bg-gray-50 z-[20] pb-4 pt-2">
                                    <div className="w-1.5 h-6 bg-gray-400 rounded-full"></div>
                                    <h4 className="text-lg font-black text-gray-500 uppercase tracking-widest">Eventos del Mes</h4>
                                </div>
                                <div className="space-y-4">
                                    {events.filter(e => {
                                        const d = new Date(e.date);
                                        return d.getMonth() === currentMonth.getMonth() && d.getFullYear() === currentMonth.getFullYear();
                                    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(e => (
                                        <div
                                            key={e.id}
                                            onClick={() => selectEvent(e.id)}
                                            className="relative flex items-center gap-3 md:gap-4 p-3 md:p-4 overflow-hidden rounded-2xl cursor-pointer transition-all border border-transparent shadow-sm hover:shadow-md hover:-translate-y-1 group bg-white"
                                        >
                                            {/* Background Gradient with Low Opacity */}
                                            <div
                                                className="absolute inset-0 opacity-[0.10] pointer-events-none transition-opacity group-hover:opacity-[0.20]"
                                                style={e.gradientColors && e.gradientColors.length > 0 ? { background: `linear-gradient(135deg, ${e.gradientColors.join(', ')})` } : { backgroundColor: '#f9fafb' }}
                                            />

                                            <div
                                                className={`relative w-14 h-14 md:w-16 md:h-16 bg-white rounded-xl flex flex-col items-center justify-center flex-shrink-0 border z-10 transition-colors ${e.gradientColors ? 'border-transparent shadow-sm' : 'border-gray-100 group-hover:border-athos-orange/30'}`}
                                            >
                                                <span className={`text-[10px] md:text-xs font-bold uppercase leading-none mb-0.5 md:mb-1 ${e.gradientColors ? 'text-gray-500' : 'text-gray-400'}`}>
                                                    {new Date(e.date).toLocaleDateString('es-CO', { month: 'short' }).replace('.', '')}
                                                </span>
                                                <span className={`text-xl md:text-2xl font-black leading-none ${e.gradientColors ? 'text-athos-black' : 'text-athos-orange'}`}>{new Date(e.date).getDate()}</span>
                                            </div>
                                            <div className="relative flex-grow z-10">
                                                <h5 className="font-bold text-[13px] md:text-base text-athos-black leading-tight">{e.title}</h5>
                                                <p className="text-xs md:text-sm text-gray-600 font-medium flex items-center gap-1.5 mt-0.5 md:mt-1"><MapPin size={14} className="text-gray-400 group-hover:text-athos-orange transition-colors" /> {e.city}</p>
                                            </div>
                                            <ChevronRight size={20} className="relative z-10 text-gray-300 group-hover:text-athos-black transition-colors md:w-5 md:h-5 w-4 h-4" />
                                        </div>
                                    ))}
                                    {events.filter(e => {
                                        const d = new Date(e.date);
                                        return d.getMonth() === currentMonth.getMonth() && d.getFullYear() === currentMonth.getFullYear();
                                    }).length === 0 && (
                                            <div className="text-center text-sm text-gray-400 py-12 px-6 font-medium italic border-2 border-dashed border-gray-200 rounded-3xl bg-white">
                                                No hay competiciones agendadas para este mes. Explora otros meses en el calendario.
                                            </div>
                                        )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </section>

            {/* Upcoming Events */}
            <section className="mb-16">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-2 h-8 bg-athos-orange rounded-full"></div>
                    <h2 className="text-3xl font-black italic text-athos-black uppercase">Próximos Retos</h2>
                </div>

                {upcomingEvents.length > 0 ? (
                    <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {upcomingEvents.map(event => (
                            <div
                                key={event.id}
                                className="group bg-white rounded-[32px] overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 hover:shadow-[0_20px_40px_rgba(255,77,0,0.1)] hover:-translate-y-2 hover:border-athos-orange/30 transition-all cursor-pointer flex flex-col"
                                onClick={() => selectEvent(event.id)}
                            >
                                <div
                                    className="h-64 overflow-hidden relative bg-gray-100"
                                    style={event.gradientColors ? { background: `linear-gradient(135deg, ${event.gradientColors.join(', ')})` } : {}}
                                >
                                    <div className="absolute inset-0 bg-gradient-to-t from-athos-black/90 via-athos-black/20 to-transparent z-10" />
                                    {event.isFeatured && (
                                        <span className="absolute top-4 left-4 z-20 bg-athos-orange text-white text-[10px] font-black uppercase px-3 py-1.5 rounded-lg shadow-lg">
                                            Destacado
                                        </span>
                                    )}
                                    <img src={event.image || '/imagen_bordes_difuminados.webp'} alt={event.title} loading="lazy" width="800" height="600" className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ${event.gradientColors ? 'mix-blend-overlay opacity-80' : ''}`} style={{ maskImage: 'radial-gradient(ellipse 90% 90% at 50% 50%, black 50%, transparent 100%)', WebkitMaskImage: 'radial-gradient(ellipse 90% 90% at 50% 50%, black 50%, transparent 100%)' }} />
                                    <div className="absolute bottom-4 left-4 z-20">
                                        <h3 className="text-white text-2xl font-black italic tracking-tight">{event.title}</h3>
                                    </div>
                                </div>

                                <div className="p-6 flex-grow flex flex-col justify-between">
                                    <div className="mb-6 space-y-3">
                                        <div className="flex items-center gap-3 text-gray-600 text-sm font-medium">
                                            <Calendar size={18} className="text-athos-orange" />
                                            <span>{new Date(event.date).toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                        </div>
                                        <div className="flex items-center gap-3 text-gray-600 text-sm font-medium">
                                            <MapPin size={18} className="text-athos-orange" />
                                            <span>{event.location}, {event.city}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                        <div className="flex gap-1.5">
                                            {event.distances.map(d => (
                                                <span key={d} className="bg-gray-100 text-athos-black text-[10px] font-black uppercase px-2 py-1 rounded">
                                                    {d}
                                                </span>
                                            ))}
                                        </div>
                                        <button className="bg-athos-black text-white text-xs font-black uppercase tracking-wider px-6 py-3 rounded-xl group-hover:bg-athos-orange transition-colors glow-effect">
                                            Detalles
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-10 text-center">
                        <p className="text-gray-500 text-sm font-bold mb-4" aria-live="polite">
                            Mostrando {upcomingEvents.length} de {allUpcomingEvents.length} carreras
                        </p>
                        {remainingEvents > 0 && (
                            <button
                                type="button"
                                onClick={() => setVisibleCount(count => count + EVENTS_PER_PAGE)}
                                className="bg-athos-black text-white text-sm font-black uppercase tracking-wider px-8 py-4 rounded-xl hover:bg-athos-orange transition-colors"
                            >
                                Ver más carreras
                            </button>
                        )}
                    </div>
                    </>
                ) : (
                    <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-300">
                        <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500 font-bold">No se encontraron carreras próximas con esos criterios.</p>
                    </div>
                )}
            </section>

            {/* Past Events */}
            <section>
                <div className="flex items-center gap-3 mb-8 opacity-60">
                    <div className="w-2 h-8 bg-gray-400 rounded-full"></div>
                    <h2 className="text-3xl font-black italic text-gray-500 uppercase">Carreras Anteriores</h2>
                </div>

                {pastEvents.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {pastEvents.map(event => (
                            <div
                                key={event.id}
                                className="group bg-gray-50 rounded-[24px] p-4 flex gap-4 items-center cursor-pointer hover:bg-gray-100 transition-colors border border-gray-200"
                                onClick={() => selectEvent(event.id)}
                            >
                                <div
                                    className="w-20 h-20 rounded-2xl flex-shrink-0 relative overflow-hidden bg-gray-200 group-hover:shadow-md transition-shadow"
                                    style={event.gradientColors ? { background: `linear-gradient(135deg, ${event.gradientColors.join(', ')})` } : {}}
                                >
                                    <img src={event.image || '/medalleroverde.png'} alt={event.title} className={`w-full h-full object-cover grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all ${event.gradientColors ? 'mix-blend-overlay' : ''}`} style={{ maskImage: 'radial-gradient(ellipse 90% 90% at 50% 50%, black 50%, transparent 100%)', WebkitMaskImage: 'radial-gradient(ellipse 90% 90% at 50% 50%, black 50%, transparent 100%)' }} />
                                </div>
                                <div className="z-10 relative">
                                    <h4 className="font-black italic text-athos-black leading-tight mb-1 group-hover:text-athos-orange transition-colors">{event.title}</h4>
                                    <p className="text-xs font-bold text-gray-400">{new Date(event.date).getFullYear()} • {event.city}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-400 font-medium italic">No hay historial de carreras previas aún.</p>
                )}
            </section>
        </div>
    );
};
