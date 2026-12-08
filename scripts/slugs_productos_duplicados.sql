-- Productos con el mismo slug (revisado el 2026-12-08 con la API pública).
-- Con slugs repetidos, la URL /tienda/producto/<slug> siempre abre el primero que encuentra,
-- así que los demás no tienen enlace propio y el sitemap repite la URL.
-- Esto solo les da un slug distinto; no cambia nombres, precios ni stock.
-- Si alguno es un duplicado que sobra, mejor ocultarlo o borrarlo desde el panel Admin.
--
--   id         nombre                          precio   creado
--   4i2b5y71h  Medallero Modular               130.000  2026-02-23  (se queda con medallero-modular)
--   70wva7evk  Medallero Modular                50.000  2026-02-27
--   9cjcetp41  Medallero modular               200.000  2026-05-10
--   upsy0ofq5  Mangas Running - SportFitness    56.000  2026-05-26  (se queda con mangas-running-sportfitness)
--   gs1qd52cw  Mangas Running - Sportfitness    40.000  2026-05-26

update products set slug = 'medallero-modular-2'           where id = '70wva7evk' and slug = 'medallero-modular';
update products set slug = 'medallero-modular-3'           where id = '9cjcetp41' and slug = 'medallero-modular';
update products set slug = 'mangas-running-sportfitness-2' where id = 'gs1qd52cw' and slug = 'mangas-running-sportfitness';

-- Comprobación: no debe devolver filas.
select slug, count(*) from products group by slug having count(*) > 1;
