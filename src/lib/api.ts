import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

// ============ Input Validation Schemas ============

const mealLogSchema = z.object({
  food_name: z.string().trim().min(1, "Food name is required").max(200, "Food name too long"),
  calories: z.number().min(0, "Calories must be positive").max(10000, "Calories seems too high"),
  protein_g: z.number().min(0).max(500).optional(),
  carbs_g: z.number().min(0).max(1000).optional(),
  fat_g: z.number().min(0).max(500).optional(),
  serving_size: z.string().max(100).optional(),
  meal_type: z.enum(["breakfast", "lunch", "dinner", "snack"]).optional(),
  logged_at: z.string().datetime().optional(),
});

const workoutLogSchema = z.object({
  workout_name: z.string().trim().min(1, "Workout name is required").max(200, "Workout name too long"),
  workout_type: z.string().max(50).optional(),
  duration_minutes: z.number().min(1).max(600).optional(),
  calories_burned: z.number().min(0).max(5000).optional(),
  exercises_completed: z.number().min(0).max(100).optional(),
});

const weightLogSchema = z.object({
  weight_kg: z.number().min(20, "Weight seems too low").max(500, "Weight seems too high"),
  logged_at: z.string().datetime().optional(),
});

// Profile update schema - validates all profile fields strictly
const profileUpdateSchema = z.object({
  full_name: z.string().trim().max(200, "Name too long").optional(),
  date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format").optional(),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
  height_cm: z.number().min(50, "Height too low").max(300, "Height too high").optional(),
  current_weight_kg: z.number().min(20, "Weight too low").max(500, "Weight too high").optional(),
  target_weight_kg: z.number().min(20, "Weight too low").max(500, "Weight too high").optional(),
  activity_level: z.enum(["sedentary", "lightly_active", "moderately_active", "very_active", "extremely_active"]).optional(),
  profession: z.string().trim().max(100, "Profession too long").optional(),
  working_hours_per_day: z.number().min(0).max(24).optional(),
  monthly_food_budget: z.number().min(0).max(100000).optional(),
  currency: z.string().max(10).optional(),
  diet_preferences: z.array(z.string().max(50)).max(20).optional(),
  avatar_url: z.string().url().max(500).optional(),
  onboarding_completed: z.boolean().optional(),
}).strict(); // Prevent extra fields

// Types for API responses
export type MealLogInput = z.infer<typeof mealLogSchema>;
export type WorkoutLogInput = z.infer<typeof workoutLogSchema>;
export type WeightLogInput = z.infer<typeof weightLogSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

// ============ Meal Logs API ============

