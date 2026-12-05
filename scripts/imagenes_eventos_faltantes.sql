-- Imágenes para los eventos que seguían con foto de Unsplash (22 de 25)
-- Generado el 2026-12-04. Afiche o logo de cada carrera publicado en su ficha de
-- travesiadeportiva.com, revisados uno por uno (fecha de la ficha = fecha del evento).
-- Solo cambia filas que aún tienen Unsplash: no pisa imágenes puestas a mano.
-- Uso: Supabase (proyecto ATHOS) -> SQL Editor -> pegar y Run. Es seguro ejecutarlo dos veces.
--
-- Siguen con Unsplash:
--   new-balance-media-maraton-de-cali-2027 (el afiche trae la fecha de 2026)
--   corre-por-caldas-manizales-2026 (el afiche dice 6 de diciembre; la carrera es el 20)
--   trail-caldas-camino-de-los-pajaros-2027 (la imagen no cargó para revisarla)
-- Son solo logo de la carrera: Puerto Gaitán, Rosas Bogotá y Medellín, San Andrés, Dulima, Granadillo.

BEGIN;

UPDATE public.events AS e
SET image = v.image
FROM (VALUES
  ('media-maraton-puerto-gaitan-2026', 'https://travesiadeportiva.com/wp-content/uploads/2025/11/media-maraton-puerto-gaitan.webp'),
  ('pastas-la-muneca-10k-verde-2027', 'https://travesiadeportiva.com/wp-content/uploads/2025/01/10k-verde-pastas-la-muneca.webp'),
  ('maraton-de-barranquilla-2027', 'https://travesiadeportiva.com/wp-content/uploads/2025/05/maraton-barranquilla-2027.webp'),
  ('enel-night-race-10k-2027', 'https://travesiadeportiva.com/wp-content/uploads/2024/11/enel-night-race-10k-2027-2.webp'),
  ('cristal-run-fest-2027', 'https://travesiadeportiva.com/wp-content/uploads/2026/10/cristal-run-fest-2027.webp'),
  ('cucuta-run-fest-2027', 'https://travesiadeportiva.com/wp-content/uploads/2026/11/cucuta-run-fest-nocturno.webp'),
  ('carrera-de-las-rosas-bogota-2027', 'https://travesiadeportiva.com/wp-content/uploads/2024/12/carrera-de-las-rosas.webp'),
  ('carrera-orquidea-de-oro-2027', 'https://travesiadeportiva.com/wp-content/uploads/2026/11/orquidea-de-oro-antioquia.webp'),
  ('guau-trail-2027', 'https://travesiadeportiva.com/wp-content/uploads/2026/10/el-guau-trail-se-parte-de-la-manada.webp'),
  ('vuelta-atletica-a-la-isla-de-san-andres-2027', 'https://travesiadeportiva.com/wp-content/uploads/2024/07/vuelta-atletica-a-la-isla-san-andres-32-k.webp'),
  ('maraton-dulima-2027', 'https://travesiadeportiva.com/wp-content/uploads/2024/06/maraton-dulima-ibague.webp'),
  ('corremitierra-barranquilla-2027', 'https://travesiadeportiva.com/wp-content/uploads/2024/12/corremitierra-barranquilla-2025-jpg.webp'),
  ('granadillo-race-2027', 'https://travesiadeportiva.com/wp-content/uploads/2025/11/granadillo-race.webp'),
  ('carrera-de-las-rosas-barranquilla-2027', 'https://travesiadeportiva.com/wp-content/uploads/2024/12/carrera-de-las-rosas-barranquilla-2025-png.webp'),
  ('carrera-atletica-vitaltech-2027', 'https://travesiadeportiva.com/wp-content/uploads/2025/11/fun-run-medical-tech.webp'),
  ('the-desert-marathon-2027', 'https://travesiadeportiva.com/wp-content/uploads/2024/10/the-desert-marathon-2027.webp'),
  ('amazonas-river-trail-2027', 'https://travesiadeportiva.com/wp-content/uploads/2026/12/puerto-narino-amazonas-2027.webp'),
  ('21k-covenas-2027', 'https://travesiadeportiva.com/wp-content/uploads/2025/09/21k-covenas-2027.webp'),
  ('media-maraton-de-duitama-2027', 'https://travesiadeportiva.com/wp-content/uploads/2026/10/media-maraton-duitama.webp'),
  ('carrera-kmaleon-2027', 'https://travesiadeportiva.com/wp-content/uploads/2026/10/kmaleon-florida-valle.webp'),
  ('carrera-de-las-rosas-medellin-2027', 'https://travesiadeportiva.com/wp-content/uploads/2024/12/carrera-de-las-rosas.webp'),
  ('media-maraton-del-cafe-2027', 'https://travesiadeportiva.com/wp-content/uploads/2024/12/media-maraton-del-cafe.webp')
) AS v(slug, image)
WHERE e.slug = v.slug
  AND e.image LIKE 'https://images.unsplash.com/%';

COMMIT;

-- Comprobación: deben quedar solo 3 eventos con Unsplash
SELECT slug FROM public.events
WHERE date >= '2026-12-01' AND image LIKE 'https://images.unsplash.com/%'
ORDER BY date;
