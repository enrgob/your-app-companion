-- Create storage buckets for user content

-- Create avatars bucket (public for profile photos)
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Create food-images bucket (private for food scans)
INSERT INTO storage.buckets (id, name, public)
VALUES ('food-images', 'food-images', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for avatars bucket
CREATE POLICY "Avatar images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Storage policies for food-images bucket
CREATE POLICY "Users can view their own food images"
ON storage.objects FOR SELECT
USING (bucket_id = 'food-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload their own food images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'food-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own food images"
ON storage.objects FOR DELETE
USING (bucket_id = 'food-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Add avatar_url column to profiles if not exists
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS avatar_url text;

-- Create function to get user daily nutrition stats
CREATE OR REPLACE FUNCTION public.get_daily_nutrition_stats(p_user_id uuid, p_date date)
RETURNS TABLE (
  total_calories integer,
  total_protein numeric,
  total_carbs numeric,
  total_fat numeric,
  meal_count integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(SUM(ml.calories), 0)::integer as total_calories,
    COALESCE(SUM(ml.protein_g), 0) as total_protein,
    COALESCE(SUM(ml.carbs_g), 0) as total_carbs,
    COALESCE(SUM(ml.fat_g), 0) as total_fat,
    COUNT(*)::integer as meal_count
  FROM public.meal_logs ml
  WHERE ml.user_id = p_user_id
    AND DATE(ml.logged_at) = p_date;
END;
$$;

-- Create function to get user weekly progress
CREATE OR REPLACE FUNCTION public.get_weekly_progress(p_user_id uuid)
RETURNS TABLE (
  log_date date,
  weight_kg numeric,
  total_calories integer,
  workout_count integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  WITH dates AS (
    SELECT generate_series(
      CURRENT_DATE - INTERVAL '6 days',
      CURRENT_DATE,
      INTERVAL '1 day'
    )::date as day
  ),
  daily_weights AS (
    SELECT DATE(logged_at) as log_date, AVG(weight_kg) as weight_kg
    FROM public.weight_logs
    WHERE user_id = p_user_id
      AND logged_at >= CURRENT_DATE - INTERVAL '6 days'
    GROUP BY DATE(logged_at)
  ),
  daily_calories AS (
    SELECT DATE(logged_at) as log_date, SUM(calories)::integer as total_calories
    FROM public.meal_logs
    WHERE user_id = p_user_id
      AND logged_at >= CURRENT_DATE - INTERVAL '6 days'
    GROUP BY DATE(logged_at)
  ),
  daily_workouts AS (
    SELECT DATE(completed_at) as log_date, COUNT(*)::integer as workout_count
    FROM public.workout_logs
    WHERE user_id = p_user_id
      AND completed_at >= CURRENT_DATE - INTERVAL '6 days'
    GROUP BY DATE(completed_at)
  )
  SELECT 
    d.day as log_date,
    dw.weight_kg,
    COALESCE(dc.total_calories, 0) as total_calories,
    COALESCE(dwo.workout_count, 0) as workout_count
  FROM dates d
  LEFT JOIN daily_weights dw ON d.day = dw.log_date
  LEFT JOIN daily_calories dc ON d.day = dc.log_date
  LEFT JOIN daily_workouts dwo ON d.day = dwo.log_date
  ORDER BY d.day;
END;
$$;