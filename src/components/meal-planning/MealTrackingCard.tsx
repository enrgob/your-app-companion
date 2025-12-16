import { useState } from "react";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Check, X, Edit3, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { logMeal, analyzeFood, MealItem } from "@/lib/api";

const customFoodSchema = z.object({
  description: z.string().trim().min(3, "Please describe what you ate").max(500, "Description too long"),
});

interface MealTrackingCardProps {
  meal: MealItem;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  onMealLogged?: () => void;
}

export function MealTrackingCard({ meal, mealType, onMealLogged }: MealTrackingCardProps) {
  const [isLogging, setIsLogging] = useState(false);
  const [showCustomDialog, setShowCustomDialog] = useState(false);
  const [customFood, setCustomFood] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const handleMarkAsEaten = async () => {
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
    } catch (err) {
      toast.error("Failed to log meal");
    } finally {
      setIsLogging(false);
    }
  };

  const handleLogCustomFood = async () => {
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
      <Card className="border-border/50">
        <CardContent className="p-4">
          <div className="flex justify-between items-start mb-1">
            <h4 className="font-medium text-foreground">{meal.name}</h4>
            {meal.prepTime && (
              <span className="text-xs text-muted-foreground">{meal.prepTime}</span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-3">{meal.description}</p>
          <div className="flex gap-3 text-xs mb-4">
            <span className="text-primary font-medium">{meal.calories} cal</span>
            <span className="text-muted-foreground">P: {meal.protein}g</span>
            <span className="text-muted-foreground">C: {meal.carbs}g</span>
            <span className="text-muted-foreground">F: {meal.fat}g</span>
          </div>
          
          {/* Action Buttons */}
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
              I ate this
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 gap-2"
              onClick={() => setShowCustomDialog(true)}
            >
              <Edit3 className="h-4 w-4" />
              Ate something else
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Custom Food Dialog */}
      <Dialog open={showCustomDialog} onOpenChange={setShowCustomDialog}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Log What You Actually Ate</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              Describe what you ate and our AI will analyze the nutritional content.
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
                Cancel
              </Button>
              <Button
                className="flex-1 gap-2"
                onClick={handleLogCustomFood}
                disabled={isAnalyzing || !customFood.trim()}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  "Analyze & Log"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
