
-- ============================================
-- WHOLE STEAKHOUSE
-- Migration 002: Database Indexes
-- ============================================

-- Profiles
CREATE INDEX idx_profiles_email
ON public.profiles(email);

-- Categories
CREATE INDEX idx_categories_active_order
ON public.categories(is_active, display_order);

-- Menu items
CREATE INDEX idx_menu_items_category
ON public.menu_items(category_id);

CREATE INDEX idx_menu_items_published
ON public.menu_items(is_published, is_available);

CREATE INDEX idx_menu_items_featured
ON public.menu_items(is_featured);

-- Favorites
CREATE INDEX idx_favorites_user
ON public.favorites(user_id);

CREATE INDEX idx_favorites_menu_item
ON public.favorites(menu_item_id);

-- Reviews
CREATE INDEX idx_reviews_user
ON public.reviews(user_id);

CREATE INDEX idx_reviews_published
ON public.reviews(is_published, created_at DESC);

-- Posts
CREATE INDEX idx_posts_published
ON public.posts(is_published, display_order);

-- Events
CREATE INDEX idx_events_published_dates
ON public.events(is_published, start_date, end_date);

-- Banners
CREATE INDEX idx_banners_active_order
ON public.banners(is_active, display_order);

-- Buffet prices
CREATE INDEX idx_buffet_prices_active
ON public.buffet_prices(is_active, display_order);

-- Catering packages
CREATE INDEX idx_catering_packages_active
ON public.catering_packages(is_active, display_order);

-- Catering requests
CREATE INDEX idx_catering_requests_status
ON public.catering_requests(status, created_at DESC);

CREATE INDEX idx_catering_requests_user
ON public.catering_requests(user_id);

-- Gallery
CREATE INDEX idx_gallery_published
ON public.gallery(is_published, display_order);

-- ============================================
-- END OF MIGRATION 002
-- ============================================
