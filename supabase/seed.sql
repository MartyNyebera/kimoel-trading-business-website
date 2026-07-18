-- ============================================================================
-- Seed the 8 existing products into Supabase.
-- Run AFTER setup.sql, and AFTER uploading the 8 images to the
-- 'product-images' bucket (see supabase/README.md, step 5).
--
-- BEFORE RUNNING: replace every "YOUR_PROJECT_REF" below with your project ref
-- (the subdomain in your Project URL, e.g. https://abcd1234.supabase.co -> abcd1234).
-- Use your editor's Find & Replace. The image filenames below assume you
-- uploaded each image renamed to "<slug>.<ext>" as listed in README.md.
-- ============================================================================

insert into public.products
  (slug, title, description, image, image_alt, category, brand, model, type, about, specifications)
values
('electrical-supply', 'Electrical Supply',
 'Complete solutions for industrial and commercial use.',
 'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/electrical-supply.jpg',
 'Electrical supply', 'Electrical', 'KIMOEL', 'KES-2024', 'Electrical Components',
 'Comprehensive electrical supply solutions designed for industrial and commercial applications. Our products meet international safety standards and provide reliable performance in demanding environments.',
 array['Voltage Range: 220V-480V','Frequency: 50/60 Hz','Operating Temperature: -40°C to +85°C','IP Rating: IP67','Certification: ISO 9001, IEC 60364','Warranty: 2 years']),

('electrical-panel', 'Electrical Panel',
 'Durable and safe panels for power distribution.',
 'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/electrical-panel.png',
 'Electrical panel', 'Electrical', 'KIMOEL', 'KEP-2024', 'Power Distribution',
 'Heavy-duty electrical panels engineered for safe and efficient power distribution. Features robust construction, advanced protection mechanisms, and easy maintenance access.',
 array['Rated Current: 100A-400A','Short Circuit Rating: 25kA-65kA','Material: Cold-rolled steel with powder coating','Protection: IP54 (standard), IP65 (optional)','Busbar Material: High conductivity copper','Standards: IEC 61439, UL 891']),

('cable-tray', 'Cable Tray',
 'Reliable cable trays for safe wiring management.',
 'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/cable-tray.jpg',
 'Cable tray', 'Electrical', 'KIMOEL', 'KCT-2024', 'Cable Management',
 'Premium cable tray systems designed for organized and secure cable routing. Ideal for industrial facilities, commercial buildings, and infrastructure projects.',
 array['Material: Galvanized steel / Aluminum / Stainless steel','Load Capacity: 50-200 kg/m','Standard Length: 3 meters','Finish: Hot-dip galvanized or powder coated','Temperature Range: -50°C to +150°C','Corrosion Resistance: Salt spray tested 1000+ hours']),

('ac-motors', 'AC Motors and Gear Motors',
 'Industrial-grade motors built for durability.',
 'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/ac-motors.png',
 'AC motor', 'Mechanical Components', 'KIMOEL', 'KAM-2024', 'Electric Motors',
 'High-performance AC motors and gear motors designed for industrial applications. Built with precision engineering for maximum efficiency and longevity in demanding environments.',
 array['Power Range: 0.25kW to 315kW','Speed: 750-3600 RPM','Efficiency: IE3/IE4 (Premium Efficiency)','Protection: IP55/IP65','Insulation Class: F/H','Mounting: B3, B5, B14 foot/flange mounted']),

('bearings-seals', 'Bearings & Seals',
 'Durable bearings and seals for precision.',
 'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/bearings-seals.jpg',
 'Bearings and seals', 'Mechanical Components', 'KIMOEL', 'KBS-2024', 'Mechanical Components',
 'Precision-engineered bearings and seals providing reliable performance for rotating machinery. Designed to reduce friction and extend equipment life.',
 array['Bearing Types: Ball, Roller, Tapered, Spherical','Size Range: 10mm to 1000mm bore diameter','Material: Chrome steel, stainless steel, ceramic hybrid','Lubrication: Grease or oil lubricated options','Load Capacity: Dynamic loads up to 5000 kN','Operating Temperature: -40°C to +200°C']),

('pneumatic-accessories', 'Pneumatic Cylinder Accessories',
 'High-quality pneumatic parts for automation systems.',
 'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/pneumatic-accessories.jpg',
 'Pneumatics', 'Automation & Pneumatics', 'KIMOEL', 'KPA-2024', 'Pneumatic Components',
 'Comprehensive range of pneumatic cylinder accessories designed for automation systems. Provides smooth operation and precise control in industrial applications.',
 array['Operating Pressure: 1-10 bar','Cylinder Bore: 20mm to 320mm','Stroke Length: 25mm to 2000mm','Port Size: M5 to G1/2','Temperature Range: -20°C to +80°C','Cycle Life: 10+ million cycles']),

('conveyor-system', 'Conveyor System',
 'Custom conveyor systems for industrial use.',
 'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/conveyor-system.png',
 'Conveyor system', 'Systems & Tooling', 'KIMOEL', 'KCS-2024', 'Material Handling',
 'Custom-designed conveyor systems optimized for specific industrial applications. Built for efficiency, durability, and seamless integration with existing production lines.',
 array['Load Capacity: 50-2000 kg/m','Speed: 0.1-2.5 m/s (variable)','Width: 300mm to 2000mm','Length: Customizable up to 100m','Drive System: AC motor with VFD control','Frame Material: Stainless steel / Powder coated steel']),

('jigs-fixtures', 'Jigs and Fixtures',
 'Precision jigs and fixtures for manufacturing.',
 'https://kvbdiaxhzfoxkgqxxeae.supabase.co/storage/v1/object/public/product-images/jigs-fixtures.png',
 'Jigs and fixtures', 'Systems & Tooling', 'KIMOEL', 'KJF-2024', 'Manufacturing Tools',
 'Custom-engineered jigs and fixtures designed to enhance manufacturing precision and efficiency. Built to exact specifications for optimal production performance.',
 array['Material: Tool steel, aluminum alloys, composites','Precision: ±0.01mm tolerance','Hardness: 45-65 HRC (heat treated)','Custom Design: CAD/CAM engineered','Quick Change: Tool-less changeover options','Application: CNC, drilling, assembly, inspection'])

on conflict (slug) do nothing;
