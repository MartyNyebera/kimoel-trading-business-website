-- ============================================================================
-- Fix product image URLs.
-- The images were uploaded to the bucket with their ORIGINAL names (with spaces),
-- but the seeded rows pointed at renamed "slug" files that don't exist.
-- This repoints each row at the file that is actually in the bucket.
-- Run once in the Supabase SQL Editor.
-- ============================================================================

update public.products set image =
  'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/Electrical%20Supplies.jpg'
  where slug = 'electrical-supply';

update public.products set image =
  'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/Electrical%20Panel.png'
  where slug = 'electrical-panel';

update public.products set image =
  'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/Cable%20Tray.jpg'
  where slug = 'cable-tray';

update public.products set image =
  'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/AC%20Motors%20and%20Gear%20Motors.png'
  where slug = 'ac-motors';

update public.products set image =
  'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/Bearing%20and%20Seal.jpg'
  where slug = 'bearings-seals';

update public.products set image =
  'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/Pneumatic%20Cylinder%20Accessories.jpg'
  where slug = 'pneumatic-accessories';

update public.products set image =
  'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/Conveyor%20System.png'
  where slug = 'conveyor-system';

update public.products set image =
  'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/Jigs%20and%20Fixtures.png'
  where slug = 'jigs-fixtures';

-- Verify:
-- select slug, image from public.products order by slug;
