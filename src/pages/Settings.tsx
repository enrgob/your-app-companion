import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { PageLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Bell, 
  Sun, 
  Scale, 
  Globe, 
  Trash2, 
  Download,
  Loader2,
  ArrowLeft
} from "lucide-react";
import { toast } from "sonner";
import { Language } from "@/lib/translations";

const languageNames: Record<Language, string> = {
  en: "English",
  hi: "हिन्दी",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
};

export default function Settings() {
  const { user, loading } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  // Settings state
  const [mealReminders, setMealReminders] = useState(true);
  const [workoutReminders, setWorkoutReminders] = useState(true);
  const [progressAlerts, setProgressAlerts] = useState(true);
  const [units, setUnits] = useState("metric");
  const [theme, setTheme] = useState("system");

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

  const handleExportData = () => {
    toast.success(t("exportStarted"));
  };

  const handleClearCache = () => {
    toast.success(t("cacheCleared"));
  };

  const handleLanguageChange = (value: string) => {
    setLanguage(value as Language);
  };

  return (
    <PageLayout title={t("settings")}>
      <div className="space-y-4">
        {/* Back button */}
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => navigate("/profile")}
          className="mb-2"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("backToProfile")}
        </Button>

        {/* Notifications */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">{t("notifications")}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="meal-reminders" className="text-sm">
                {t("mealReminders")}
                <p className="text-xs text-muted-foreground font-normal">
                  {t("mealRemindersDesc")}
                </p>
              </Label>
              <Switch
                id="meal-reminders"
                checked={mealReminders}
                onCheckedChange={setMealReminders}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="workout-reminders" className="text-sm">
                {t("workoutReminders")}
                <p className="text-xs text-muted-foreground font-normal">
                  {t("workoutRemindersDesc")}
                </p>
              </Label>
              <Switch
                id="workout-reminders"
                checked={workoutReminders}
                onCheckedChange={setWorkoutReminders}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="progress-alerts" className="text-sm">
                {t("progressAlerts")}
                <p className="text-xs text-muted-foreground font-normal">
                  {t("progressAlertsDesc")}
                </p>
              </Label>
              <Switch
                id="progress-alerts"
                checked={progressAlerts}
                onCheckedChange={setProgressAlerts}
              />
            </div>
          </CardContent>
        </Card>

        {/* Units */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">{t("units")}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <Select value={units} onValueChange={setUnits}>
              <SelectTrigger>
                <SelectValue placeholder={t("units")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="metric">{t("metric")}</SelectItem>
                <SelectItem value="imperial">{t("imperial")}</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Sun className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">{t("appearance")}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <Select value={theme} onValueChange={setTheme}>
              <SelectTrigger>
                <SelectValue placeholder={t("appearance")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">{t("light")}</SelectItem>
                <SelectItem value="dark">{t("dark")}</SelectItem>
                <SelectItem value="system">{t("systemDefault")}</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Language */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">{t("language")}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger>
                <SelectValue placeholder={t("language")} />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(languageNames).map(([code, name]) => (
                  <SelectItem key={code} value={code}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t("dataManagement")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={handleExportData}
            >
              <Download className="h-4 w-4 mr-2" />
              {t("exportData")}
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={handleClearCache}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {t("clearCache")}
            </Button>
          </CardContent>
        </Card>

        {/* About */}
        <Card className="border-border/50">
          <CardContent className="p-4 space-y-2">
            <p className="text-sm text-muted-foreground">
              <strong>HealthMate AI</strong> v1.0.0
            </p>
            <div className="flex gap-4 text-sm">
              <button className="text-primary hover:underline">{t("termsOfService")}</button>
              <button className="text-primary hover:underline">{t("privacyPolicy")}</button>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
}
