-- Update get_daily_nutrition_stats to use auth.uid() internally (removes user_id parameter vulnerability)
CREATE OR REPLACE FUNCTION public.get_daily_nutrition_stats(p_date date)
RETURNS TABLE(total_calories integer, total_protein numeric, total_carbs numeric, total_fat numeric, meal_count integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  
  RETURN QUERY
  SELECT 
    COALESCE(SUM(ml.calories), 0)::integer as total_calories,
    COALESCE(SUM(ml.protein_g), 0) as total_protein,
    COALESCE(SUM(ml.carbs_g), 0) as total_carbs,
    COALESCE(SUM(ml.fat_g), 0) as total_fat,
    COUNT(*)::integer as meal_count
  FROM public.meal_logs ml
  WHERE ml.user_id = v_user_id
    AND DATE(ml.logged_at) = p_date;
END;
$$;

-- Update get_weekly_progress to use auth.uid() internally (removes user_id parameter vulnerability)
CREATE OR REPLACE FUNCTION public.get_weekly_progress()
RETURNS TABLE(log_date date, weight_kg numeric, total_calories integer, workout_count integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  
  RETURN QUERY
  WITH dates AS (
    SELECT generate_series(
      CURRENT_DATE - INTERVAL '6 days',
      CURRENT_DATE,
      INTERVAL '1 day'
    )::date as day
  ),
  daily_weights AS (
    SELECT DATE(wl.logged_at) as log_date, AVG(wl.weight_kg) as weight_kg
    FROM public.weight_logs wl
    WHERE wl.user_id = v_user_id
      AND wl.logged_at >= CURRENT_DATE - INTERVAL '6 days'
    GROUP BY DATE(wl.logged_at)
  ),
  daily_calories AS (
    SELECT DATE(ml.logged_at) as log_date, SUM(ml.calories)::integer as total_calories
    FROM public.meal_logs ml
    WHERE ml.user_id = v_user_id
      AND ml.logged_at >= CURRENT_DATE - INTERVAL '6 days'
    GROUP BY DATE(ml.logged_at)
  ),
  daily_workouts AS (
    SELECT DATE(wol.completed_at) as log_date, COUNT(*)::integer as workout_count
    FROM public.workout_logs wol
    WHERE wol.user_id = v_user_id
      AND wol.completed_at >= CURRENT_DATE - INTERVAL '6 days'
    GROUP BY DATE(wol.completed_at)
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

-- Make avatars bucket private and update storage policies
UPDATE storage.buckets SET public = false WHERE id = 'avatars';

-- Drop the old public policy
DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;

-- Create new policy for users to view their own avatars
CREATE POLICY "Users can view their own avatar"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);