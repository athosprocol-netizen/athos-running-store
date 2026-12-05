-- Imágenes de los eventos servidas desde el Storage de Supabase (51 eventos)
-- Generado el 2026-12-04. Reemplaza los enlaces a sitios externos por copias propias.
--
-- ANTES de ejecutarlo: en Supabase (proyecto ATHOS) -> Storage -> bucket product-images,
-- sube a la raíz del bucket TODOS los archivos de scripts/imagenes_eventos/.
-- Si una imagen no se sube, su tarjeta quedará vacía: revisa con la consulta del final.
-- Uso: SQL Editor -> pegar y Run. Es seguro ejecutarlo dos veces.


BEGIN;

UPDATE public.events AS e
SET image = v.image
FROM (VALUES
  ('media-maraton-corazon-del-mundo-2026', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-corazon-del-mundo-2026.webp'),
  ('cartagena-caribbean-10k-2026', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/cartagena-caribbean-10k-2026.webp'),
  ('media-maraton-andina-ccb-2026', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-andina-ccb-2026.jpg'),
  ('adidas-run-the-lights-2026', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/adidas-run-the-lights-2026.webp'),
  ('the-family-run-festival-medellin-2026', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/the-family-run-festival-medellin-2026.jpg'),
  ('media-maraton-de-pitalito-2026', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-de-pitalito-2026.jpg'),
  ('carrera-atletica-navidena-cotrafa-2026', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/carrera-atletica-navidena-cotrafa-2026.webp'),
  ('mariquita-media-maraton-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/mariquita-media-maraton-2027.png'),
  ('correxquilla-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/correxquilla-2027.webp'),
  ('carrera-angel-por-los-animales-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/carrera-angel-por-los-animales-2027.png'),
  ('impact-running-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/impact-running-2027.png'),
  ('carrera-latido-del-llano-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/carrera-latido-del-llano-2027.jpg'),
  ('media-maraton-del-mar-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-del-mar-2027.avif'),
  ('pro-running-barrancabermeja-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/pro-running-barrancabermeja-2027.jpg'),
  ('media-maraton-del-huila-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-del-huila-2027.jpg'),
  ('media-maraton-del-quindio-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-del-quindio-2027.webp'),
  ('media-maraton-de-buga-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-de-buga-2027.jpg'),
  ('corre-mi-tierra-medellin-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/corre-mi-tierra-medellin-2027.webp'),
  ('the-rock-trail-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/the-rock-trail-2027.jpg'),
  ('maraton-de-cali-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/maraton-de-cali-2027.jpg'),
  ('media-maraton-de-quibdo-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-de-quibdo-2027.jpg'),
  ('chicamocha-canyon-race-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/chicamocha-canyon-race-2027.avif'),
  ('media-maraton-del-cauca-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-del-cauca-2027.webp'),
  ('media-maraton-de-bogota-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-de-bogota-2027.webp'),
  ('no-te-detengas-24h-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/no-te-detengas-24h-2027.jpg'),
  ('maraton-medellin-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/maraton-medellin-2027.avif'),
  ('media-maraton-entre-montanas-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-entre-montanas-2027.avif'),
  ('sierra-nevada-fest-cocuy-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/sierra-nevada-fest-cocuy-2027.jpg'),
  ('media-maraton-de-tulua-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-de-tulua-2027.webp'),
  ('media-maraton-puerto-gaitan-2026', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-puerto-gaitan-2026.webp'),
  ('pastas-la-muneca-10k-verde-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/pastas-la-muneca-10k-verde-2027.webp'),
  ('maraton-de-barranquilla-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/maraton-de-barranquilla-2027.webp'),
  ('enel-night-race-10k-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/enel-night-race-10k-2027.webp'),
  ('cristal-run-fest-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/cristal-run-fest-2027.webp'),
  ('cucuta-run-fest-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/cucuta-run-fest-2027.webp'),
  ('carrera-de-las-rosas-bogota-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/carrera-de-las-rosas-bogota-2027.webp'),
  ('carrera-orquidea-de-oro-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/carrera-orquidea-de-oro-2027.webp'),
  ('guau-trail-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/guau-trail-2027.webp'),
  ('vuelta-atletica-a-la-isla-de-san-andres-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/vuelta-atletica-a-la-isla-de-san-andres-2027.webp'),
  ('maraton-dulima-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/maraton-dulima-2027.webp'),
  ('corremitierra-barranquilla-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/corremitierra-barranquilla-2027.webp'),
  ('granadillo-race-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/granadillo-race-2027.webp'),
  ('carrera-de-las-rosas-barranquilla-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/carrera-de-las-rosas-barranquilla-2027.webp'),
  ('carrera-atletica-vitaltech-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/carrera-atletica-vitaltech-2027.webp'),
  ('the-desert-marathon-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/the-desert-marathon-2027.webp'),
  ('amazonas-river-trail-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/amazonas-river-trail-2027.webp'),
  ('21k-covenas-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/21k-covenas-2027.webp'),
  ('media-maraton-de-duitama-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-de-duitama-2027.webp'),
  ('carrera-kmaleon-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/carrera-kmaleon-2027.webp'),
  ('carrera-de-las-rosas-medellin-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/carrera-de-las-rosas-medellin-2027.webp'),
  ('media-maraton-del-cafe-2027', 'https://beiatvntfbmdafhjpwyn.supabase.co/storage/v1/object/public/product-images/media-maraton-del-cafe-2027.webp')
) AS v(slug, image)
WHERE e.slug = v.slug;

COMMIT;

-- Comprobación: lista los eventos y su imagen; abre algunas direcciones para ver que cargan.
SELECT slug, image FROM public.events WHERE date >= '2026-12-01' ORDER BY date;
