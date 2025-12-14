import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { PageLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { supabase } from "@/integrations/supabase/client";
import { format, startOfDay, endOfDay, subDays } from "date-fns";
import { 
  Loader2, 
  ChevronLeft, 
  ChevronRight, 
  Coffee, 
  UtensilsCrossed, 
  Moon, 
  Apple,
  Droplets,
  Download
} from "lucide-react";

interface MealLog {
  id: string;
  food_name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  meal_type: string;
  logged_at: string;
}

interface DaySummary {
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  mealCount: number;
}

export default function History() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [mealLogs, setMealLogs] = useState<MealLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth?mode=login");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    async function fetchMealLogs() {
      if (!user) return;

      setLoadingLogs(true);
      const startDate = startOfDay(selectedDate);
      const endDate = endOfDay(selectedDate);

      const { data, error } = await supabase
        .from("meal_logs")
        .select("*")
        .eq("user_id", user.id)
        .gte("logged_at", startDate.toISOString())
        .lte("logged_at", endDate.toISOString())
        .order("logged_at", { ascending: true });

      if (data && !error) {
        setMealLogs(data);
      }
      setLoadingLogs(false);
    }

    if (user) {
      fetchMealLogs();
    }
  }, [user, selectedDate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const getMealIcon = (mealType: string) => {
    switch (mealType) {
      case "breakfast": return Coffee;
      case "lunch": return UtensilsCrossed;
      case "dinner": return Moon;
      case "snack": return Apple;
      default: return UtensilsCrossed;
    }
  };

  const daySummary: DaySummary = mealLogs.reduce(
    (acc, log) => ({
      totalCalories: acc.totalCalories + (log.calories || 0),
      totalProtein: acc.totalProtein + (Number(log.protein_g) || 0),
      totalCarbs: acc.totalCarbs + (Number(log.carbs_g) || 0),
      totalFat: acc.totalFat + (Number(log.fat_g) || 0),
      mealCount: acc.mealCount + 1,
    }),
    { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0, mealCount: 0 }
  );

  const navigateDay = (direction: number) => {
    setSelectedDate(prev => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() + direction);
      return newDate;
    });
  };

  const groupedMeals = mealLogs.reduce((acc, log) => {
    const type = log.meal_type || "other";
    if (!acc[type]) acc[type] = [];
    acc[type].push(log);
    return acc;
  }, {} as Record<string, MealLog[]>);

  return (
    <PageLayout title="Diet History">
      <div className="space-y-4">
        {/* Date Navigation */}
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <Button variant="ghost" size="icon" onClick={() => navigateDay(-1)}>
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <button 
                className="text-center flex-1"
                onClick={() => setShowCalendar(!showCalendar)}
              >
                <p className="font-semibold text-foreground">
                  {format(selectedDate, "EEEE")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {format(selectedDate, "MMMM d, yyyy")}
                </p>
              </button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigateDay(1)}
                disabled={format(selectedDate, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd")}
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Calendar Popup */}
        {showCalendar && (
          <Card className="border-border/50">
            <CardContent className="p-2">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  if (date) {
                    setSelectedDate(date);
                    setShowCalendar(false);
                  }
                }}
                disabled={(date) => date > new Date()}
                className="w-full"
              />
            </CardContent>
          </Card>
        )}

        {/* Daily Summary */}
        <Card className="border-border/50 bg-primary/5">
          <CardContent className="p-4">
            <h3 className="font-semibold text-foreground mb-3">Daily Summary</h3>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <p className="text-xl font-bold text-primary">{daySummary.totalCalories}</p>
                <p className="text-xs text-muted-foreground">Calories</p>
              </div>
              <div>
                <p className="text-xl font-bold text-foreground">{Math.round(daySummary.totalProtein)}g</p>
                <p className="text-xs text-muted-foreground">Protein</p>
              </div>
              <div>
                <p className="text-xl font-bold text-foreground">{Math.round(daySummary.totalCarbs)}g</p>
                <p className="text-xs text-muted-foreground">Carbs</p>
              </div>
              <div>
                <p className="text-xl font-bold text-foreground">{Math.round(daySummary.totalFat)}g</p>
                <p className="text-xs text-muted-foreground">Fat</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Meal Groups */}
        {loadingLogs ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : mealLogs.length === 0 ? (
          <Card className="border-dashed border-2 border-border">
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground mb-2">No meals logged for this day</p>
              <Button variant="outline" onClick={() => navigate("/food-scanner")}>
                Log Your First Meal
              </Button>
            </CardContent>
          </Card>
        ) : (
          Object.entries(groupedMeals).map(([mealType, meals]) => {
            const Icon = getMealIcon(mealType);
            const mealCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);

            return (
              <div key={mealType} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-primary" />
                    <h4 className="font-medium text-foreground capitalize">{mealType}</h4>
                  </div>
                  <span className="text-sm text-muted-foreground">{mealCalories} cal</span>
                </div>

                {meals.map((meal) => (
                  <Card key={meal.id} className="border-border/50">
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-foreground">{meal.food_name}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(meal.logged_at), "h:mm a")}
                          </p>
                        </div>
                        <span className="text-sm font-medium text-primary">{meal.calories} cal</span>
                      </div>
                      <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                        <span>P: {Math.round(Number(meal.protein_g))}g</span>
                        <span>C: {Math.round(Number(meal.carbs_g))}g</span>
                        <span>F: {Math.round(Number(meal.fat_g))}g</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            );
          })
        )}

        {/* Quick Navigation */}
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => setSelectedDate(subDays(new Date(), 7))}
          >
            Last Week
          </Button>
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => setSelectedDate(new Date())}
          >
            Today
          </Button>
        </div>
      </div>
    </PageLayout>
  );
}
