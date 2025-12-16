import { Home, Utensils, Camera, TrendingUp, User } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { TranslationKey } from "@/lib/translations";

const navItems: { icon: typeof Home; labelKey: TranslationKey; href: string; isMain?: boolean }[] = [
  { icon: Home, labelKey: "home", href: "/dashboard" },
  { icon: Utensils, labelKey: "mealPlans", href: "/meal-planning" },
  { icon: Camera, labelKey: "scanner", href: "/food-scanner", isMain: true },
  { icon: TrendingUp, labelKey: "progress", href: "/progress" },
  { icon: User, labelKey: "profile", href: "/profile" },
];

export function BottomNav() {
  const location = useLocation();
  const { t } = useLanguage();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-t border-border safe-bottom">
      <div className="flex items-center justify-around h-bottom-nav max-w-lg mx-auto px-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          const Icon = item.icon;

          if (item.isMain) {
            return (
              <Link
                key={item.href}
                to={item.href}
                className="flex flex-col items-center justify-center -mt-6"
              >
                <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center shadow-lg animate-pulse-glow">
                  <Icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <span className="text-xs mt-1 text-muted-foreground">{t(item.labelKey)}</span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex flex-col items-center justify-center touch-target transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Icon className={cn("h-6 w-6", isActive && "stroke-[2.5]")} />
              <span className={cn("text-xs mt-1", isActive && "font-medium")}>
                {t(item.labelKey)}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
