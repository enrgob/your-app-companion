import { useState } from "react";
import { z } from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Scale, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";

const weightSchema = z.object({
  weight: z
    .number({ invalid_type_error: "Please enter a valid number" })
    .min(20, "Weight must be at least 20 kg")
    .max(500, "Weight must be less than 500 kg"),
});

export function WeightLogDialog() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [weight, setWeight] = useState("");
  const [isLogging, setIsLogging] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const weightNum = parseFloat(weight);
    const validation = weightSchema.safeParse({ weight: weightNum });

    if (!validation.success) {
      setError(validation.error.errors[0].message);
      return;
    }

    if (!user) {
      toast.error("Please sign in to log weight");
      return;
    }

    setIsLogging(true);

    try {
      const { error: dbError } = await supabase.from("weight_logs").insert({
        user_id: user.id,
        weight_kg: weightNum,
        logged_at: new Date().toISOString(),
      });

      if (dbError) throw dbError;

      // Also update the profile's current weight
      await supabase
        .from("profiles")
        .update({ current_weight_kg: weightNum })
        .eq("user_id", user.id);

      toast.success("Weight logged successfully!");
      setWeight("");
      setOpen(false);
    } catch (err) {
      toast.error("Failed to log weight. Please try again.");
    } finally {
      setIsLogging(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          {t("logWeight")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[340px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-primary" />
            {t("todaysWeight")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="weight">{t("weightKg")}</Label>
            <Input
              id="weight"
              type="number"
              step="0.1"
              placeholder="e.g., 70.5"
              value={weight}
              onChange={(e) => {
                setWeight(e.target.value);
                setError("");
              }}
              className="text-lg"
              autoFocus
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <Button type="submit" className="w-full" disabled={isLogging || !weight}>
            {isLogging ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {t("loading")}
              </>
            ) : (
              t("save")
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
