import { useState } from "react";
import { PageLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, RefreshCw, Coffee, UtensilsCrossed, Moon, Apple, Loader2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { generateMealPlan, MealItem, getDailyNutritionStats } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { MealTrackingCard } from "@/components/meal-planning/MealTrackingCard";

export default function MealPlanning() {
  const [activeTab, setActiveTab] = useState("breakfast");
  const { toast } = useToast();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split('T')[0];

  // Fetch AI-generated meal plan
  const { data: mealPlan, isLoading, error, refetch } = useQuery({
    queryKey: ["meal-plan", today],
    queryFn: () => generateMealPlan("all", today),
    staleTime: 1000 * 60 * 30, // Cache for 30 minutes
  });

  // Fetch actual nutrition stats for today
  const { data: nutritionStats } = useQuery({
    queryKey: ["nutrition-stats", today],
    queryFn: () => getDailyNutritionStats(today),
  });

  const regenerateMutation = useMutation({
    mutationFn: () => generateMealPlan("all", today),
    onSuccess: (data) => {
      queryClient.setQueryData(["meal-plan", today], data);
      toast({
        title: "Meal plan regenerated!",
        description: "Your new personalized meal plan is ready.",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to regenerate",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    },
  });

  const getMealType = (tab: string): "breakfast" | "lunch" | "dinner" | "snack" => {
    if (tab === "snacks") return "snack";
    return tab as "breakfast" | "lunch" | "dinner";
  };

  const handleMealLogged = () => {
    // Refresh nutrition stats when a meal is logged
    queryClient.invalidateQueries({ queryKey: ["nutrition-stats", today] });
  };

  const tabIcons = {
    breakfast: Coffee,
    lunch: UtensilsCrossed,
    dinner: Moon,
    snacks: Apple,
  };

  const getMealItems = (mealType: string): MealItem[] => {
    if (!mealPlan?.meals) return [];
    
    if (mealType === "snacks") {
      return mealPlan.meals.snacks || [];
    }
    
    const meal = mealPlan.meals[mealType as keyof typeof mealPlan.meals];
    if (Array.isArray(meal)) return meal;
    return meal ? [meal as MealItem] : [];
  };

  const dailyTotals = mealPlan?.dailyTotals || {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  };

  return (
    <PageLayout title={t("mealPlanning")}>
      <div className="space-y-4">
        {/* Date Selector */}
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">{t("todaysPlan")}</p>
                <p className="text-sm text-muted-foreground">
                  {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                </p>
              </div>
            </div>
            <Button variant="ghost" size="icon">
              <Calendar className="h-5 w-5" />
            </Button>
          </CardContent>
        </Card>

        {/* Daily Summary */}
        <Card className="border-border/50 bg-primary/5">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-2">{t("aiGeneratedPlan")}</p>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <p className="text-lg font-bold text-primary">{dailyTotals.calories}</p>
                <p className="text-xs text-muted-foreground">{t("calories")}</p>
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{dailyTotals.protein}g</p>
                <p className="text-xs text-muted-foreground">{t("protein")}</p>
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{dailyTotals.carbs}g</p>
                <p className="text-xs text-muted-foreground">{t("carbs")}</p>
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{dailyTotals.fat}g</p>
                <p className="text-xs text-muted-foreground">{t("fat")}</p>
              </div>
            </div>
            {nutritionStats && nutritionStats.meal_count > 0 && (
              <div className="mt-3 pt-3 border-t border-border/50">
                <p className="text-xs text-muted-foreground mb-1">{t("loggedToday")}</p>
                <p className="text-sm">
                  <span className="text-primary font-medium">{nutritionStats.total_calories}</span>
                  <span className="text-muted-foreground"> cal from {nutritionStats.meal_count} meals</span>
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Loading State */}
        {isLoading && (
          <Card className="border-border/50">
            <CardContent className="p-8 flex flex-col items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
              <p className="text-muted-foreground">Generating your personalized meal plan...</p>
            </CardContent>
          </Card>
        )}

        {/* Error State */}
        {error && (
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="p-4 text-center">
              <p className="text-destructive mb-2">Failed to generate meal plan</p>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Meal Tabs */}
        {mealPlan && (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="breakfast" className="flex flex-col gap-1 py-2">
                <Coffee className="h-4 w-4" />
                <span className="text-xs">{t("breakfast")}</span>
              </TabsTrigger>
              <TabsTrigger value="lunch" className="flex flex-col gap-1 py-2">
                <UtensilsCrossed className="h-4 w-4" />
                <span className="text-xs">{t("lunch")}</span>
              </TabsTrigger>
              <TabsTrigger value="dinner" className="flex flex-col gap-1 py-2">
                <Moon className="h-4 w-4" />
                <span className="text-xs">{t("dinner")}</span>
              </TabsTrigger>
              <TabsTrigger value="snacks" className="flex flex-col gap-1 py-2">
                <Apple className="h-4 w-4" />
                <span className="text-xs">{t("snacks")}</span>
              </TabsTrigger>
            </TabsList>

            {Object.keys(tabIcons).map((mealType) => (
              <TabsContent key={mealType} value={mealType} className="space-y-3 mt-4">
                {getMealItems(mealType).map((meal, index) => (
                  <MealTrackingCard 
                    key={index} 
                    meal={meal}
                    mealType={getMealType(mealType)}
                    onMealLogged={handleMealLogged}
                  />
                ))}
                {getMealItems(mealType).length === 0 && (
                  <p className="text-center text-muted-foreground py-4">{t("noMealsPlanned")}</p>
                )}
              </TabsContent>
            ))}
          </Tabs>
        )}

        {/* Tips */}
        {mealPlan?.tips && mealPlan.tips.length > 0 && (
          <Card className="border-border/50">
            <CardContent className="p-4">
              <p className="text-sm font-medium text-foreground mb-2">{t("tips")}</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                {mealPlan.tips.map((tip, i) => (
                  <li key={i}>• {tip}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Action Button */}
        <Button 
          variant="outline" 
          className="w-full flex items-center justify-center gap-2"
          onClick={() => regenerateMutation.mutate()}
          disabled={regenerateMutation.isPending}
        >
          {regenerateMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          {t("regeneratePlan")}
        </Button>
      </div>
    </PageLayout>
  );
}
