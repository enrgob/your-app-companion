import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { PageLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { 
  User, 
  Settings, 
  Target, 
  Heart, 
  Bell, 
  Shield, 
  HelpCircle, 
  LogOut, 
  ChevronRight,
  Loader2,
  Camera
} from "lucide-react";

interface ProfileData {
  full_name: string | null;
  current_weight_kg: number | null;
  target_weight_kg: number | null;
  height_cm: number | null;
}

export default function Profile() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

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
        .select("full_name, current_weight_kg, target_weight_kg, height_cm")
        .eq("user_id", user.id)
        .single();

      if (data && !error) {
        setProfile(data);
      }
      setLoadingProfile(false);
    }

    if (user) {
      fetchProfile();
    }
  }, [user]);

  if (loading || loadingProfile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const menuItems = [
    { icon: User, label: "Personal Information", href: "/profile/edit" },
    { icon: Target, label: "Goals & Targets", href: "/profile/goals" },
    { icon: Heart, label: "Health Metrics", href: "/profile/health" },
    { icon: Bell, label: "Notifications", href: "/settings/notifications" },
    { icon: Shield, label: "Privacy & Security", href: "/settings/privacy" },
    { icon: Settings, label: "App Settings", href: "/settings" },
    { icon: HelpCircle, label: "Help & Support", href: "/help" },
  ];

  const initials = profile?.full_name
    ? profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : user?.email?.[0]?.toUpperCase() || "U";

  return (
    <PageLayout title="Profile">
      <div className="space-y-4">
        {/* Profile Header */}
        <Card className="border-border/50">
          <CardContent className="p-6 flex flex-col items-center text-center">
            <div className="relative">
              <Avatar className="h-24 w-24">
                <AvatarImage src="" />
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <button className="absolute bottom-0 right-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <Camera className="h-4 w-4 text-primary-foreground" />
              </button>
            </div>
            <h2 className="font-semibold text-lg text-foreground mt-4">
              {profile?.full_name || "Set up your profile"}
            </h2>
            <p className="text-sm text-muted-foreground">{user?.email}</p>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4 mt-4 w-full">
              <div className="text-center">
                <p className="text-lg font-bold text-foreground">
                  {profile?.current_weight_kg || "--"}
                </p>
                <p className="text-xs text-muted-foreground">Current kg</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-primary">
                  {profile?.target_weight_kg || "--"}
                </p>
                <p className="text-xs text-muted-foreground">Target kg</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-foreground">
                  {profile?.height_cm || "--"}
                </p>
                <p className="text-xs text-muted-foreground">Height cm</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Menu Items */}
        <div className="space-y-2">
          {menuItems.map((item, index) => (
            <Card
              key={index}
              className="border-border/50 cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => navigate(item.href)}
            >
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  <item.icon className="h-5 w-5 text-foreground" />
                </div>
                <span className="flex-1 text-foreground">{item.label}</span>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Sign Out */}
        <Button
          variant="outline"
          className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>

        {/* App Version */}
        <p className="text-center text-xs text-muted-foreground">
          HealthMate AI v1.0.0
        </p>
      </div>
    </PageLayout>
  );
}
