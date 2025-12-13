import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Briefcase } from "lucide-react";

export interface LifestyleData {
  profession: string;
  workingHoursPerDay: number;
  activityLevel: string;
}

interface StepLifestyleProps {
  data: LifestyleData;
  onChange: (data: LifestyleData) => void;
}

const activityLevels = [
  { value: "sedentary", label: "Sedentary", description: "Little to no exercise" },
  { value: "lightly_active", label: "Lightly Active", description: "Light exercise 1-3 days/week" },
  { value: "moderately_active", label: "Moderately Active", description: "Moderate exercise 3-5 days/week" },
  { value: "very_active", label: "Very Active", description: "Hard exercise 6-7 days/week" },
  { value: "extremely_active", label: "Extremely Active", description: "Very hard exercise & physical job" },
];

export function StepLifestyle({ data, onChange }: StepLifestyleProps) {
  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Briefcase className="h-7 w-7 text-primary" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Your Lifestyle</h2>
        <p className="text-muted-foreground mt-1">Help us understand your daily routine</p>
      </div>

      {/* Form */}
      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="profession">Profession</Label>
          <Input
            id="profession"
            placeholder="Software Engineer"
            value={data.profession}
            onChange={(e) => onChange({ ...data, profession: e.target.value })}
          />
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Label>Working Hours per Day</Label>
            <span className="text-sm font-medium text-primary">{data.workingHoursPerDay}h</span>
          </div>
          <Slider
            value={[data.workingHoursPerDay]}
            onValueChange={([value]) => onChange({ ...data, workingHoursPerDay: value })}
            min={0}
            max={16}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0h</span>
            <span>8h</span>
            <span>16h</span>
          </div>
        </div>

        <div className="space-y-3">
          <Label>Activity Level</Label>
          <RadioGroup
            value={data.activityLevel}
            onValueChange={(value) => onChange({ ...data, activityLevel: value })}
            className="space-y-2"
          >
            {activityLevels.map((level) => (
              <div key={level.value}>
                <RadioGroupItem
                  value={level.value}
                  id={level.value}
                  className="peer sr-only"
                />
                <Label
                  htmlFor={level.value}
                  className="flex flex-col rounded-lg border-2 border-muted bg-popover p-3 hover:bg-accent cursor-pointer transition-all peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
                >
                  <span className="font-medium">{level.label}</span>
                  <span className="text-xs text-muted-foreground">{level.description}</span>
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      </div>
    </div>
  );
}
