# ATHOS Running Store — athosrun.co

Tienda de running y directorio de eventos de running en Colombia.

- SPA con Vite + React 19 + TypeScript, publicada en Vercel desde `main`.
- Datos en Supabase (`beiatvntfbmdafhjpwyn`): productos, eventos, banners, reseñas y pedidos.
- Correos de pedidos con EmailJS.
- `api/sitemap.js` genera `/sitemap.xml` a partir de los productos y eventos.
- `middleware.js` agrega meta SEO para los bots.

## Trabajar en local

```
npm install
npm run dev
```

Las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` van en `.env.local`, y ese archivo no se sube al repositorio.

Los cambios de la base se guardan como archivos `.sql` en `scripts/` y se ejecutan en Supabase → SQL Editor.
