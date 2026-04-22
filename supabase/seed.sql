-- ============================================================================
-- Bridgr seed data for local development
-- ============================================================================
-- Creates: 1 manager, 3 brand users + brands, 15 creator users + creators,
-- 10 products (spread across brands), 1 active cycle, platform links,
-- and featured content for creators.
-- ============================================================================

-- Manager user (manually assigned role per CLAUDE.md)
insert into auth.users (id, email, raw_user_meta_data, created_at, updated_at, instance_id, aud, role)
values (
  '00000000-0000-0000-0000-000000000001',
  'manager@bridgr.dev',
  '{"full_name": "Platform Manager"}',
  now(), now(),
  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'
);

insert into public.users (id, email, role, email_verified)
values ('00000000-0000-0000-0000-000000000001', 'manager@bridgr.dev', 'manager', true);

-- Brand users
insert into auth.users (id, email, raw_user_meta_data, created_at, updated_at, instance_id, aud, role)
values
  ('00000000-0000-0000-0000-000000000010', 'hello@glowlab.dev', '{"full_name": "Sophie Chen"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000011', 'team@purebotanics.dev', '{"full_name": "James Wright"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000012', 'hi@velvetroots.dev', '{"full_name": "Amira Osei"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated');

insert into public.users (id, email, role, email_verified) values
  ('00000000-0000-0000-0000-000000000010', 'hello@glowlab.dev', 'brand', true),
  ('00000000-0000-0000-0000-000000000011', 'team@purebotanics.dev', 'brand', true),
  ('00000000-0000-0000-0000-000000000012', 'hi@velvetroots.dev', 'brand', true);

