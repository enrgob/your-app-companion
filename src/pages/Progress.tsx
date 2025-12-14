import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { PageLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { TrendingUp, TrendingDown, Scale, Flame, Dumbbell, Award, Loader2, Calendar } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, AreaChart, Area } from "recharts";

export default function Progress() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [period, setPeriod] = useState("weekly");
  const [stats, setStats] = useState({ workouts: 0, streak: 0, totalCalories: 0 });

  useEffect(() => {
    async function fetchStats() {
      if (!user) return;
      
      // Fetch workout count this week
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      const { count: workoutCount } = await supabase
        .from("workout_logs")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .gte("completed_at", weekAgo.toISOString());
      
      setStats(prev => ({ ...prev, workouts: workoutCount || 0 }));
    }
    
    if (user) {
      fetchStats();
    }
  }, [user]);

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

  // Placeholder chart data
  const weightData = [
    { day: "Mon", weight: 75.2 },
    { day: "Tue", weight: 75.0 },
    { day: "Wed", weight: 74.8 },
    { day: "Thu", weight: 74.9 },
    { day: "Fri", weight: 74.5 },
    { day: "Sat", weight: 74.3 },
    { day: "Sun", weight: 74.1 },
  ];

  const calorieData = [
    { day: "Mon", intake: 1850, goal: 2000 },
    { day: "Tue", intake: 2100, goal: 2000 },
    { day: "Wed", intake: 1920, goal: 2000 },
    { day: "Thu", intake: 1780, goal: 2000 },
    { day: "Fri", intake: 2050, goal: 2000 },
    { day: "Sat", intake: 2200, goal: 2000 },
    { day: "Sun", intake: 1900, goal: 2000 },
  ];

  const achievements = [
    { icon: Award, title: "First Week Complete", description: "Logged meals for 7 days", unlocked: true },
    { icon: Flame, title: "Calorie Master", description: "Hit your calorie goal 5 days in a row", unlocked: true },
    { icon: Scale, title: "Weight Warrior", description: "Lost 1kg this month", unlocked: false },
    { icon: Dumbbell, title: "Workout Champion", description: "Complete 10 workouts", unlocked: false },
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
              <div className="flex items-center gap-1 text-primary">
                <TrendingDown className="h-4 w-4" />
                <span className="text-sm font-medium">-1.1 kg</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weightData}>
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
          </CardContent>
        </Card>

        {/* Calorie Tracking */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium">Calorie Intake</CardTitle>
              <span className="text-sm text-muted-foreground">Avg: 1,971 cal</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={calorieData}>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis domain={[1500, 2500]} hide />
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
              <p className="text-2xl font-bold text-foreground">5</p>
              <p className="text-xs text-muted-foreground">Workouts This Week</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 text-center">
              <Flame className="h-6 w-6 text-accent mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">3</p>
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
