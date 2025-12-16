import { useState } from "react";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Check, Edit3, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { logMeal, analyzeFood, MealItem } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

const customFoodSchema = z.object({
  description: z.string().trim().min(3, "Please describe what you ate").max(500, "Description too long"),
});

interface CustomMealData {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize?: string;
}

interface MealTrackingCardProps {
  meal: MealItem;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  mealIndex: number;
  isCompleted: boolean;
  customMeal?: CustomMealData;
  onMealLogged?: () => void;
  onMealCompleted?: (customMeal?: CustomMealData) => void;
}

export function MealTrackingCard({ 
  meal, 
  mealType, 
  mealIndex,
  isCompleted,
  customMeal,
  onMealLogged, 
  onMealCompleted 
}: MealTrackingCardProps) {
  const { t } = useLanguage();
  const [isLogging, setIsLogging] = useState(false);
  const [showCustomDialog, setShowCustomDialog] = useState(false);
  const [customFood, setCustomFood] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");

  // Display the custom meal if it was logged, otherwise show the planned meal
  const displayMeal = customMeal ? {
    name: customMeal.name,
    calories: customMeal.calories,
    protein: customMeal.protein,
    carbs: customMeal.carbs,
    fat: customMeal.fat,
    description: customMeal.servingSize || "Custom meal",
    prepTime: undefined,
  } : meal;

  const handleMarkAsEaten = async () => {
    if (isCompleted) return;
    
    setIsLogging(true);
    try {
      await logMeal({
        food_name: meal.name,
        calories: meal.calories,
        protein_g: meal.protein,
        carbs_g: meal.carbs,
        fat_g: meal.fat,
        meal_type: mealType,
      });
      toast.success(`${meal.name} logged!`);
      onMealLogged?.();
      onMealCompleted?.(); // Mark as completed without custom meal
    } catch (err) {
      toast.error("Failed to log meal");
    } finally {
      setIsLogging(false);
    }
  };

  const handleLogCustomFood = async () => {
    if (isCompleted) return;
    
    setError("");
    const validation = customFoodSchema.safeParse({ description: customFood });
    
    if (!validation.success) {
      setError(validation.error.errors[0].message);
      return;
    }

    setIsAnalyzing(true);
    try {
      // Analyze custom food with AI
      const analysis = await analyzeFood(customFood);
      
      // Log the analyzed meal
      await logMeal({
        food_name: analysis.name,
        calories: analysis.calories,
        protein_g: analysis.protein,
        carbs_g: analysis.carbs,
        fat_g: analysis.fat,
        serving_size: analysis.servingSize,
        meal_type: mealType,
      });

      toast.success(`Logged: ${analysis.name} (${analysis.calories} cal)`);
      
      // Mark as completed with custom meal data
      onMealCompleted?.({
        name: analysis.name,
        calories: analysis.calories,
        protein: analysis.protein,
        carbs: analysis.carbs,
        fat: analysis.fat,
        servingSize: analysis.servingSize,
      });
      
      setCustomFood("");
      setShowCustomDialog(false);
      onMealLogged?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to analyze food");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <>
      <Card className={`border-border/50 ${isCompleted ? 'bg-primary/5 border-primary/30' : ''}`}>
        <CardContent className="p-4">
          <div className="flex justify-between items-start mb-1">
            <div className="flex items-center gap-2">
              {isCompleted && (
                <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
              )}
              <h4 className={`font-medium ${isCompleted ? 'text-primary' : 'text-foreground'}`}>
                {displayMeal.name}
              </h4>
            </div>
            {displayMeal.prepTime && (
              <span className="text-xs text-muted-foreground">{displayMeal.prepTime}</span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            {customMeal ? `Custom: ${displayMeal.description}` : displayMeal.description}
          </p>
          <div className="flex gap-3 text-xs mb-4">
            <span className="text-primary font-medium">{displayMeal.calories} cal</span>
            <span className="text-muted-foreground">P: {displayMeal.protein}g</span>
            <span className="text-muted-foreground">C: {displayMeal.carbs}g</span>
            <span className="text-muted-foreground">F: {displayMeal.fat}g</span>
          </div>
          
          {/* Action Buttons - only show if not completed */}
          {!isCompleted ? (
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="default"
                className="flex-1 gap-2"
                onClick={handleMarkAsEaten}
                disabled={isLogging}
              >
                {isLogging ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                {t("iAteThis")}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 gap-2"
                onClick={() => setShowCustomDialog(true)}
              >
                <Edit3 className="h-4 w-4" />
                {t("ateSomethingElse")}
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-center py-2">
              <span className="text-sm text-primary font-medium flex items-center gap-2">
                <Check className="h-4 w-4" />
                {t("completed") || "Completed"}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showCustomDialog} onOpenChange={setShowCustomDialog}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>{t("logWhatYouAte")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              {t("describeFood")}
            </p>
            <div className="space-y-2">
              <Textarea
                placeholder="e.g., 2 chapati with dal and mixed vegetable sabzi, 1 glass of buttermilk"
                value={customFood}
                onChange={(e) => {
                  setCustomFood(e.target.value);
                  setError("");
                }}
                rows={3}
                className="resize-none"
              />
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowCustomDialog(false)}
                disabled={isAnalyzing}
              >
                {t("cancel")}
              </Button>
              <Button
                className="flex-1 gap-2"
                onClick={handleLogCustomFood}
                disabled={isAnalyzing || !customFood.trim()}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("analyzing")}
                  </>
                ) : (
                  t("analyzeAndLog")
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
