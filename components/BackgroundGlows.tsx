import React from 'react';

// Fondo con los mismos resplandores (naranja arriba a la izquierda, gris abajo a la derecha), pero hecho con
// degradados radiales quietos. Antes eran círculos con blur de 120-150 px, mix-blend y animación de pulso:
// el navegador tenía que repintarlos sin parar y en celulares sencillos la página tardaba en verse nítida.
export const BackgroundGlows = () => {
    return (
        <div
            className="fixed inset-0 z-0 pointer-events-none"
            style={{
                background: [
                    'radial-gradient(ellipse 55% 55% at 10% 0%, rgba(255, 77, 0, 0.09), transparent 70%)',
                    'radial-gradient(ellipse 60% 60% at 95% 100%, rgba(156, 163, 175, 0.10), transparent 70%)',
                    'radial-gradient(circle 30vw at 50% 50%, rgba(255, 77, 0, 0.03), transparent 70%)',
                ].join(', '),
            }}
        />
    );
};
