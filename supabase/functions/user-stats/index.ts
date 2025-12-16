import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get auth token from request
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      console.error("No authorization header provided");
      return new Response(
        JSON.stringify({ error: "Authentication required." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify the user
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      console.error("User verification failed:", userError?.message);
      return new Response(
        JSON.stringify({ error: "Authentication required." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Fetching stats for authenticated user`);

    // Fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error("Error fetching profile:", profileError.message);
    }

    // Get today's nutrition stats using the secured RPC
    const today = new Date().toISOString().split("T")[0];
    const { data: todayNutrition } = await supabase
      .rpc("get_daily_nutrition_stats", { p_date: today });

    // Get weekly progress using the secured RPC
    const { data: weeklyProgress } = await supabase
      .rpc("get_weekly_progress", {});

    // Get total workout count this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    const { count: workoutCount } = await supabase
      .from("workout_logs")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("completed_at", startOfMonth.toISOString());

    // Get latest weight entry
    const { data: latestWeight } = await supabase
      .from("weight_logs")
      .select("weight_kg, logged_at")
      .eq("user_id", user.id)
      .order("logged_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    // Calculate days active (days with any logged activity)
    const { data: activeDays } = await supabase
      .from("meal_logs")
      .select("logged_at")
      .eq("user_id", user.id);
    
    const uniqueDays = new Set(
      (activeDays || []).map((log: { logged_at: string }) => 
        new Date(log.logged_at).toISOString().split("T")[0]
      )
    );

    const stats = {
      profile: {
        full_name: profile?.full_name,
        current_weight_kg: latestWeight?.weight_kg || profile?.current_weight_kg,
        target_weight_kg: profile?.target_weight_kg,
        height_cm: profile?.height_cm,
        activity_level: profile?.activity_level,
        avatar_url: profile?.avatar_url,
      },
      today: {
        calories: todayNutrition?.[0]?.total_calories || 0,
        protein: todayNutrition?.[0]?.total_protein || 0,
        carbs: todayNutrition?.[0]?.total_carbs || 0,
        fat: todayNutrition?.[0]?.total_fat || 0,
        meal_count: todayNutrition?.[0]?.meal_count || 0,
      },
      weekly: weeklyProgress || [],
      summary: {
        workouts_this_month: workoutCount || 0,
        days_active: uniqueDays.size,
        latest_weight: latestWeight?.weight_kg,
        latest_weight_date: latestWeight?.logged_at,
      },
    };

    console.log("Stats fetched successfully");

    return new Response(
      JSON.stringify(stats),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in user-stats function:", error);
    return new Response(
      JSON.stringify({ error: "Unable to fetch stats. Please try again." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
