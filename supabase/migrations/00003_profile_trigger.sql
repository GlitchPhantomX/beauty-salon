-- ============================================================
-- BEAUTY STORE — Profile Auto-Creation Trigger
-- Supabase SQL Migration 00003
-- ============================================================
--
-- This trigger already exists in 00001_initial_schema.sql.
-- This file is a standalone reference to make it explicit that:
--   - Profiles are created via DB trigger, NOT in app-level code
--   - full_name is passed via raw_user_meta_data at signup time
--   - The signup page calls supabase.auth.signUp({ email, password },
--     { data: { full_name } }) — the trigger picks it up
--
-- Run this only if you skipped migration 00001's trigger section.
-- If 00001 was already run, this file is informational only.
-- ============================================================

-- Ensure the profiles table exists
CREATE TABLE IF NOT EXISTS profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  full_name  TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create or replace the trigger function
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', '')
  );
  RETURN NEW;
END;
$$;

-- Drop and recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
