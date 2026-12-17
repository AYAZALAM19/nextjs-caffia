-- SEO fixes, 17 Dec 2026. For YOU to run on the production database (Supabase SQL editor).
-- Claude did not run any of this. Run each numbered block on its own, and read the check first.
-- Table and column names are from caffia-backend/prisma/schema.prisma ("Product", camelCase columns).


-- =====================================================================================
-- 1) REQUIRED: restore the Turkish Hazelnut slug
-- =====================================================================================
-- Check (expect exactly one row: id 6, slug turkishhazelnut; and no row with the hyphen):
SELECT id, name, slug, "isActive" FROM "Product" WHERE slug IN ('turkishhazelnut', 'turkish-hazelnut');

BEGIN;
UPDATE "Product"
   SET slug = 'turkish-hazelnut', "updatedAt" = now()
 WHERE id = 6 AND slug = 'turkishhazelnut';
-- expect: UPDATE 1.  If it says UPDATE 0, run ROLLBACK; and tell me what the check showed.
COMMIT;

-- After this:
--   /product/turkish-hazelnut          -> 200 (the URL Google and the site links use)
--   /product/turkishhazelnut           -> 308 to /product/turkish-hazelnut (the site does this by itself,
--                                          because the backend now answers 404 for the old slug)
--   /sitemap.xml updates within an hour (it is rebuilt hourly)
-- The cart and orders point at variants by id, so existing carts and orders are not affected.
-- Undo: the same UPDATE the other way round (and remove the redirect entry in product-redirect.ts).


-- =====================================================================================
-- 2) RECOMMENDED: French Vanilla title (brief 1.3)
-- =====================================================================================
-- The admin value (seoTitle) wins over anything in the code, so this one has to be set here.
-- Current value: 'French Vanilla Instant Coffee Powder | Caffia'
UPDATE "Product"
   SET "seoTitle" = 'French Vanilla Coffee: Instant, Freeze Dried | Caffia', "updatedAt" = now()
 WHERE slug = 'french-vanilla';
-- expect: UPDATE 1


-- =====================================================================================
-- 3) OPTIONAL: Original Classic subtitle (brief 1.5)
-- =====================================================================================
-- The site already shows "Freeze Dried Instant Coffee · Medium Roast · No Chicory" from its own copy.
-- Run this only if you also want the database description (shown in the admin and used as a
-- fallback for search snippets) to stop saying "Flavoured Coffee". The site joins the " | " parts
-- with " · ".
UPDATE "Product"
   SET description = 'Freeze Dried Instant Coffee | Medium Roast | No Chicory', "updatedAt" = now()
 WHERE slug = 'original-classic';


-- =====================================================================================
-- 4) OPTIONAL: Turkish Hazelnut page content in the database (brief 2.2)
-- =====================================================================================
-- The row had no page content at all (aboutHtml, how-to, faqs, details, h1, seoDescription were NULL),
-- which is why the page was thin. The site now shows the brief's copy from its own code whenever these
-- are empty, so the page is complete without this block. Run it if you want the admin to be the single
-- place to edit the copy: once these columns are filled they replace the code copy.
-- Run block 1 first (it matches on the new slug).
UPDATE "Product"
   SET "h1" = 'Turkish Hazelnut Instant Coffee',
       "seoDescription" = 'Hazelnut instant coffee with a nutty, rich flavour and a smooth medium roast. Freeze dried, good hot or cold. 50g and 100g jars.',
       "aboutHtml" = $q$<p>Caffia Turkish Hazelnut is a freeze dried instant coffee with a nutty hazelnut flavour. The medium roast keeps the cup smooth, so the hazelnut comes through with milk or over ice. You do not need a syrup or a coffee machine.</p><ul><li>Flavour: nutty and rich</li><li>Roast: medium</li><li>Type: freeze dried granules that dissolve easily</li><li>Two sizes: 50g makes up to 25 cups, 100g up to 50 cups</li></ul>$q$,
       "howToHot" = E'Add 1 teaspoon to a cup.\nStir in 1 tablespoon of hot water until dissolved.\nPour in 120 ml of hot milk or hot water. Add sugar to taste.',
       "howToCold" = E'Dissolve 1 teaspoon in 1 tablespoon of warm water.\nFill a glass with ice and add 120 ml of chilled milk.\nPour in the coffee and stir.',
       "details" = '{"type": "Freeze dried", "roast": "Medium", "cupsPerPack": "Up to 25 cups (50g), up to 50 cups (100g)"}'::jsonb,
       "faqs" = $q$[
         {"q": "What does hazelnut coffee taste like?", "a": "It has a nutty, slightly sweet aroma on top of the usual coffee taste."},
         {"q": "Is this the same as Turkish coffee?", "a": "No. Turkish coffee is finely ground coffee simmered in a pot. This is a hazelnut flavoured instant coffee that dissolves in hot water or milk."},
         {"q": "Can I use it for cold coffee?", "a": "Yes. Dissolve it in a little warm water first, then add ice and chilled milk."},
         {"q": "How many cups does one jar make?", "a": "Up to 25 cups from 50g and up to 50 cups from 100g, using about 2g per cup."}
       ]$q$::jsonb,
       "updatedAt" = now()
 WHERE slug = 'turkish-hazelnut';
-- expect: UPDATE 1
