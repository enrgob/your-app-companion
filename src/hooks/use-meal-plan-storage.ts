import { useState, useEffect, useCallback } from "react";
import { MealPlan, MealItem } from "@/lib/api";

interface MealCompletion {
  mealType: string;
  mealIndex: number;
  completed: boolean;
  customMeal?: {
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    servingSize?: string;
  };
}

interface StoredMealPlan {
  date: string;
  plan: MealPlan;
  completions: MealCompletion[];
}

const STORAGE_KEY = "healthmate-daily-meal-plan";

export function useMealPlanStorage() {
  const [storedData, setStoredData] = useState<StoredMealPlan | null>(null);
  const today = new Date().toISOString().split("T")[0];

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: StoredMealPlan = JSON.parse(stored);
        // Only use stored data if it's from today
        if (parsed.date === today) {
          setStoredData(parsed);
        } else {
          // Clear old data
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch (e) {
      console.error("Error loading stored meal plan:", e);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [today]);

  // Save meal plan
  const saveMealPlan = useCallback((plan: MealPlan) => {
    const data: StoredMealPlan = {
      date: today,
      plan,
      completions: [],
    };
    setStoredData(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [today]);

  // Mark a meal as completed
  const completeMeal = useCallback((
    mealType: string, 
    mealIndex: number, 
    customMeal?: MealCompletion["customMeal"]
  ) => {
    setStoredData(prev => {
      // If no stored data, create a minimal entry to track completion
      if (!prev) {
        const newData: StoredMealPlan = {
          date: today,
          plan: { meals: {} as MealPlan["meals"], dailyTotals: { calories: 0, protein: 0, carbs: 0, fat: 0 }, tips: [] },
          completions: [{ mealType, mealIndex, completed: true, customMeal }],
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
        return newData;
      }
      
      const existingIndex = prev.completions.findIndex(
        c => c.mealType === mealType && c.mealIndex === mealIndex
      );

      let newCompletions: MealCompletion[];
      if (existingIndex >= 0) {
        // Update existing completion
        newCompletions = [...prev.completions];
        newCompletions[existingIndex] = {
          mealType,
          mealIndex,
          completed: true,
          customMeal,
        };
      } else {
        // Add new completion
        newCompletions = [
          ...prev.completions,
          { mealType, mealIndex, completed: true, customMeal }
        ];
      }

      const newData: StoredMealPlan = {
        ...prev,
        completions: newCompletions,
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, [today]);

  // Check if a meal is completed
  const isMealCompleted = useCallback((mealType: string, mealIndex: number): boolean => {
    if (!storedData) return false;
    return storedData.completions.some(
      c => c.mealType === mealType && c.mealIndex === mealIndex && c.completed
    );
  }, [storedData]);

  // Get custom meal if one was logged for this slot
  const getCustomMeal = useCallback((mealType: string, mealIndex: number): MealCompletion["customMeal"] | undefined => {
    if (!storedData) return undefined;
    const completion = storedData.completions.find(
      c => c.mealType === mealType && c.mealIndex === mealIndex
    );
    return completion?.customMeal;
  }, [storedData]);

  // Clear and regenerate - returns true if cleared
  const clearMealPlan = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setStoredData(null);
  }, []);

  // Check if we have a valid stored plan for today
  const hasStoredPlan = storedData?.date === today && storedData?.plan;

  return {
    storedPlan: hasStoredPlan ? storedData?.plan : null,
    saveMealPlan,
    completeMeal,
    isMealCompleted,
    getCustomMeal,
    clearMealPlan,
    completions: storedData?.completions || [],
  };
}
