import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { PageLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { TrendingDown, Scale, Flame, Dumbbell, Award, Loader2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, AreaChart, Area } from "recharts";
import { format, subDays } from "date-fns";
import { WeightLogDialog } from "@/components/progress/WeightLogDialog";

interface WeeklyData {
  day: string;
  weight: number | null;
  intake: number;
  goal: number;
}

export default function Progress() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [period, setPeriod] = useState("weekly");
  const [stats, setStats] = useState({ workouts: 0, streak: 0 });
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);

  const fetchStats = useCallback(async () => {
    if (!user) return;
    
    // Fetch workout count this week
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const { count: workoutCount } = await supabase
      .from("workout_logs")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("completed_at", weekAgo.toISOString());

    // Calculate streak from meal logs
    const { data: mealDays } = await supabase
      .from("meal_logs")
      .select("logged_at")
      .eq("user_id", user.id)
      .order("logged_at", { ascending: false });

    let streak = 0;
    if (mealDays && mealDays.length > 0) {
      const uniqueDays = [...new Set(mealDays.map(m => format(new Date(m.logged_at), 'yyyy-MM-dd')))];
      const today = format(new Date(), 'yyyy-MM-dd');
      
      for (let i = 0; i < 30; i++) {
        const checkDate = format(subDays(new Date(), i), 'yyyy-MM-dd');
        if (uniqueDays.includes(checkDate)) {
          streak++;
        } else if (i > 0) {
          break;
        }
      }
    }
    
    setStats({ workouts: workoutCount || 0, streak });
  }, [user]);

  const fetchWeeklyData = useCallback(async () => {
    if (!user) return;

    const days: WeeklyData[] = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayName = format(date, 'EEE');

      // Fetch weight for this day
      const { data: weightData } = await supabase
        .from("weight_logs")
        .select("weight_kg")
        .eq("user_id", user.id)
        .gte("logged_at", `${dateStr}T00:00:00`)
        .lt("logged_at", `${dateStr}T23:59:59`)
        .order("logged_at", { ascending: false })
        .limit(1);

      // Fetch calories for this day
      const { data: calorieData } = await supabase
        .from("meal_logs")
        .select("calories")
        .eq("user_id", user.id)
        .gte("logged_at", `${dateStr}T00:00:00`)
        .lt("logged_at", `${dateStr}T23:59:59`);

      const totalCalories = calorieData?.reduce((sum, m) => sum + (m.calories || 0), 0) || 0;

      days.push({
        day: dayName,
        weight: weightData?.[0]?.weight_kg || null,
        intake: totalCalories,
        goal: 2000,
      });
    }

    setWeeklyData(days);
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchStats();
      fetchWeeklyData();
    }
  }, [user, fetchStats, fetchWeeklyData]);

  // Real-time subscriptions for instant updates
  useEffect(() => {
    if (!user) return;

    const workoutChannel = supabase
      .channel('workout-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'workout_logs' }, () => {
        fetchStats();
      })
      .subscribe();

    const mealChannel = supabase
      .channel('meal-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'meal_logs' }, () => {
        fetchStats();
        fetchWeeklyData();
      })
      .subscribe();

    const weightChannel = supabase
      .channel('weight-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'weight_logs' }, () => {
        fetchWeeklyData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(workoutChannel);
      supabase.removeChannel(mealChannel);
      supabase.removeChannel(weightChannel);
    };
  }, [user, fetchStats, fetchWeeklyData]);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth?mode=login");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Use real data or fallback
  const weightChartData = weeklyData.length > 0 
    ? weeklyData.filter(d => d.weight !== null).map(d => ({ day: d.day, weight: d.weight }))
    : [];

  const calorieChartData = weeklyData.length > 0 
    ? weeklyData.map(d => ({ day: d.day, intake: d.intake, goal: d.goal }))
    : [];

  const weightChange = weightChartData.length >= 2 
    ? (weightChartData[weightChartData.length - 1].weight! - weightChartData[0].weight!).toFixed(1)
    : "0";

  const avgCalories = calorieChartData.length > 0
    ? Math.round(calorieChartData.reduce((sum, d) => sum + d.intake, 0) / calorieChartData.length)
    : 0;

  const achievements = [
    { icon: Award, title: "First Week Complete", description: "Logged meals for 7 days", unlocked: stats.streak >= 7 },
    { icon: Flame, title: "Calorie Master", description: "Hit your calorie goal 5 days in a row", unlocked: false },
    { icon: Scale, title: "Weight Warrior", description: "Lost 1kg this month", unlocked: parseFloat(weightChange) <= -1 },
    { icon: Dumbbell, title: "Workout Champion", description: "Complete 10 workouts", unlocked: stats.workouts >= 10 },
  ];

  return (
    <PageLayout title="Progress">
      <div className="space-y-4">
        {/* Period Selector */}
        <Tabs value={period} onValueChange={setPeriod} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="yearly">Yearly</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Weight Progress */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium">Weight Progress</CardTitle>
              <div className="flex items-center gap-2">
                {weightChartData.length > 0 && (
                  <div className="flex items-center gap-1 text-primary">
                    <TrendingDown className="h-4 w-4" />
                    <span className="text-sm font-medium">{weightChange} kg</span>
                  </div>
                )}
                <WeightLogDialog />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {weightChartData.length > 0 ? (
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weightChartData}>
                    <defs>
                      <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <YAxis domain={["dataMin - 1", "dataMax + 1"]} hide />
                    <Area
                      type="monotone"
                      dataKey="weight"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      fill="url(#weightGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No weight data logged yet</p>
            )}
          </CardContent>
        </Card>

        {/* Calorie Tracking */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium">Calorie Intake</CardTitle>
              <span className="text-sm text-muted-foreground">Avg: {avgCalories.toLocaleString()} cal</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={calorieChartData}>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 'auto']} hide />
                  <Line
                    type="monotone"
                    dataKey="intake"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--primary))", strokeWidth: 0, r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="goal"
                    stroke="hsl(var(--muted-foreground))"
                    strokeWidth={1}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="border-border/50">
            <CardContent className="p-4 text-center">
              <Dumbbell className="h-6 w-6 text-accent mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{stats.workouts}</p>
              <p className="text-xs text-muted-foreground">Workouts This Week</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 text-center">
              <Flame className="h-6 w-6 text-accent mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{stats.streak}</p>
              <p className="text-xs text-muted-foreground">Day Streak</p>
            </CardContent>
          </Card>
        </div>

        {/* Achievements */}
        <div>
          <h3 className="font-semibold text-foreground mb-3">Achievements</h3>
          <div className="grid grid-cols-2 gap-3">
            {achievements.map((achievement, index) => (
              <Card
                key={index}
                className={`border-border/50 ${!achievement.unlocked && "opacity-50"}`}
              >
                <CardContent className="p-3 flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      achievement.unlocked ? "bg-primary/10" : "bg-muted"
                    }`}
                  >
                    <achievement.icon
                      className={`h-5 w-5 ${
                        achievement.unlocked ? "text-primary" : "text-muted-foreground"
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {achievement.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{achievement.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
