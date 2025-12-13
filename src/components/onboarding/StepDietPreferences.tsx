import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Utensils } from "lucide-react";

export interface DietPreferencesData {
  dietPreferences: string[];
  monthlyFoodBudget: string;
  currency: string;
}

interface StepDietPreferencesProps {
  data: DietPreferencesData;
  onChange: (data: DietPreferencesData) => void;
}

const dietOptions = [
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan", label: "Vegan" },
  { id: "pescatarian", label: "Pescatarian" },
  { id: "keto", label: "Keto" },
  { id: "paleo", label: "Paleo" },
  { id: "gluten_free", label: "Gluten-Free" },
  { id: "dairy_free", label: "Dairy-Free" },
  { id: "low_carb", label: "Low Carb" },
  { id: "high_protein", label: "High Protein" },
  { id: "halal", label: "Halal" },
  { id: "kosher", label: "Kosher" },
  { id: "none", label: "No restrictions" },
];

const currencies = [
  { value: "USD", label: "$ USD" },
  { value: "EUR", label: "€ EUR" },
  { value: "GBP", label: "£ GBP" },
  { value: "INR", label: "₹ INR" },
  { value: "AUD", label: "$ AUD" },
  { value: "CAD", label: "$ CAD" },
];

export function StepDietPreferences({ data, onChange }: StepDietPreferencesProps) {
  const togglePreference = (id: string) => {
    const current = data.dietPreferences;
    if (current.includes(id)) {
      onChange({ ...data, dietPreferences: current.filter((p) => p !== id) });
    } else {
      onChange({ ...data, dietPreferences: [...current, id] });
    }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Utensils className="h-7 w-7 text-primary" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Diet Preferences</h2>
        <p className="text-muted-foreground mt-1">We'll tailor meal plans to your needs</p>
      </div>

      {/* Form */}
      <div className="space-y-6">
        <div className="space-y-3">
          <Label>Dietary Restrictions</Label>
          <div className="grid grid-cols-2 gap-2">
            {dietOptions.map((option) => (
              <div
                key={option.id}
                className={`flex items-center space-x-2 rounded-lg border-2 p-3 cursor-pointer transition-all ${
                  data.dietPreferences.includes(option.id)
                    ? "border-primary bg-primary/5"
                    : "border-muted hover:border-muted-foreground/30"
                }`}
                onClick={() => togglePreference(option.id)}
              >
                <Checkbox
                  id={option.id}
                  checked={data.dietPreferences.includes(option.id)}
                  onCheckedChange={() => togglePreference(option.id)}
                />
                <label
                  htmlFor={option.id}
                  className="text-sm font-medium cursor-pointer flex-1"
                >
                  {option.label}
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <Label>Monthly Food Budget</Label>
          <div className="flex gap-3">
            <Select
              value={data.currency}
              onValueChange={(value) => onChange({ ...data, currency: value })}
            >
              <SelectTrigger className="w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {currencies.map((curr) => (
                  <SelectItem key={curr.value} value={curr.value}>
                    {curr.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="number"
              placeholder="500"
              value={data.monthlyFoodBudget}
              onChange={(e) => onChange({ ...data, monthlyFoodBudget: e.target.value })}
              className="flex-1"
              min="0"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            This helps us suggest budget-friendly meal options
          </p>
        </div>
      </div>
    </div>
  );
}
