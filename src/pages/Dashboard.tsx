import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { PageLayout } from "@/components/layout";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { Loader2, Target, Scale, Calendar, Brain, Utensils, Dumbbell, Moon } from "lucide-react";

export default function Dashboard() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();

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

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <PageLayout title="Dashboard">
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="card-elevated">
          <h2 className="text-lg font-semibold text-foreground mb-1">
            Welcome back! 👋
          </h2>
          <p className="text-sm text-muted-foreground">
            Here's your health overview for today
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label="Current Weight"
            value="--"
            unit="kg"
            icon={<Scale className="h-5 w-5" />}
          />
          <StatCard
            label="Target Weight"
            value="--"
            unit="kg"
            icon={<Target className="h-5 w-5" />}
          />
          <StatCard
            label="Days Active"
            value="1"
            unit="days"
            icon={<Calendar className="h-5 w-5" />}
          />
          <StatCard
            label="Streak"
            value="0"
            unit="days"
            icon={<Target className="h-5 w-5" />}
            trend="neutral"
            trendValue="Keep going!"
          />
        </div>

        {/* AI Recommendations */}
        <div className="card-elevated">
          <div className="flex items-center gap-2 mb-3">
            <Brain className="h-5 w-5 text-primary" />
            <h3 className="font-semibold">AI Recommendations</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            Complete your profile to get personalized recommendations from our AI.
          </p>
        </div>

        {/* Today's Plan Preview */}
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground">Today's Plan</h3>
          
          <div className="card-elevated flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Utensils className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">Meal Plan</p>
              <p className="text-xs text-muted-foreground">View your personalized meals</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate("/meals")}>
              View
            </Button>
          </div>

          <div className="card-elevated flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
              <Dumbbell className="h-5 w-5 text-accent" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">Workout</p>
              <p className="text-xs text-muted-foreground">Today's exercise routine</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate("/workouts")}>
              View
            </Button>
          </div>

          <div className="card-elevated flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-secondary/50 flex items-center justify-center">
              <Moon className="h-5 w-5 text-foreground" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">Sleep Goal</p>
              <p className="text-xs text-muted-foreground">Recommended: 7-8 hours</p>
            </div>
          </div>
        </div>

        {/* Sign Out (temporary for testing) */}
        <Button variant="outline" className="w-full" onClick={handleSignOut}>
          Sign Out
        </Button>
      </div>
    </PageLayout>
  );
}
