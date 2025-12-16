import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { PageLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";

interface ProfileData {
  full_name: string;
  date_of_birth: string;
  gender: string;
  height_cm: number | null;
  current_weight_kg: number | null;
  target_weight_kg: number | null;
  activity_level: string;
  profession: string;
}

export default function ProfileEdit() {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profile, setProfile] = useState<ProfileData>({
    full_name: "",
    date_of_birth: "",
    gender: "",
    height_cm: null,
    current_weight_kg: null,
    target_weight_kg: null,
    activity_level: "",
    profession: "",
  });

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth?mode=login");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    async function fetchProfile() {
      if (!user) return;

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (data && !error) {
        setProfile({
          full_name: data.full_name || "",
          date_of_birth: data.date_of_birth || "",
          gender: data.gender || "",
          height_cm: data.height_cm,
          current_weight_kg: data.current_weight_kg,
          target_weight_kg: data.target_weight_kg,
          activity_level: data.activity_level || "",
          profession: data.profession || "",
        });
      }
      setLoadingProfile(false);
    }

    if (user) {
      fetchProfile();
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: profile.full_name || null,
        date_of_birth: profile.date_of_birth || null,
        gender: profile.gender || null,
        height_cm: profile.height_cm,
        current_weight_kg: profile.current_weight_kg,
        target_weight_kg: profile.target_weight_kg,
        activity_level: profile.activity_level || null,
        profession: profile.profession || null,
      })
      .eq("user_id", user.id);

    setSaving(false);

    if (error) {
      toast.error(t("failedToUpdate"));
    } else {
      toast.success(t("profileUpdated"));
      navigate("/profile");
    }
  };

  if (loading || loadingProfile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <PageLayout title={t("editProfile")}>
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

        {/* Basic Info */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t("basicInformation")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">{t("fullName")}</Label>
              <Input
                id="full_name"
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                placeholder={t("enterYourName")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date_of_birth">{t("dateOfBirth")}</Label>
              <Input
                id="date_of_birth"
                type="date"
                value={profile.date_of_birth}
                onChange={(e) => setProfile({ ...profile, date_of_birth: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">{t("gender")}</Label>
              <Select 
                value={profile.gender} 
                onValueChange={(value) => setProfile({ ...profile, gender: value })}
              >
                <SelectTrigger id="gender">
                  <SelectValue placeholder={t("selectGender")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">{t("male")}</SelectItem>
                  <SelectItem value="female">{t("female")}</SelectItem>
                  <SelectItem value="other">{t("other")}</SelectItem>
                  <SelectItem value="prefer_not_to_say">{t("preferNotToSay")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="profession">{t("profession")}</Label>
              <Input
                id="profession"
                value={profile.profession}
                onChange={(e) => setProfile({ ...profile, profession: e.target.value })}
                placeholder={t("professionPlaceholder")}
              />
            </div>
          </CardContent>
        </Card>

        {/* Physical Metrics */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t("physicalMetrics")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="height">{t("height")} (cm)</Label>
              <Input
                id="height"
                type="number"
                value={profile.height_cm || ""}
                onChange={(e) => setProfile({ ...profile, height_cm: e.target.value ? Number(e.target.value) : null })}
                placeholder={t("heightPlaceholder")}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="current_weight">{t("currentWeightKg")}</Label>
                <Input
                  id="current_weight"
                  type="number"
                  step="0.1"
                  value={profile.current_weight_kg || ""}
                  onChange={(e) => setProfile({ ...profile, current_weight_kg: e.target.value ? Number(e.target.value) : null })}
                  placeholder="70"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="target_weight">{t("targetWeightKg")}</Label>
                <Input
                  id="target_weight"
                  type="number"
                  step="0.1"
                  value={profile.target_weight_kg || ""}
                  onChange={(e) => setProfile({ ...profile, target_weight_kg: e.target.value ? Number(e.target.value) : null })}
                  placeholder="65"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Activity Level */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t("activityLevel")}</CardTitle>
          </CardHeader>
          <CardContent>
            <Select 
              value={profile.activity_level} 
              onValueChange={(value) => setProfile({ ...profile, activity_level: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("selectActivityLevel")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sedentary">{t("sedentary")}</SelectItem>
                <SelectItem value="light">{t("lightlyActive")}</SelectItem>
                <SelectItem value="moderate">{t("moderatelyActive")}</SelectItem>
                <SelectItem value="active">{t("veryActive")}</SelectItem>
                <SelectItem value="extra_active">{t("extraActive")}</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Save Button */}
        <Button 
          className="w-full" 
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {t("saveChanges")}
        </Button>
      </div>
    </PageLayout>
  );
}
