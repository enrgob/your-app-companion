import { Menu, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  onBackClick?: () => void;
}

const menuItems = [
  { label: "Settings", href: "/settings" },
  { label: "Help & Support", href: "/help" },
  { label: "Feedback", href: "/feedback" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

export function Header({ title = "EnrFit AI" }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-b border-border safe-top">
      <div className="flex items-center justify-between h-header px-4 max-w-lg mx-auto">
        {/* Logo & Title */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg overflow-hidden">
            <img src={logo} alt="EnrFit AI Logo" className="w-full h-full object-cover" />
          </div>
          <span className="font-semibold text-foreground">{title}</span>
        </Link>

        {/* Right Actions */}
        <div className="flex items-center gap-1">
          {/* Notifications */}
          <Button variant="ghost" size="icon" className="touch-target">
            <Bell className="h-5 w-5 text-muted-foreground" />
          </Button>

          {/* Hamburger Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="touch-target">
                <Menu className="h-5 w-5 text-muted-foreground" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav className="mt-6 space-y-1">
                {menuItems.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    className="flex items-center px-3 py-3 rounded-lg text-foreground hover:bg-muted transition-colors touch-target"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
