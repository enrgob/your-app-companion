import { type OnboardingData } from "@/pages/Onboarding";
import { CheckCircle2, User, Ruler, Briefcase, Utensils } from "lucide-react";

interface StepReviewProps {
  data: OnboardingData;
}

const activityLabels: Record<string, string> = {
  sedentary: "Sedentary",
  lightly_active: "Lightly Active",
  moderately_active: "Moderately Active",
  very_active: "Very Active",
  extremely_active: "Extremely Active",
};

const genderLabels: Record<string, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
  prefer_not_to_say: "Prefer not to say",
};

export function StepReview({ data }: StepReviewProps) {
  const sections = [
    {
      icon: User,
      title: "Basic Info",
      items: [
        { label: "Name", value: data.basicInfo.fullName || "Not provided" },
        { label: "Date of Birth", value: data.basicInfo.dateOfBirth || "Not provided" },
        { label: "Gender", value: genderLabels[data.basicInfo.gender] || "Not provided" },
      ],
    },
    {
      icon: Ruler,
      title: "Physical Metrics",
      items: [
        { label: "Height", value: data.physicalMetrics.heightCm ? `${data.physicalMetrics.heightCm} cm` : "Not provided" },
        { label: "Current Weight", value: data.physicalMetrics.currentWeightKg ? `${data.physicalMetrics.currentWeightKg} kg` : "Not provided" },
        { label: "Target Weight", value: data.physicalMetrics.targetWeightKg ? `${data.physicalMetrics.targetWeightKg} kg` : "Not provided" },
      ],
    },
    {
      icon: Briefcase,
      title: "Lifestyle",
      items: [
        { label: "Profession", value: data.lifestyle.profession || "Not provided" },
        { label: "Working Hours", value: `${data.lifestyle.workingHoursPerDay}h/day` },
        { label: "Activity Level", value: activityLabels[data.lifestyle.activityLevel] || "Not provided" },
      ],
    },
    {
      icon: Utensils,
      title: "Diet Preferences",
      items: [
        { 
          label: "Dietary Restrictions", 
          value: data.dietPreferences.dietPreferences.length > 0 
            ? data.dietPreferences.dietPreferences.join(", ").replace(/_/g, " ")
            : "None" 
        },
        { 
          label: "Monthly Budget", 
          value: data.dietPreferences.monthlyFoodBudget 
            ? `${data.dietPreferences.currency} ${data.dietPreferences.monthlyFoodBudget}`
            : "Not provided" 
        },
      ],
    },
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="h-7 w-7 text-primary" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Review Your Profile</h2>
        <p className="text-muted-foreground mt-1">Make sure everything looks good</p>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {sections.map((section) => (
          <div
            key={section.title}
            className="rounded-lg border border-border bg-card p-4"
          >
            <div className="flex items-center gap-2 mb-3">
              <section.icon className="h-4 w-4 text-primary" />
              <h3 className="font-medium text-sm">{section.title}</h3>
            </div>
            <div className="space-y-2">
              {section.items.map((item) => (
                <div key={item.label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="font-medium text-foreground capitalize">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground text-center">
        You can update these details anytime from your profile settings
      </p>
    </div>
  );
}
