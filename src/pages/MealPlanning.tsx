import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { PageLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, RefreshCw, ShoppingCart, Coffee, UtensilsCrossed, Moon, Apple } from "lucide-react";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

interface MealCardProps {
  title: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

function MealCard({ title, description, calories, protein, carbs, fat }: MealCardProps) {
  return (
    <Card className="border-border/50">
      <CardContent className="p-4">
        <h4 className="font-medium text-foreground mb-1">{title}</h4>
        <p className="text-sm text-muted-foreground mb-3">{description}</p>
        <div className="flex gap-3 text-xs">
          <span className="text-primary font-medium">{calories} cal</span>
          <span className="text-muted-foreground">P: {protein}g</span>
          <span className="text-muted-foreground">C: {carbs}g</span>
          <span className="text-muted-foreground">F: {fat}g</span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function MealPlanning() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("breakfast");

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

  // Placeholder meal data
  const meals = {
    breakfast: [
      { title: "Greek Yogurt Bowl", description: "With berries, honey, and granola", calories: 350, protein: 20, carbs: 45, fat: 10 },
      { title: "Avocado Toast", description: "Whole grain bread with poached eggs", calories: 420, protein: 18, carbs: 35, fat: 24 },
    ],
    lunch: [
      { title: "Grilled Chicken Salad", description: "Mixed greens with quinoa and veggies", calories: 480, protein: 35, carbs: 30, fat: 22 },
      { title: "Turkey Wrap", description: "Whole wheat wrap with hummus", calories: 400, protein: 28, carbs: 40, fat: 14 },
    ],
    dinner: [
      { title: "Salmon with Vegetables", description: "Baked salmon with roasted broccoli", calories: 520, protein: 40, carbs: 25, fat: 28 },
      { title: "Lean Beef Stir-Fry", description: "With brown rice and mixed vegetables", calories: 580, protein: 38, carbs: 55, fat: 20 },
    ],
    snacks: [
      { title: "Mixed Nuts", description: "Almonds, walnuts, and cashews", calories: 180, protein: 6, carbs: 8, fat: 16 },
      { title: "Apple with Peanut Butter", description: "Fresh apple slices with natural PB", calories: 220, protein: 7, carbs: 28, fat: 12 },
    ],
  };

  const tabIcons = {
    breakfast: Coffee,
    lunch: UtensilsCrossed,
    dinner: Moon,
    snacks: Apple,
  };

  return (
    <PageLayout title="Meal Planning">
      <div className="space-y-4">
        {/* Date Selector */}
        <Card className="border-border/50">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">Today's Plan</p>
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
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <p className="text-lg font-bold text-primary">1,850</p>
                <p className="text-xs text-muted-foreground">Calories</p>
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">120g</p>
                <p className="text-xs text-muted-foreground">Protein</p>
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">180g</p>
                <p className="text-xs text-muted-foreground">Carbs</p>
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">65g</p>
                <p className="text-xs text-muted-foreground">Fat</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Meal Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            {Object.entries(tabIcons).map(([key, Icon]) => (
              <TabsTrigger key={key} value={key} className="flex flex-col gap-1 py-2">
                <Icon className="h-4 w-4" />
                <span className="text-xs capitalize">{key}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {Object.entries(meals).map(([mealType, mealList]) => (
            <TabsContent key={mealType} value={mealType} className="space-y-3 mt-4">
              {mealList.map((meal, index) => (
                <MealCard key={index} {...meal} />
              ))}
            </TabsContent>
          ))}
        </Tabs>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Regenerate
          </Button>
          <Button variant="outline" className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4" />
            Shopping List
          </Button>
        </div>
      </div>
    </PageLayout>
  );
}
