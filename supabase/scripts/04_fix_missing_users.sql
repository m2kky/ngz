-- Fix missing users in public.users table
-- This is needed because some users might have signed up BEFORE the trigger was created.

INSERT INTO public.users (id, email, full_name, avatar_url)
SELECT 
  id, 
  email, 
  COALESCE(raw_user_meta_data->>'full_name', email), 
  raw_user_meta_data->>'avatar_url'
FROM auth.users
ON CONFLICT (id) DO NOTHING;
