-- Enable the "pgcrypto" extension for UUID generation
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create custom types for subscription status
CREATE TYPE public.subscription_status AS ENUM ('free', 'premium', 'canceled');

-- ==========================================
-- 1. PROFILES (Extends auth.users)
-- ==========================================
CREATE TABLE public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  full_name text,
  avatar_url text,
  stripe_customer_id text,
  stripe_subscription_id text,
  subscription_status public.subscription_status default 'free',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles are viewable by everyone" on public.profiles for select using (true);
CREATE POLICY "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Trigger to automatically create profile for every new user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name', 
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql security definer;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ==========================================
-- 2. CATEGORIES
-- ==========================================
CREATE TABLE public.categories (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  name text not null
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Categories viewable by everyone" on public.categories for select using (true);

-- Insert some default categories
INSERT INTO public.categories (slug, name) VALUES 
('technology', 'Technology'), 
('finance', 'Finance'), 
('politics', 'Politics'), 
('science', 'Science');

-- ==========================================
-- 3. ARTICLES
-- ==========================================
CREATE TABLE public.articles (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  title text not null,
  summary text not null,
  content text not null,
  is_premium boolean default false,
  image_url text,
  category_id uuid references public.categories on delete set null,
  author_id uuid references public.profiles on delete set null,
  source_urls jsonb default '[]'::jsonb,
  ai_confidence_score numeric(5,2),
  published_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

-- Note: Because we use Next.js server-side rendering (ISR) and API routes,
-- you will likely use the Supabase Service Role Key to bypass RLS to generate static pages.
-- However, for client-side fetching, these policies apply.

-- Free articles are completely public
CREATE POLICY "Free articles viewable by everyone" ON public.articles 
FOR SELECT USING (is_premium = false);

-- Premium articles can only be fetched by premium users
CREATE POLICY "Premium articles viewable by premium users" ON public.articles 
FOR SELECT USING (
  is_premium = true AND (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.subscription_status = 'premium'
    )
  )
);
