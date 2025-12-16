import { useNavigate, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Activity, Utensils, TrendingUp, Brain } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import logo from "@/assets/logo.png";

const features = [
  {
    icon: Brain,
    title: "AI-Powered Analysis",
    description: "Get personalized diet and workout recommendations",
  },
  {
    icon: Utensils,
    title: "Smart Meal Planning",
    description: "Budget-conscious nutrition plans tailored to you",
  },
  {
    icon: Activity,
    title: "Progress Tracking",
    description: "Visualize your health journey with detailed analytics",
  },
  {
    icon: TrendingUp,
    title: "Goal Achievement",
    description: "Stay motivated with milestone tracking",
  },
];

export default function Index() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (!loading && user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, loading, navigate]);

  // Show nothing while checking auth status to prevent flash
  if (loading) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        {/* Logo */}
        <div className="w-20 h-20 rounded-2xl overflow-hidden mb-6 shadow-lg animate-scale-in">
          <img src={logo} alt="EnrFit AI Logo" className="w-full h-full object-cover" />
        </div>

        <h1 className="text-3xl font-bold text-foreground mb-2 animate-slide-up">
          EnrFit AI
        </h1>
        <p className="text-muted-foreground text-lg mb-8 animate-slide-up">
          Your Personal AI Fitness Coach
        </p>

        {/* Features Grid */}
        <div className="grid grid-cols-2 gap-4 w-full max-w-sm mb-8">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="card-elevated text-left animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <feature.icon className="h-6 w-6 text-primary mb-2" />
              <h3 className="font-medium text-sm text-foreground mb-1">
                {feature.title}
              </h3>
              <p className="text-xs text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="w-full max-w-sm space-y-3">
          <Button
            className="w-full btn-gradient h-12 text-base"
            onClick={() => navigate("/auth?mode=signup")}
          >
            Get Started
          </Button>
          <Button
            variant="outline"
            className="w-full h-12 text-base"
            onClick={() => navigate("/auth?mode=login")}
          >
            I already have an account
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-4 text-center text-sm text-muted-foreground">
        <p>
          By continuing, you agree to our{" "}
          <Link to="/terms" className="text-primary hover:underline">
            Terms of Service
          </Link>{" "}
          &{" "}
          <Link to="/privacy" className="text-primary hover:underline">
            Privacy Policy
          </Link>
        </p>
      </footer>
    </div>
  );
}
