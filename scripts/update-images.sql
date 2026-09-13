-- ============================================================
-- UPDATE unique images for all tours, destinations, and guides
-- Run: npx wrangler d1 execute serendib-d1 --remote --file=./scripts/update-images.sql
-- ============================================================

-- ── TOURS ──────────────────────────────────────────────────

UPDATE tours SET image = 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'island-signature-journey';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1704797389166-c7dac99fc633?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'tea-country-by-rail';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1561731216-c3a4d99437d5?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'wild-south-safari';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'ancient-kingdoms-weekender';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'ella-active-escape';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'family-wildlife-week';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'galle-fort-coastal';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'knuckles-wilderness';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'east-coast-lagoon';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'colombo-city-flavours';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'wilpattu-quiet-safari';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'ayurveda-reset-week';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1584810359583-96fc3448beaa?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'sigiriya-weekend-day';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1546708973-b339540b5162?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'galle-fort-day';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'udawalawe-elephant-day';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'yala-safari-weekend';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'mirissa-coast-day';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'bentota-lagoon-weekend';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'ella-peak-day';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'ella-trail-weekend';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'horton-plains-day';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1512100356356-de1b84283e18?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'tea-country-overnight';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'bentota-spa-day';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'bentota-wellness-weekend';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'colombo-spice-day';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'island-grand-circuit';

-- Also fix any slug variants that may exist with suffixes (e.g. -445, -123, etc.)
-- These catch tours that were re-seeded with random suffixes
UPDATE tours SET image = 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'kandy-hill-country%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'island-signature-journey%' AND slug != 'island-signature-journey';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1704797389166-c7dac99fc633?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'tea-country-by-rail%' AND slug != 'tea-country-by-rail';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1561731216-c3a4d99437d5?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'wild-south-safari%' AND slug != 'wild-south-safari';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'ancient-kingdoms%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'ella-active-escape%' AND slug != 'ella-active-escape';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'family-wildlife%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'galle-fort-coastal%' AND slug != 'galle-fort-coastal';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'knuckles-wilderness%' AND slug != 'knuckles-wilderness';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'east-coast-lagoon%' AND slug != 'east-coast-lagoon';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'colombo-city-flavours%' AND slug != 'colombo-city-flavours';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'wilpattu-quiet-safari%' AND slug != 'wilpattu-quiet-safari';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'ayurveda-reset%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1584810359583-96fc3448beaa?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'sigiriya-weekend%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1546708973-b339540b5162?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'galle-fort-day%' AND slug != 'galle-fort-day';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'udawalawe-elephant%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'yala-safari%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'mirissa-coast%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'bentota-lagoon%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'ella-peak%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'ella-trail%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'horton-plains%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1512100356356-de1b84283e18?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'tea-country-overnight%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'bentota-spa%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'bentota-wellness%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'colombo-spice%';
UPDATE tours SET image = 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug LIKE 'island-grand%';

-- ── DESTINATIONS ────────────────────────────────────────────

UPDATE destinations SET image = 'https://images.unsplash.com/photo-1580674285054-bed31e145f59?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'ella' OR name = 'Ella';
UPDATE destinations SET image = 'https://images.unsplash.com/photo-1612862862126-865765df2ded?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'sigiriya' OR name = 'Sigiriya';
UPDATE destinations SET image = 'https://images.unsplash.com/photo-1589802829985-817e51171b92?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'yala' OR name = 'Yala';
UPDATE destinations SET image = 'https://images.unsplash.com/photo-1546708973-b339540b5162?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'galle' OR name = 'Galle';
UPDATE destinations SET image = 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'kandy' OR name = 'Kandy';
UPDATE destinations SET image = 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'mirissa' OR name = 'Mirissa';
UPDATE destinations SET image = 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'wilpattu' OR name = 'Wilpattu';
UPDATE destinations SET image = 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'arugam-bay' OR name = 'Arugam Bay';
UPDATE destinations SET image = 'https://images.unsplash.com/photo-1590523741831-ab7e8b8f9c7f?w=1200&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'colombo' OR name = 'Colombo';

-- ── GUIDES ──────────────────────────────────────────────────

UPDATE guides SET image = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'kasun-perera';
UPDATE guides SET image = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'nadeesha-silva';
UPDATE guides SET image = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'malith-jayawardena';
UPDATE guides SET image = 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'ishara-fernando';
UPDATE guides SET image = 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'ranjani-de-silva';
UPDATE guides SET image = 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=400&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'tharindu-bandara';
UPDATE guides SET image = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'amaya-wickramasinghe';
UPDATE guides SET image = 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'dilshan-perera';
UPDATE guides SET image = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80', updated_at = CURRENT_TIMESTAMP WHERE slug = 'samantha-jayasuriya';
