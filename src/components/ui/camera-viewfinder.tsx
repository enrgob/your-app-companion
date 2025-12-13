import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Camera, X } from "lucide-react";
import { Button } from "./button";

interface CameraViewfinderProps {
  isActive?: boolean;
  onCapture?: () => void;
  onClose?: () => void;
  children?: ReactNode;
  className?: string;
}

export function CameraViewfinder({
  isActive = false,
  onCapture,
  onClose,
  children,
  className,
}: CameraViewfinderProps) {
  if (!isActive) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 bg-background flex flex-col",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 safe-top">
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-6 w-6" />
        </Button>
        <span className="font-medium">Scan Food</span>
        <div className="w-10" /> {/* Spacer for centering */}
      </div>

      {/* Viewfinder Area */}
      <div className="flex-1 relative bg-black">
        {children}
        
        {/* Viewfinder Overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-64 h-64 border-2 border-primary rounded-2xl relative">
            {/* Corner accents */}
            <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-primary rounded-tl-lg" />
            <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-primary rounded-tr-lg" />
            <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-primary rounded-bl-lg" />
            <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-primary rounded-br-lg" />
          </div>
        </div>
        
        {/* Instructions */}
        <div className="absolute bottom-8 left-0 right-0 text-center">
          <p className="text-primary-foreground/80 text-sm">
            Position food within the frame
          </p>
        </div>
      </div>

      {/* Capture Button */}
      <div className="p-6 flex justify-center safe-bottom bg-background">
        <Button
          size="lg"
          className="w-20 h-20 rounded-full bg-primary hover:bg-primary/90"
          onClick={onCapture}
        >
          <Camera className="h-8 w-8" />
        </Button>
      </div>
    </div>
  );
}
