
-- ============================================
-- WHOLE STEAKHOUSE
-- Migration 003: Security Policies
-- ============================================

-- 1. Secure administrator verification.
-- Admin access is based on the approved email list,
-- not on a user-editable profile role.

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_emails
        WHERE LOWER(email) = LOWER(
            COALESCE(auth.jwt() ->> 'email', '')
        )
        AND is_active = TRUE
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin()
TO anon, authenticated;

-- 2. Protect profile role from customer modification.

CREATE OR REPLACE FUNCTION public.prevent_profile_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF NEW.role IS DISTINCT FROM OLD.role
       AND NOT public.is_admin()
       AND COALESCE(auth.jwt() ->> 'role', '') <> 'service_role'
    THEN
        RAISE EXCEPTION 'You cannot change your account role.';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER protect_profile_role
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_profile_role_change();

-- 3. Profiles

CREATE POLICY profiles_select
ON public.profiles
FOR SELECT
TO authenticated
USING (
    id = (SELECT auth.uid())
    OR (SELECT public.is_admin())
);

CREATE POLICY profiles_update_own
ON public.profiles
FOR UPDATE
TO authenticated
USING (id = (SELECT auth.uid()))
WITH CHECK (id = (SELECT auth.uid()));

-- Customers can only update these profile columns.
REVOKE UPDATE ON public.profiles FROM authenticated;

GRANT UPDATE (full_name, avatar_url, phone)
ON public.profiles TO authenticated;

-- 4. Admin emails
-- No client policies are provided.
-- Manage approved administrator emails through
-- the Supabase Dashboard or trusted backend only.

-- 5. Categories

CREATE POLICY categories_public_read
ON public.categories
FOR SELECT
TO anon, authenticated
USING (is_active = TRUE);

CREATE POLICY categories_admin_all
ON public.categories
FOR ALL
TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

-- 6. Menu items

CREATE POLICY menu_items_public_read
ON public.menu_items
FOR SELECT
TO anon, authenticated
USING (
    is_published = TRUE
    AND is_available = TRUE
);

CREATE POLICY menu_items_admin_all
ON public.menu_items
FOR ALL
TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

-- 7. Favorites

CREATE POLICY favorites_select_own
ON public.favorites
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY favorites_insert_own
ON public.favorites
FOR INSERT
TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY favorites_delete_own
ON public.favorites
FOR DELETE
TO authenticated
USING (user_id = (SELECT auth.uid()));

-- 8. Reviews

CREATE POLICY reviews_public_read
ON public.reviews
FOR SELECT
TO anon, authenticated
USING (
    is_published = TRUE
    OR user_id = (SELECT auth.uid())
    OR (SELECT public.is_admin())
);

CREATE POLICY reviews_insert_own
ON public.reviews
FOR INSERT
TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND is_published = FALSE
);

CREATE POLICY reviews_update_own
ON public.reviews
FOR UPDATE
TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY reviews_admin_all
ON public.reviews
FOR ALL
TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

REVOKE UPDATE ON public.reviews FROM authenticated;

GRANT UPDATE (rating, comment, photo_url)
ON public.reviews TO authenticated;

-- 9. Posts

CREATE POLICY posts_public_read
ON public.posts
FOR SELECT
TO anon, authenticated
USING (is_published = TRUE);

CREATE POLICY posts_admin_all
ON public.posts
FOR ALL
TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

-- 10. Events

CREATE POLICY events_public_read
ON public.events
FOR SELECT
TO anon, authenticated
USING (is_published = TRUE);

CREATE POLICY events_admin_all
ON public.events
FOR ALL
TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

-- 11. Banners

CREATE POLICY banners_public_read
ON public.banners
FOR SELECT
TO anon, authenticated
USING (is_active = TRUE);

CREATE POLICY banners_admin_all
ON public.banners
FOR ALL
TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

-- 12. Buffet prices

CREATE POLICY buffet_prices_public_read
ON public.buffet_prices
FOR SELECT
TO anon, authenticated
USING (is_active = TRUE);

CREATE POLICY buffet_prices_admin_all
ON public.buffet_prices
FOR ALL
TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

-- 13. Catering packages

CREATE POLICY catering_packages_public_read
ON public.catering_packages
FOR SELECT
TO anon, authenticated
USING (is_active = TRUE);

CREATE POLICY catering_packages_admin_all
ON public.catering_packages
FOR ALL
TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

-- 14. Catering requests

CREATE POLICY catering_requests_public_insert
ON public.catering_requests
FOR INSERT
TO anon, authenticated
WITH CHECK (
    user_id IS NULL
    OR user_id = (SELECT auth.uid())
);

CREATE POLICY catering_requests_admin_read
ON public.catering_requests
FOR SELECT
TO authenticated
USING ((SELECT public.is_admin()));

CREATE POLICY catering_requests_admin_update
ON public.catering_requests
FOR UPDATE
TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

CREATE POLICY catering_requests_admin_delete
ON public.catering_requests
FOR DELETE
TO authenticated
USING ((SELECT public.is_admin()));

-- 15. Gallery

CREATE POLICY gallery_public_read
ON public.gallery
FOR SELECT
TO anon, authenticated
USING (is_published = TRUE);

CREATE POLICY gallery_admin_all
ON public.gallery
FOR ALL
TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

-- 16. Website settings

CREATE POLICY site_settings_public_read
ON public.site_settings
FOR SELECT
TO anon, authenticated
USING (TRUE);

CREATE POLICY site_settings_admin_all
ON public.site_settings
FOR ALL
TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

-- ============================================
-- END OF MIGRATION 003
-- ============================================
