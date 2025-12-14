import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { PageLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { CameraViewfinder } from "@/components/ui/camera-viewfinder";
import { Camera, Image, Search, Plus, Loader2 } from "lucide-react";

interface FoodResult {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
}

export default function FoodScanner() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [showCamera, setShowCamera] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<FoodResult | null>(null);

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

  const handleCapture = () => {
    setShowCamera(false);
    setAnalyzing(true);
    // Simulate AI analysis
    setTimeout(() => {
      setAnalyzing(false);
      setResult({
        name: "Grilled Chicken Breast",
        calories: 165,
        protein: 31,
        carbs: 0,
        fat: 3.6,
        servingSize: "100g",
      });
    }, 2000);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setAnalyzing(true);
    // Simulate search
    setTimeout(() => {
      setAnalyzing(false);
      setResult({
        name: searchQuery,
        calories: 150,
        protein: 10,
        carbs: 20,
        fat: 5,
        servingSize: "1 serving",
      });
    }, 1000);
  };

  const recentScans = [
    { name: "Apple", calories: 95 },
    { name: "Banana", calories: 105 },
    { name: "Greek Yogurt", calories: 100 },
  ];

  return (
    <PageLayout title="Food Scanner">
      <div className="space-y-4">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search for food..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4"
          />
        </form>

        {/* Camera/Capture Section */}
        {showCamera ? (
          <div className="relative">
            <CameraViewfinder className="aspect-square rounded-lg overflow-hidden" />
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4">
              <Button variant="outline" onClick={() => setShowCamera(false)}>
                Cancel
              </Button>
              <Button onClick={handleCapture} className="bg-primary">
                <Camera className="h-5 w-5 mr-2" />
                Capture
              </Button>
            </div>
          </div>
        ) : (
          <Card className="border-dashed border-2 border-border">
            <CardContent className="p-8 flex flex-col items-center justify-center text-center">
              {analyzing ? (
                <>
                  <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                  <p className="text-muted-foreground">Analyzing food...</p>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Camera className="h-8 w-8 text-primary" />
                  </div>
                  <p className="font-medium text-foreground mb-2">Scan Your Food</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Take a photo to get instant nutritional information
                  </p>
                  <div className="flex gap-3">
                    <Button onClick={() => setShowCamera(true)}>
                      <Camera className="h-4 w-4 mr-2" />
                      Take Photo
                    </Button>
                    <Button variant="outline">
                      <Image className="h-4 w-4 mr-2" />
                      Gallery
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}

        {/* Analysis Result */}
        {result && !analyzing && (
          <Card className="border-primary/50 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-foreground">{result.name}</h3>
                  <p className="text-sm text-muted-foreground">{result.servingSize}</p>
                </div>
                <Button size="sm" className="bg-primary">
                  <Plus className="h-4 w-4 mr-1" />
                  Add to Log
                </Button>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2 bg-background rounded-lg">
                  <p className="text-lg font-bold text-primary">{result.calories}</p>
                  <p className="text-xs text-muted-foreground">Calories</p>
                </div>
                <div className="p-2 bg-background rounded-lg">
                  <p className="text-lg font-bold text-foreground">{result.protein}g</p>
                  <p className="text-xs text-muted-foreground">Protein</p>
                </div>
                <div className="p-2 bg-background rounded-lg">
                  <p className="text-lg font-bold text-foreground">{result.carbs}g</p>
                  <p className="text-xs text-muted-foreground">Carbs</p>
                </div>
                <div className="p-2 bg-background rounded-lg">
                  <p className="text-lg font-bold text-foreground">{result.fat}g</p>
                  <p className="text-xs text-muted-foreground">Fat</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Scans */}
        <div>
          <h3 className="font-semibold text-foreground mb-3">Recent Scans</h3>
          <div className="space-y-2">
            {recentScans.map((scan, index) => (
              <Card key={index} className="border-border/50">
                <CardContent className="p-3 flex justify-between items-center">
                  <span className="text-foreground">{scan.name}</span>
                  <span className="text-sm text-muted-foreground">{scan.calories} cal</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
