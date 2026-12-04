-- Imágenes oficiales de las carreras de 2027 (reemplazan las fotos genéricas de Unsplash)
-- Generado el 2026-12-04 a partir de la página enlazada en external_url de cada evento
-- (og:image o banner principal). Se enlazan directo, sin descargarlas.
-- Revisadas una por una: se descartaron logos, recortes, anuncios y enlaces que caducan.
-- Uso: Supabase -> SQL Editor -> pegar y Run. Es seguro ejecutarlo dos veces.
--
-- Sin imagen oficial utilizable (se quedan con la de Unsplash):
--   trail-caldas-camino-de-los-pajaros-2027, carrera-orquidea-de-oro-2027 (Google Forms)
--   granadillo-race-2027, cucuta-run-fest-2027, carrera-kmaleon-2027 (Instagram)
--   guau-trail-2027, amazonas-river-trail-2027 (el sitio bloquea el acceso, 403)
--   media-maraton-de-duitama-2027 (sitio caído, 503)
--   pastas-la-muneca-10k-verde-2027, enel-night-race-10k-2027, corremitierra-barranquilla-2027 (sin imagen de la carrera)
--   maraton-de-barranquilla-2027 (solo un fondo abstracto), cristal-run-fest-2027 (anuncio de descuento)
--   carrera-atletica-vitaltech-2027 (enlace firmado que caduca en 30 min)
--   carrera-de-las-rosas-barranquilla/bogota/medellin-2027 (logos o recortes sin fondo)
--   21k-covenas-2027 (logo), media-maraton-del-cafe-2027 (texto sobre fondo transparente)
--
-- Nota: correxquilla-2027 es un afiche vertical (la tarjeta mostrará la franja central).

BEGIN;

UPDATE public.events AS e
SET image = v.image
FROM (VALUES
  ('mariquita-media-maraton-2027', 'https://running-services-production-file-uploads.s3.us-east-1.amazonaws.com/users/75/uploads/19e45cee-162d-42cf-8067-97e129958c48.png'),
  ('correxquilla-2027', 'https://travesiadeportiva.com/wp-content/uploads/2026/10/corre-x-quilla-2027.webp'),
  ('carrera-angel-por-los-animales-2027', 'https://z3f8maj0ynz5eeuq.public.blob.vercel-storage.com/production_org_gpHW7SD8OzsDp7GrKXWah/1791466736019_udqgo6rfue.png'),
  ('impact-running-2027', 'https://impact-running.com/opengraph-image?31953496327c398c'),
  ('carrera-latido-del-llano-2027', 'https://storage.googleapis.com/respira-run-media-prod/media/events/banners/banner_carrera-latido-del-llano_1791897910.jpeg'),
  ('media-maraton-del-mar-2027', 'https://mediamaratondelmar.com/cdn/shop/files/Imagen_tienda.png?v=1774982595'),
  ('media-maraton-del-huila-2027', 'https://d1codag858mycf.cloudfront.net/eventos/mmh_mmdh/91d3dcb91c163371b03e446f792419ee.jpeg'),
  ('pro-running-barrancabermeja-2027', 'https://api.sportsx.com.co/p/og/eventos/pro-running-barrancabermeja?v=ba30a8d9'),
  ('media-maraton-del-quindio-2027', 'https://carrerasrunning.com/api/public/media/807d7d3c-89bb-4df3-b4b5-ede198dbbbf5'),
  ('media-maraton-de-buga-2027', 'https://running-services-production-file-uploads.s3.us-east-1.amazonaws.com/users/6/uploads/80be386e-08ab-444a-bc1d-a86d04714b49.jpeg'),
  ('corre-mi-tierra-medellin-2027', 'https://carrerasrunning.com/api/public/media/b26b5da0-911d-4e51-a8ed-eaa0ba25fe32'),
  ('maraton-de-cali-2027', 'https://maratondecali.co/wp-content/uploads/2025/04/16Marzo-MaratonCali-MIBUC-155.jpg'),
  ('vuelta-atletica-a-la-isla-de-san-andres-2027', 'https://carrerasrunning.com/api/public/media/c511ba19-8197-4a1e-a8c7-990e85c4fad2'),
  ('the-rock-trail-2027', 'https://turetoya.com/api/og-imagen.php?r=the-rock-trail-2027&v=8aceaa94'),
  ('the-desert-marathon-2027', 'https://carrerasrunning.com/api/public/media/b2b8d44c-490b-4eaf-985c-a1fc7b8a72ae'),
  ('media-maraton-de-quibdo-2027', 'https://storage.googleapis.com/respira-run-media-prod/media/events/banners/banner_media-maraton-de-quibdo-5ta-edicion_1782242072.jpeg'),
  ('chicamocha-canyon-race-2027', 'https://carrerasrunning.com/api/public/media/e2e39b2c-294e-40e9-bc5d-568e04de07bc'),
  ('maraton-dulima-2027', 'https://carrerasrunning.com/api/public/media/7ecb10f0-c803-4d10-9a2f-3b322515e7dd'),
  ('new-balance-media-maraton-de-cali-2027', 'https://carrerasrunning.com/api/public/media/cf6de1b5-4e0b-46e6-93e4-dac4a8b09286'),
  ('media-maraton-del-cauca-2027', 'https://carrerasrunning.com/api/public/media/b493b1c8-0580-4c32-b65f-d6766b5a7ccc'),
  ('media-maraton-de-bogota-2027', 'https://carrerasrunning.com/api/public/media/4c16ec4c-3853-44c5-a195-d57ae7e13225'),
  ('no-te-detengas-24h-2027', 'https://turetoya.com/api/og-imagen.php?r=no-te-detengas-24h-2027&v=59dece58'),
  ('sierra-nevada-fest-cocuy-2027', 'https://turetoya.com/api/og-imagen.php?r=sierra-nevada-fest-cocuy-2027&v=7adc970d'),
  ('maraton-medellin-2027', 'https://maratonmedellin.com/cdn/shop/files/Imagen_Shopify.png?v=1796230460'),
  ('media-maraton-entre-montanas-2027', 'https://dev.mmem.com.co/Images/2026/gallery/F1-MIBUC%20%28198%29.avif'),
  ('media-maraton-de-tulua-2027', 'https://mediamaratontulua.com/wp-content/uploads/2026/04/KS-MERCHMMT26-00743-1200x800.jpg')
) AS v(slug, image)
WHERE e.slug = v.slug;

COMMIT;

-- Comprobación: debe mostrar 26 filas con la imagen nueva
SELECT slug, image FROM public.events
WHERE slug LIKE '%-2027' AND image NOT LIKE 'https://images.unsplash.com/%'
ORDER BY date;
