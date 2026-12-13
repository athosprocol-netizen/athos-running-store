-- Cambios de productos de diciembre 2026 (decisiones del 9-dic). Preparado por Claude el 11-dic-2026.
-- Se corre UNA vez en Supabase -> SQL Editor (proyecto beiatvntfbmdafhjpwyn). No toca precios salvo el Multifuncional.

begin;

-- 1. Multifuncional: $150.000 y descripción propia (hoy comparte el texto del porta-dorsal de $30.000).
update products
set price = 150000,
    description = 'El medallero que cuenta toda tu historia como runner. Lleva tu nombre y tu frase, un panel con tus mejores tiempos en 5K, 10K, 21K y 42K, un porta dorsal para tu carrera favorita y espacio para hasta 30 medallas.

Hecho para ti: lo diseñamos con tus datos y te enviamos una vista previa antes de imprimirlo. La personalización va incluida.
Impreso en 3D en PLA en Cartago (Valle), en el color que prefieras. Te llega armado, listo para colgar de un clavo o tornillo.

Elaboración aprox. 1 semana · Envío gratis a toda Colombia · Garantía de 30 días.
Ideal para regalar a ese runner que tiene las medallas en un cajón.'
where id = 'e3pab3d1n';

-- 2. Los tres modulares tenían el mismo slug "medallero-modular": cada uno abre ahora su propia página.
--    El de $130.000 conserva "medallero-modular" para no romper los enlaces ya compartidos.
--    Reemplaza a scripts/slugs_productos_duplicados.sql (si ya corriste ese, este igual funciona).
update products set slug = 'medallero-modular-inicial',  name = 'Medallero Modular Inicial'          where id = '70wva7evk';  -- $50.000
update products set                                      name = 'Medallero Modular Panal con Marcas' where id = '4i2b5y71h';  -- $130.000
update products set slug = 'medallero-modular-gran-panal', name = 'Medallero Modular Gran Panal'     where id = '9cjcetp41';  -- $200.000

-- 3. Medallero Deportivo: es PLA impreso en 3D, no metal.
update products
set description = replace(description, 'Fabricado en metal resistente', 'Impreso en 3D en PLA, resistente y liviano')
where id = 'y5faaye3g';

-- Comprobación: deben salir 5 filas con los datos nuevos.
select id, slug, name, price, left(description, 80) as descripcion
from products
where id in ('e3pab3d1n', '70wva7evk', '4i2b5y71h', '9cjcetp41', 'y5faaye3g');

commit;