export async function logMeal(meal: MealLogInput) {
  // Validate input
  const validated = mealLogSchema.parse(meal);
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  const { data, error } = await supabase
    .from("meal_logs")
    .insert({
      user_id: user.id,
      food_name: validated.food_name,
      calories: validated.calories,
      protein_g: validated.protein_g || 0,
      carbs_g: validated.carbs_g || 0,
      fat_g: validated.fat_g || 0,
      serving_size: validated.serving_size,
      meal_type: validated.meal_type,
      logged_at: validated.logged_at || new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getMealLogs(date?: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  let query = supabase
    .from("meal_logs")
    .select("*")
    .eq("user_id", user.id)
    .order("logged_at", { ascending: false });

  if (date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    
    query = query
      .gte("logged_at", startOfDay.toISOString())
      .lte("logged_at", endOfDay.toISOString());
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function deleteMealLog(id: string) {
  // Validate ID format
  if (!id || typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    throw new Error("Invalid meal log ID");
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  // Delete with explicit user_id check for defense-in-depth
  const { error, count } = await supabase
    .from("meal_logs")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw error;
}

// ============ Workout Logs API ============

export async function logWorkout(workout: WorkoutLogInput) {
  // Validate input
  const validated = workoutLogSchema.parse(workout);
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  const { data, error } = await supabase
    .from("workout_logs")
    .insert({
      user_id: user.id,
      workout_name: validated.workout_name,
      workout_type: validated.workout_type,
      duration_minutes: validated.duration_minutes,
      calories_burned: validated.calories_burned,
      exercises_completed: validated.exercises_completed,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getWorkoutLogs(limit = 10) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  const { data, error } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("user_id", user.id)
    .order("completed_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}

// ============ Weight Logs API ============

export async function logWeight(weight: WeightLogInput) {
  // Validate input
  const validated = weightLogSchema.parse(weight);
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  const { data, error } = await supabase
    .from("weight_logs")
    .insert({
      user_id: user.id,
      weight_kg: validated.weight_kg,
      logged_at: validated.logged_at || new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  
  // Also update profile's current weight
  await supabase
    .from("profiles")
    .update({ current_weight_kg: validated.weight_kg })
    .eq("user_id", user.id);

  return data;
}

export async function getWeightLogs(limit = 30) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  const { data, error } = await supabase
    .from("weight_logs")
    .select("*")
    .eq("user_id", user.id)
    .order("logged_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}

// ============ Profile API ============

export async function getProfile() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function updateProfile(updates: ProfileUpdateInput) {
  // Validate input strictly
  const validated = profileUpdateSchema.parse(updates);
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  const { data, error } = await supabase
    .from("profiles")
    .update(validated)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============ Avatar Upload ============

export async function uploadAvatar(file: File) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Invalid file type. Please upload a JPEG, PNG, GIF, or WebP image.");
  }

  // Validate file size (max 5MB)
  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new Error("File too large. Maximum size is 5MB.");
  }

  const fileExt = file.name.split(".").pop()?.toLowerCase();
  if (!fileExt || !['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(fileExt)) {
    throw new Error("Invalid file extension");
  }
  
  const fileName = `${user.id}/avatar.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(fileName, file, { upsert: true });

  if (uploadError) throw uploadError;

  // Get signed URL for private bucket
  const { data: signedUrlData, error: signedUrlError } = await supabase.storage
    .from("avatars")
    .createSignedUrl(fileName, 60 * 60 * 24 * 365); // 1 year expiry

  if (signedUrlError) throw signedUrlError;

  const avatarUrl = signedUrlData.signedUrl;

  // Update profile with avatar URL
  await updateProfile({ avatar_url: avatarUrl });

  return avatarUrl;
}

// ============ User Stats (Edge Function) ============

export async function getUserStats() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("User not authenticated");

  const { data, error } = await supabase.functions.invoke("user-stats", {
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (error) throw error;
  return data;
}

// ============ Daily Nutrition Stats ============

export async function getDailyNutritionStats(date: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  // Validate date format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("Invalid date format");
  }

  // RPC now uses auth.uid() internally, no user_id parameter needed
  // Type casting needed because types.ts is auto-generated and may be outdated
  const { data, error } = await supabase
    .rpc("get_daily_nutrition_stats" as any, { p_date: date });

  if (error) throw error;
  return data?.[0] || { total_calories: 0, total_protein: 0, total_carbs: 0, total_fat: 0, meal_count: 0 };
}

// ============ Weekly Progress ============

export async function getWeeklyProgress() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("User not authenticated");

  // RPC now uses auth.uid() internally, no parameters needed
  const { data, error } = await supabase
    .rpc("get_weekly_progress" as any);

  if (error) throw error;
  return data || [];
}

// ============ AI Services ============

export interface FoodAnalysisResult {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  servingSize: string;
  healthScore?: number;
  benefits?: string[];
  warnings?: string[];
}

export interface MealPlan {
  meals: {
    breakfast: MealItem;
    lunch: MealItem;
    dinner: MealItem;
    snacks: MealItem[];
  };
  dailyTotals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  tips: string[];
}

export interface MealItem {
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  prepTime?: string;
  ingredients?: string[];
  instructions?: string[];
}

export interface WorkoutPlan {
  workoutName: string;
  type: string;
  duration: number;
  difficulty: string;
  estimatedCalories: number;
  warmup: {
    duration: number;
    exercises: WorkoutExercise[];
  };
  mainWorkout: {
    rounds?: number;
    exercises: WorkoutExercise[];
  };
  cooldown: {
    duration: number;
    exercises: WorkoutExercise[];
  };
  tips: string[];
}

export interface WorkoutExercise {
  name: string;
  sets?: number;
  reps?: string;
  duration?: string;
  rest?: string;
  instructions: string;
  muscleGroups?: string[];
  alternatives?: string[];
}

export async function analyzeFood(foodName?: string, imageBase64?: string): Promise<FoodAnalysisResult> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("User not authenticated");

  const { data, error } = await supabase.functions.invoke("analyze-food", {
    body: { foodName, imageBase64 },
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (error) throw error;
  if (data.error) throw new Error(data.error);
  return data;
}

export async function generateMealPlan(mealType?: string, date?: string): Promise<MealPlan> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("User not authenticated");

  const profile = await getProfile();
  
  const { data, error } = await supabase.functions.invoke("generate-meal-plan", {
    body: {
      profile: {
        currentWeight: profile?.current_weight_kg,
        targetWeight: profile?.target_weight_kg,
        activityLevel: profile?.activity_level,
        dietPreferences: profile?.diet_preferences,
        budget: profile?.monthly_food_budget,
        currency: profile?.currency,
      },
      mealType: mealType || 'all',
      date,
    },
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (error) throw error;
  if (data.error) throw new Error(data.error);
  return data;
}

export async function generateWorkout(
  workoutType?: string,
  duration?: number,
  equipment?: string[]
): Promise<WorkoutPlan> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("User not authenticated");

  const profile = await getProfile();
  
  // Calculate age from date_of_birth
  let age: number | undefined;
  if (profile?.date_of_birth) {
    const birthDate = new Date(profile.date_of_birth);
    const today = new Date();
    age = today.getFullYear() - birthDate.getFullYear();
  }

  const { data, error } = await supabase.functions.invoke("generate-workout", {
    body: {
      profile: {
        currentWeight: profile?.current_weight_kg,
        targetWeight: profile?.target_weight_kg,
        activityLevel: profile?.activity_level,
        age,
        gender: profile?.gender,
      },
      workoutType: workoutType || 'full-body',
      duration: duration || 30,
      equipment,
    },
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (error) throw error;
  if (data.error) throw new Error(data.error);
  return data;
}
