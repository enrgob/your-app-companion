import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { PageLayout } from "@/components/layout";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Target, Scale, Calendar, Brain, Utensils, Dumbbell, Moon, Camera, TrendingUp, Flame } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getProfile, getDailyNutritionStats, getWeeklyProgress, getWorkoutLogs } from "@/lib/api";

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];

  // Fetch profile
  const { data: profile, isLoading: loadingProfile } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
    enabled: !!user,
  });

  // Fetch today's nutrition stats
  const { data: nutritionStats } = useQuery({
    queryKey: ["nutrition-stats", today],
    queryFn: () => getDailyNutritionStats(today),
    enabled: !!user,
  });

  // Fetch weekly progress
  const { data: weeklyProgress } = useQuery({
    queryKey: ["weekly-progress"],
    queryFn: getWeeklyProgress,
    enabled: !!user,
  });

  // Fetch recent workouts
  const { data: recentWorkouts } = useQuery({
    queryKey: ["recent-workouts"],
    queryFn: () => getWorkoutLogs(7),
    enabled: !!user,
  });

  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const firstName = profile?.full_name?.split(" ")[0] || "there";
  
  // Calculate stats
  const todayCalories = nutritionStats?.total_calories || 0;
  const todayMeals = nutritionStats?.meal_count || 0;
  const weekWorkouts = recentWorkouts?.length || 0;
  
  // Calculate days since account creation (streak placeholder)
  const daysActive = profile?.created_at 
    ? Math.floor((Date.now() - new Date(profile.created_at).getTime()) / (1000 * 60 * 60 * 24)) + 1
    : 1;

  // Weight progress
  const weightDiff = profile?.current_weight_kg && profile?.target_weight_kg
    ? Math.abs(profile.current_weight_kg - profile.target_weight_kg).toFixed(1)
    : null;

  return (
    <PageLayout title={t("home")}>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="card-elevated">
          <h2 className="text-lg font-semibold text-foreground mb-1">
            {t("welcomeBack")}, {firstName}! 👋
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("healthOverview")}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label={t("currentWeight")}
            value={profile?.current_weight_kg?.toString() || "--"}
            unit="kg"
            icon={<Scale className="h-5 w-5" />}
          />
          <StatCard
            label={t("targetWeight")}
            value={profile?.target_weight_kg?.toString() || "--"}
            unit="kg"
            icon={<Target className="h-5 w-5" />}
            trend={weightDiff ? "neutral" : undefined}
            trendValue={weightDiff ? `${weightDiff}kg ${t("toGo")}` : undefined}
          />
          <StatCard
            label={t("todaysCalories")}
            value={todayCalories.toString()}
            unit={t("cal")}
            icon={<Flame className="h-5 w-5" />}
            trend={todayMeals > 0 ? "up" : undefined}
            trendValue={todayMeals > 0 ? `${todayMeals} ${t("mealsLogged")}` : undefined}
          />
          <StatCard
            label={t("workoutsThisWeek")}
            value={weekWorkouts.toString()}
            unit={t("sessions")}
            icon={<Dumbbell className="h-5 w-5" />}
          />
        </div>

        {/* AI Recommendations */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">{t("aiRecommendations")}</h3>
            </div>
            {profile?.target_weight_kg && profile?.current_weight_kg ? (
              <p className="text-sm text-muted-foreground">
                {profile.current_weight_kg > profile.target_weight_kg
                  ? `${t("focusCalorieDeficit")} ${weightDiff}kg ${t("awayFromGoal")}`
                  : profile.current_weight_kg < profile.target_weight_kg
                  ? `${t("focusMuscleBuilding")} ${weightDiff}kg ${t("awayFromGoal")}`
                  : t("maintainWeight")}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("completeProfile")}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Button 
            variant="outline" 
            className="h-auto py-4 flex flex-col items-center gap-2"
            onClick={() => navigate("/food-scanner")}
          >
            <Camera className="h-6 w-6 text-primary" />
            <span>{t("scanFood")}</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-auto py-4 flex flex-col items-center gap-2"
            onClick={() => navigate("/workouts")}
          >
            <Dumbbell className="h-6 w-6 text-accent" />
            <span>{t("startWorkout")}</span>
          </Button>
        </div>

        {/* Today's Summary */}
        {(todayCalories > 0 || weekWorkouts > 0) && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">{t("todaysProgress")}</h3>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 bg-primary/5 rounded-lg">
                  <p className="text-lg font-bold text-primary">{todayCalories}</p>
                  <p className="text-xs text-muted-foreground">{t("calories")}</p>
                </div>
                <div className="p-2 bg-muted/50 rounded-lg">
                  <p className="text-lg font-bold text-foreground">{nutritionStats?.total_protein || 0}g</p>
                  <p className="text-xs text-muted-foreground">{t("protein")}</p>
                </div>
                <div className="p-2 bg-muted/50 rounded-lg">
                  <p className="text-lg font-bold text-foreground">{todayMeals}</p>
                  <p className="text-xs text-muted-foreground">{t("meals")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Today's Plan Preview */}
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">{t("todaysPlan")}</h3>
          
          <div className="card-elevated flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Utensils className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">{t("mealPlan")}</p>
              <p className="text-xs text-muted-foreground">{t("viewAiMeals")}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate("/meal-planning")}>
              {t("view")}
            </Button>
          </div>

          <div className="card-elevated flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
              <Dumbbell className="h-5 w-5 text-accent" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">{t("workout")}</p>
              <p className="text-xs text-muted-foreground">{t("aiExerciseRoutine")}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate("/workouts")}>
              {t("view")}
            </Button>
          </div>

          <div className="card-elevated flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-secondary/50 flex items-center justify-center">
              <Moon className="h-5 w-5 text-foreground" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">{t("sleepGoal")}</p>
              <p className="text-xs text-muted-foreground">{t("recommendedSleep")}</p>
            </div>
          </div>

          <div className="card-elevated flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">{t("daysActive")}</p>
              <p className="text-xs text-muted-foreground">{daysActive} {t("daysOnHealthmate")}</p>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