-- Brands
insert into public.brands (id, user_id, company_name, founder_name, founder_title, founder_bio, category, website, location, visibility_level, application_status, reviewed_by, reviewed_at) values
  ('00000000-0000-0000-0001-000000000001', '00000000-0000-0000-0000-000000000010', 'GlowLab', 'Sophie Chen', 'Founder & CEO', 'Former cosmetic chemist with 12 years in product development.', 'skincare', 'https://glowlab.example.com', 'London', 'product_only', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0001-000000000002', '00000000-0000-0000-0000-000000000011', 'Pure Botanics', 'James Wright', 'Co-Founder', 'Herbalist turned entrepreneur. Plant-based skincare from the Cotswolds.', 'skincare', 'https://purebotanics.example.com', 'Cheltenham', 'open_all', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0001-000000000003', '00000000-0000-0000-0000-000000000012', 'Velvet Roots', 'Amira Osei', 'Creative Director', 'Building inclusive haircare rooted in West African botanicals.', 'haircare', 'https://velvetroots.example.com', 'Birmingham', 'product_only', 'approved', '00000000-0000-0000-0000-000000000001', now());

-- Creator users (15)
insert into auth.users (id, email, raw_user_meta_data, created_at, updated_at, instance_id, aud, role)
values
  ('00000000-0000-0000-0000-000000000020', 'maya@creators.dev', '{"full_name": "Maya Johnson"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000021', 'liam@creators.dev', '{"full_name": "Liam O''Brien"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000022', 'priya@creators.dev', '{"full_name": "Priya Patel"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000023', 'ben@creators.dev', '{"full_name": "Ben Taylor"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000024', 'zara@creators.dev', '{"full_name": "Zara Ahmed"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000025', 'noah@creators.dev', '{"full_name": "Noah Kim"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000026', 'ella@creators.dev', '{"full_name": "Ella Morris"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000027', 'omar@creators.dev', '{"full_name": "Omar Hassan"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000028', 'chloe@creators.dev', '{"full_name": "Chloe Bennett"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000029', 'kai@creators.dev', '{"full_name": "Kai Nakamura"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000030', 'freya@creators.dev', '{"full_name": "Freya Lindgren"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000031', 'rashid@creators.dev', '{"full_name": "Rashid Malik"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000032', 'jess@creators.dev', '{"full_name": "Jess Cooper"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000033', 'daniel@creators.dev', '{"full_name": "Daniel Reeves"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-000000000034', 'nia@creators.dev', '{"full_name": "Nia Williams"}', now(), now(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated');

insert into public.users (id, email, role, email_verified) values
  ('00000000-0000-0000-0000-000000000020', 'maya@creators.dev', 'creator', true),
  ('00000000-0000-0000-0000-000000000021', 'liam@creators.dev', 'creator', true),
  ('00000000-0000-0000-0000-000000000022', 'priya@creators.dev', 'creator', true),
  ('00000000-0000-0000-0000-000000000023', 'ben@creators.dev', 'creator', true),
  ('00000000-0000-0000-0000-000000000024', 'zara@creators.dev', 'creator', true),
  ('00000000-0000-0000-0000-000000000025', 'noah@creators.dev', 'creator', true),
  ('00000000-0000-0000-0000-000000000026', 'ella@creators.dev', 'creator', true),
  ('00000000-0000-0000-0000-000000000027', 'omar@creators.dev', 'creator', true),
  ('00000000-0000-0000-0000-000000000028', 'chloe@creators.dev', 'creator', true),
  ('00000000-0000-0000-0000-000000000029', 'kai@creators.dev', 'creator', true),
  ('00000000-0000-0000-0000-000000000030', 'freya@creators.dev', 'creator', true),
  ('00000000-0000-0000-0000-000000000031', 'rashid@creators.dev', 'creator', true),
  ('00000000-0000-0000-0000-000000000032', 'jess@creators.dev', 'creator', true),
  ('00000000-0000-0000-0000-000000000033', 'daniel@creators.dev', 'creator', true),
  ('00000000-0000-0000-0000-000000000034', 'nia@creators.dev', 'creator', true);

-- Creators
insert into public.creators (id, user_id, display_name, bio, strength_pitch, authority_pillar, sub_niches, product_categories, creator_role, content_approaches, location, visibility_level, application_status, reviewed_by, reviewed_at) values
  ('00000000-0000-0000-0002-000000000001', '00000000-0000-0000-0000-000000000020', 'Maya Johnson', 'Skincare educator sharing evidence-based routines for melanin-rich skin.', 'Breaking down ingredients so you know what actually works.', 'skincare', '{acne,hyperpigmentation}', '{skincare,wellness}', 'influencer', '{tutorials,reviews}', 'London', 'open_to_brands', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0002-000000000002', '00000000-0000-0000-0000-000000000021', 'Liam O''Brien', 'Men''s grooming and skincare. Keeping it simple, keeping it real.', 'No-nonsense grooming content that blokes actually watch.', 'grooming', '{mens_skincare,beard_care}', '{skincare}', 'ugc', '{reviews,unboxing}', 'Manchester', 'open_to_brands', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0002-000000000003', '00000000-0000-0000-0000-000000000022', 'Priya Patel', 'Ayurvedic-inspired beauty meets modern science. Holistic routines for busy lives.', 'Bridging traditional wellness wisdom with clinical skincare.', 'holistic_beauty', '{ayurveda,clean_beauty}', '{skincare,wellness}', 'hybrid', '{tutorials,lifestyle}', 'Leicester', 'open_all', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0002-000000000004', '00000000-0000-0000-0000-000000000023', 'Ben Taylor', 'Fitness and supplement reviewer. Testing so you don''t have to.', 'Honest supplement and wellness product testing.', 'fitness', '{supplements,nutrition}', '{wellness}', 'ugc', '{reviews,comparisons}', 'Bristol', 'open_to_brands', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0002-000000000005', '00000000-0000-0000-0000-000000000024', 'Zara Ahmed', 'Curly hair specialist. Type 3A-4C texture tips and product deep dives.', 'Texture-specific haircare that celebrates natural curls.', 'haircare', '{curly_hair,natural_hair}', '{haircare,skincare}', 'influencer', '{tutorials,grwm}', 'London', 'open_all', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0002-000000000006', '00000000-0000-0000-0000-000000000025', 'Noah Kim', 'Fragrance collector and reviewer. 300+ bottles deep.', 'Translating complex scent profiles into everyday language.', 'fragrance', '{niche_fragrance,designer_fragrance}', '{skincare}', 'influencer', '{reviews,comparisons}', 'Edinburgh', 'open_to_brands', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0002-000000000007', '00000000-0000-0000-0000-000000000026', 'Ella Morris', 'Clean beauty advocate. If I can''t pronounce it, I research it.', 'Making ingredient science accessible and honest.', 'clean_beauty', '{ingredients,sustainability}', '{skincare,wellness}', 'hybrid', '{reviews,tutorials}', 'Brighton', 'open_to_brands', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0002-000000000008', '00000000-0000-0000-0000-000000000027', 'Omar Hassan', 'Wellness and mental health content creator. Self-care is not a luxury.', 'Normalising self-care routines for men.', 'wellness', '{mental_health,self_care}', '{wellness}', 'ugc', '{lifestyle,vlogs}', 'Birmingham', 'open_to_brands', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0002-000000000009', '00000000-0000-0000-0000-000000000028', 'Chloe Bennett', 'Budget beauty finds and drugstore dupes. Great skin on any budget.', 'Proving that effective skincare does not need to cost a fortune.', 'budget_beauty', '{drugstore,dupes}', '{skincare}', 'influencer', '{reviews,hauls}', 'Leeds', 'open_all', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0002-000000000010', '00000000-0000-0000-0000-000000000029', 'Kai Nakamura', 'J-beauty and K-beauty specialist. The best of Asian skincare, explained.', 'Curating Asian beauty innovation for UK audiences.', 'asian_beauty', '{j_beauty,k_beauty}', '{skincare}', 'hybrid', '{tutorials,reviews}', 'London', 'open_to_brands', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0002-000000000011', '00000000-0000-0000-0000-000000000030', 'Freya Lindgren', 'Scandinavian skincare minimalism. Fewer products, better results.', 'The less-is-more approach to genuinely healthy skin.', 'minimalist_beauty', '{minimalism,scandi_beauty}', '{skincare,wellness}', 'influencer', '{lifestyle,tutorials}', 'Oxford', 'open_to_brands', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0002-000000000012', '00000000-0000-0000-0000-000000000031', 'Rashid Malik', 'Barber-turned-creator. Professional grooming tips from behind the chair.', 'Professional grooming expertise made accessible at home.', 'grooming', '{barbering,mens_skincare}', '{skincare,haircare}', 'ugc', '{tutorials,tips}', 'London', 'open_to_brands', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0002-000000000013', '00000000-0000-0000-0000-000000000032', 'Jess Cooper', 'Eczema and sensitive skin advocate. Living proof that flare-ups are not forever.', 'Honest content about managing reactive skin conditions.', 'sensitive_skin', '{eczema,rosacea}', '{skincare}', 'influencer', '{reviews,lifestyle}', 'Cardiff', 'open_all', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0002-000000000014', '00000000-0000-0000-0000-000000000033', 'Daniel Reeves', 'Yoga instructor and wellness creator. Mind-body balance through daily practice.', 'Connecting physical practice with holistic wellness products.', 'yoga', '{mindfulness,fitness}', '{wellness}', 'hybrid', '{lifestyle,tutorials}', 'Bath', 'selective', 'approved', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0002-000000000015', '00000000-0000-0000-0000-000000000034', 'Nia Williams', 'Protective styling and haircare for afro-textured hair. Loc journey documenter.', 'Celebrating and educating on afro-textured hair health.', 'haircare', '{protective_styles,locs}', '{haircare}', 'influencer', '{tutorials,grwm}', 'Nottingham', 'open_to_brands', 'approved', '00000000-0000-0000-0000-000000000001', now());

-- Platform links (at least one per creator for visibility)
insert into public.platform_links (creator_id, platform, handle, url, follower_count_range) values
  ('00000000-0000-0000-0002-000000000001', 'tiktok', '@mayaskincare', 'https://tiktok.com/@mayaskincare', '50k-100k'),
  ('00000000-0000-0000-0002-000000000001', 'instagram', '@maya.glow', 'https://instagram.com/maya.glow', '25k-50k'),
  ('00000000-0000-0000-0002-000000000002', 'youtube', '@liamgrooming', 'https://youtube.com/@liamgrooming', '10k-25k'),
  ('00000000-0000-0000-0002-000000000003', 'instagram', '@priyaholistic', 'https://instagram.com/priyaholistic', '25k-50k'),
  ('00000000-0000-0000-0002-000000000003', 'youtube', '@priyapatel', 'https://youtube.com/@priyapatel', '10k-25k'),
  ('00000000-0000-0000-0002-000000000004', 'tiktok', '@bentests', 'https://tiktok.com/@bentests', '10k-25k'),
  ('00000000-0000-0000-0002-000000000005', 'instagram', '@zaracurls', 'https://instagram.com/zaracurls', '100k-250k'),
  ('00000000-0000-0000-0002-000000000005', 'tiktok', '@zaracurls', 'https://tiktok.com/@zaracurls', '50k-100k'),
  ('00000000-0000-0000-0002-000000000006', 'youtube', '@noahfragrance', 'https://youtube.com/@noahfragrance', '25k-50k'),
  ('00000000-0000-0000-0002-000000000007', 'instagram', '@ellaclean', 'https://instagram.com/ellaclean', '10k-25k'),
  ('00000000-0000-0000-0002-000000000008', 'tiktok', '@omarwellness', 'https://tiktok.com/@omarwellness', '5k-10k'),
  ('00000000-0000-0000-0002-000000000009', 'tiktok', '@chloebudgetbeauty', 'https://tiktok.com/@chloebudgetbeauty', '50k-100k'),
  ('00000000-0000-0000-0002-000000000010', 'instagram', '@kaibeauty', 'https://instagram.com/kaibeauty', '25k-50k'),
  ('00000000-0000-0000-0002-000000000011', 'instagram', '@freyaskin', 'https://instagram.com/freyaskin', '10k-25k'),
  ('00000000-0000-0000-0002-000000000012', 'tiktok', '@rashidbarber', 'https://tiktok.com/@rashidbarber', '25k-50k'),
  ('00000000-0000-0000-0002-000000000013', 'instagram', '@jessskin', 'https://instagram.com/jessskin', '10k-25k'),
  ('00000000-0000-0000-0002-000000000014', 'youtube', '@danielyoga', 'https://youtube.com/@danielyoga', '5k-10k'),
  ('00000000-0000-0000-0002-000000000015', 'tiktok', '@nialocs', 'https://tiktok.com/@nialocs', '25k-50k'),
  ('00000000-0000-0000-0002-000000000015', 'instagram', '@niawilliams', 'https://instagram.com/niawilliams', '10k-25k');

-- Products (10 across 3 brands: 4 GlowLab, 4 Pure Botanics, 2 Velvet Roots)
insert into public.products (id, brand_id, slug, name, tagline, description, category, subcategory, retail_price_pence, commission_rate_pct, target_age_min, target_age_max, target_gender, skin_concerns, status, visibility_level, reviewed_by, reviewed_at) values
  ('00000000-0000-0000-0003-000000000001', '00000000-0000-0000-0001-000000000001', 'glow-serum-c', 'Glow Serum C', 'Vitamin C brightening serum', 'A 15% L-ascorbic acid serum stabilised with vitamin E and ferulic acid. Targets dullness, uneven tone, and early signs of ageing. Lightweight, fast-absorbing texture.', 'skincare', 'serums', 3200, 15.00, 18, 45, 'all', '{dullness,uneven_tone,ageing}', 'approved', 'registered_creators', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0003-000000000002', '00000000-0000-0000-0001-000000000001', 'barrier-repair-cream', 'Barrier Repair Cream', 'Ceramide-rich recovery moisturiser', 'Triple ceramide complex with niacinamide and squalane. Repairs compromised moisture barriers and reduces transepidermal water loss. Fragrance-free.', 'skincare', 'moisturisers', 2800, 15.00, 16, 60, 'all', '{dryness,sensitivity,barrier_damage}', 'approved', 'registered_creators', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0003-000000000003', '00000000-0000-0000-0001-000000000001', 'retinal-night-oil', 'Retinal Night Oil', 'Encapsulated retinaldehyde face oil', 'Next-gen retinoid in a nourishing oil base. Encapsulated retinaldehyde delivers visible results with minimal irritation. For PM use only.', 'skincare', 'treatments', 4500, 20.00, 25, 55, 'all', '{ageing,texture,acne}', 'approved', 'registered_creators', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0003-000000000004', '00000000-0000-0000-0001-000000000001', 'spf50-daily-shield', 'SPF50 Daily Shield', 'Invisible broad-spectrum sunscreen', 'Chemical-mineral hybrid SPF50. No white cast on any skin tone. Doubles as a makeup primer. Reef-safe formula.', 'skincare', 'suncare', 2400, 15.00, 16, 65, 'all', '{sun_protection,hyperpigmentation}', 'approved', 'public', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0003-000000000005', '00000000-0000-0000-0001-000000000002', 'botanical-cleansing-balm', 'Botanical Cleansing Balm', 'Rosehip and chamomile melt cleanser', 'Oil-to-milk cleansing balm that dissolves makeup and SPF without stripping. Cold-pressed rosehip and chamomile calm while cleansing.', 'skincare', 'cleansers', 1800, 12.00, 16, 50, 'all', '{sensitivity,dryness}', 'approved', 'registered_creators', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0003-000000000006', '00000000-0000-0000-0001-000000000002', 'meadow-mist-toner', 'Meadow Mist Toner', 'Hydrating essence toner with wildflower extracts', 'A gentle pH-balancing toner with English wildflower distillates. Preps skin for serums and adds a layer of lightweight hydration.', 'skincare', 'toners', 1500, 12.00, 18, 45, 'all', '{dryness,dullness}', 'approved', 'registered_creators', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0003-000000000007', '00000000-0000-0000-0001-000000000002', 'green-clay-mask', 'Green Clay Purifying Mask', 'Weekly detox mask with French green clay', 'Deep-cleansing clay mask that draws out impurities without over-drying. Enriched with tea tree and zinc for blemish-prone skin.', 'skincare', 'masks', 2000, 15.00, 16, 40, 'all', '{acne,oiliness,pores}', 'approved', 'public', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0003-000000000008', '00000000-0000-0000-0001-000000000002', 'sleep-recovery-balm', 'Sleep Recovery Balm', 'Overnight repair balm with lavender and bakuchiol', 'A rich overnight treatment that combines bakuchiol with lavender and blue tansy. Wake up to calmer, plumper skin.', 'skincare', 'treatments', 3400, 18.00, 25, 55, 'all', '{ageing,dryness,sensitivity}', 'pending', 'registered_creators', null, null),
  ('00000000-0000-0000-0003-000000000009', '00000000-0000-0000-0001-000000000003', 'curl-define-cream', 'Curl Define Cream', 'Lightweight curl definition with shea and flaxseed', 'A leave-in styling cream for type 3A-4B curls. Shea butter and flaxseed gel provide hold without crunch. Anti-humidity formula.', 'haircare', 'styling', 1600, 15.00, 16, 50, 'all', '{}', 'approved', 'registered_creators', '00000000-0000-0000-0000-000000000001', now()),
  ('00000000-0000-0000-0003-000000000010', '00000000-0000-0000-0001-000000000003', 'scalp-renewal-oil', 'Scalp Renewal Oil', 'Ayurvedic scalp treatment with bhringraj and amla', 'Pre-wash scalp treatment rooted in Ayurvedic tradition. Cold-pressed bhringraj, amla, and coconut oils nourish the scalp and promote healthy growth.', 'haircare', 'treatments', 2200, 18.00, 18, 55, 'all', '{}', 'approved', 'registered_creators', '00000000-0000-0000-0000-000000000001', now());

-- Active cycle
insert into public.cycles (id, name, stage, submission_opens_at, feedback_closes_at, event_date, cycle_closes_at, created_by) values
  ('00000000-0000-0000-0004-000000000001', 'May 2026', 'submission', '2026-05-01T00:00:00Z', '2026-05-21T23:59:59Z', '2026-05-28T18:00:00Z', '2026-05-31T23:59:59Z', '00000000-0000-0000-0000-000000000001');
