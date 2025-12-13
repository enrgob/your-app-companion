import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { ProgressSteps } from "@/components/ui/progress-steps";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, Loader2, Check } from "lucide-react";

import { StepBasicInfo, type BasicInfoData } from "@/components/onboarding/StepBasicInfo";
import { StepPhysicalMetrics, type PhysicalMetricsData } from "@/components/onboarding/StepPhysicalMetrics";
import { StepLifestyle, type LifestyleData } from "@/components/onboarding/StepLifestyle";
import { StepDietPreferences, type DietPreferencesData } from "@/components/onboarding/StepDietPreferences";
import { StepReview } from "@/components/onboarding/StepReview";

const STEPS = ["Basic Info", "Metrics", "Lifestyle", "Diet", "Review"];

export interface OnboardingData {
  basicInfo: BasicInfoData;
  physicalMetrics: PhysicalMetricsData;
  lifestyle: LifestyleData;
  dietPreferences: DietPreferencesData;
}

const initialData: OnboardingData = {
  basicInfo: { fullName: "", dateOfBirth: "", gender: "" },
  physicalMetrics: { heightCm: "", currentWeightKg: "", targetWeightKg: "" },
  lifestyle: { profession: "", workingHoursPerDay: 8, activityLevel: "" },
  dietPreferences: { dietPreferences: [], monthlyFoodBudget: "", currency: "USD" },
};

export default function Onboarding() {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<OnboardingData>(initialData);
  const [isLoading, setIsLoading] = useState(false);
  
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth?mode=signup");
    }
  }, [user, authLoading, navigate]);

  const updateData = <K extends keyof OnboardingData>(
    section: K,
    sectionData: OnboardingData[K]
  ) => {
    setData((prev) => ({ ...prev, [section]: sectionData }));
  };

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    if (!user) return;
    
    setIsLoading(true);
    
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: data.basicInfo.fullName || null,
          date_of_birth: data.basicInfo.dateOfBirth || null,
          gender: data.basicInfo.gender || null,
          height_cm: data.physicalMetrics.heightCm ? parseFloat(data.physicalMetrics.heightCm) : null,
          current_weight_kg: data.physicalMetrics.currentWeightKg ? parseFloat(data.physicalMetrics.currentWeightKg) : null,
          target_weight_kg: data.physicalMetrics.targetWeightKg ? parseFloat(data.physicalMetrics.targetWeightKg) : null,
          profession: data.lifestyle.profession || null,
          working_hours_per_day: data.lifestyle.workingHoursPerDay,
          activity_level: data.lifestyle.activityLevel || null,
          diet_preferences: data.dietPreferences.dietPreferences,
          monthly_food_budget: data.dietPreferences.monthlyFoodBudget ? parseFloat(data.dietPreferences.monthlyFoodBudget) : null,
          currency: data.dietPreferences.currency,
          onboarding_completed: true,
        })
        .eq("user_id", user.id);

      if (error) throw error;

      toast({
        title: "Profile complete!",
        description: "Your personalized health plan is ready.",
      });
      
      navigate("/dashboard");
    } catch (error) {
      toast({
        title: "Error saving profile",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <StepBasicInfo
            data={data.basicInfo}
            onChange={(d) => updateData("basicInfo", d)}
          />
        );
      case 2:
        return (
          <StepPhysicalMetrics
            data={data.physicalMetrics}
            onChange={(d) => updateData("physicalMetrics", d)}
          />
        );
      case 3:
        return (
          <StepLifestyle
            data={data.lifestyle}
            onChange={(d) => updateData("lifestyle", d)}
          />
        );
      case 4:
        return (
          <StepDietPreferences
            data={data.dietPreferences}
            onChange={(d) => updateData("dietPreferences", d)}
          />
        );
      case 5:
        return <StepReview data={data} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="p-4 border-b border-border">
        <div className="max-w-md mx-auto">
          <ProgressSteps steps={STEPS} currentStep={currentStep} />
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-auto px-6 py-8">
        <div className="max-w-md mx-auto">{renderStep()}</div>
      </main>

      {/* Footer Navigation */}
      <footer className="p-4 border-t border-border bg-background">
        <div className="max-w-md mx-auto flex gap-3">
          {currentStep > 1 && (
            <Button
              variant="outline"
              onClick={handleBack}
              className="flex-1 h-12"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          )}
          
          {currentStep < STEPS.length ? (
            <Button
              onClick={handleNext}
              className="flex-1 h-12 btn-gradient"
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              className="flex-1 h-12 btn-gradient"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Complete Setup
                </>
              )}
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}
