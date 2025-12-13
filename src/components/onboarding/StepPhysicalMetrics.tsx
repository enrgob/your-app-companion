import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Ruler } from "lucide-react";

export interface PhysicalMetricsData {
  heightCm: string;
  currentWeightKg: string;
  targetWeightKg: string;
}

interface StepPhysicalMetricsProps {
  data: PhysicalMetricsData;
  onChange: (data: PhysicalMetricsData) => void;
}

export function StepPhysicalMetrics({ data, onChange }: StepPhysicalMetricsProps) {
  const weightDiff = data.currentWeightKg && data.targetWeightKg
    ? parseFloat(data.targetWeightKg) - parseFloat(data.currentWeightKg)
    : null;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Ruler className="h-7 w-7 text-primary" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Your Physical Metrics</h2>
        <p className="text-muted-foreground mt-1">We'll use this to calculate your needs</p>
      </div>

      {/* Form */}
      <div className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="height">Height</Label>
          <div className="relative">
            <Input
              id="height"
              type="number"
              placeholder="170"
              value={data.heightCm}
              onChange={(e) => onChange({ ...data, heightCm: e.target.value })}
              className="pr-12"
              min="100"
              max="250"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
              cm
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="currentWeight">Current Weight</Label>
          <div className="relative">
            <Input
              id="currentWeight"
              type="number"
              placeholder="70"
              value={data.currentWeightKg}
              onChange={(e) => onChange({ ...data, currentWeightKg: e.target.value })}
              className="pr-12"
              min="30"
              max="300"
              step="0.1"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
              kg
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="targetWeight">Target Weight</Label>
          <div className="relative">
            <Input
              id="targetWeight"
              type="number"
              placeholder="65"
              value={data.targetWeightKg}
              onChange={(e) => onChange({ ...data, targetWeightKg: e.target.value })}
              className="pr-12"
              min="30"
              max="300"
              step="0.1"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
              kg
            </span>
          </div>
        </div>

        {/* Goal Preview */}
        {weightDiff !== null && !isNaN(weightDiff) && (
          <div className="rounded-lg bg-muted/50 p-4 text-center">
            <p className="text-sm text-muted-foreground">Your Goal</p>
            <p className="text-lg font-semibold text-foreground mt-1">
              {weightDiff > 0 ? "Gain" : weightDiff < 0 ? "Lose" : "Maintain"}{" "}
              {Math.abs(weightDiff).toFixed(1)} kg
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
