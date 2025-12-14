-- Create meal_logs table for tracking food intake
CREATE TABLE public.meal_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  food_name TEXT NOT NULL,
  calories INTEGER NOT NULL DEFAULT 0,
  protein_g NUMERIC DEFAULT 0,
  carbs_g NUMERIC DEFAULT 0,
  fat_g NUMERIC DEFAULT 0,
  serving_size TEXT,
  meal_type TEXT CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
  logged_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create workout_logs table for tracking completed workouts
CREATE TABLE public.workout_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  workout_name TEXT NOT NULL,
  workout_type TEXT CHECK (workout_type IN ('strength', 'cardio', 'flexibility')),
  duration_minutes INTEGER,
  calories_burned INTEGER,
  exercises_completed INTEGER,
  completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create weight_logs table for tracking weight over time
CREATE TABLE public.weight_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  weight_kg NUMERIC NOT NULL,
  logged_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.meal_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weight_logs ENABLE ROW LEVEL SECURITY;

-- RLS policies for meal_logs
CREATE POLICY "Users can view their own meal logs" 
ON public.meal_logs FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own meal logs" 
ON public.meal_logs FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own meal logs" 
ON public.meal_logs FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own meal logs" 
ON public.meal_logs FOR DELETE 
USING (auth.uid() = user_id);

-- RLS policies for workout_logs
CREATE POLICY "Users can view their own workout logs" 
ON public.workout_logs FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own workout logs" 
ON public.workout_logs FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own workout logs" 
ON public.workout_logs FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own workout logs" 
ON public.workout_logs FOR DELETE 
USING (auth.uid() = user_id);

-- RLS policies for weight_logs
CREATE POLICY "Users can view their own weight logs" 
ON public.weight_logs FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own weight logs" 
ON public.weight_logs FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own weight logs" 
ON public.weight_logs FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own weight logs" 
ON public.weight_logs FOR DELETE 
USING (auth.uid() = user_id);