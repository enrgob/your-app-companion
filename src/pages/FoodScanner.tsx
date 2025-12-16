import { useState, useRef } from "react";
import { PageLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { CameraViewfinder } from "@/components/ui/camera-viewfinder";
import { Camera, Image, Search, Plus, Loader2, Check, AlertCircle } from "lucide-react";
import { analyzeFood, logMeal, FoodAnalysisResult, getMealLogs } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function FoodScanner() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showCamera, setShowCamera] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<FoodAnalysisResult | null>(null);
  const [mealType, setMealType] = useState<"breakfast" | "lunch" | "dinner" | "snack">("lunch");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch recent meal logs
  const { data: recentMeals } = useQuery({
    queryKey: ["recent-meals"],
    queryFn: () => getMealLogs(),
  });

  // Log meal mutation
  const logMealMutation = useMutation({
    mutationFn: logMeal,
    onSuccess: () => {
      toast({
        title: "Food logged!",
        description: `${result?.name} has been added to your meal log.`,
      });
      setResult(null);
      queryClient.invalidateQueries({ queryKey: ["recent-meals"] });
    },
    onError: (error) => {
      toast({
        title: "Error logging food",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = async (foodName?: string, imageBase64?: string) => {
    setAnalyzing(true);
    setResult(null);
    
    try {
      const data = await analyzeFood(foodName, imageBase64);
      setResult(data);
    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        title: "Analysis failed",
        description: error instanceof Error ? error.message : "Could not analyze food",
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCapture = async () => {
    setShowCamera(false);
    // For demo, we'll simulate image capture
    // In production, you'd capture from the video stream
    toast({
      title: "Camera capture",
      description: "Please use the Gallery option to upload an image for now.",
    });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Convert file to base64
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      await handleAnalyze(undefined, base64);
    };
    reader.readAsDataURL(file);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    await handleAnalyze(searchQuery.trim());
  };

  const handleAddToLog = () => {
    if (!result) return;
    
    logMealMutation.mutate({
      food_name: result.name,
      calories: result.calories,
      protein_g: result.protein,
      carbs_g: result.carbs,
      fat_g: result.fat,
      serving_size: result.servingSize,
      meal_type: mealType,
    });
  };

  const recentScans = recentMeals?.slice(0, 5) || [];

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
            disabled={analyzing}
          />
        </form>

        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          className="hidden"
          onChange={handleFileSelect}
        />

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
                  <p className="text-muted-foreground">Analyzing food with AI...</p>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Camera className="h-8 w-8 text-primary" />
                  </div>
                  <p className="font-medium text-foreground mb-2">Scan Your Food</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Take a photo or search to get instant AI-powered nutritional information
                  </p>
                  <div className="flex gap-3">
                    <Button onClick={() => setShowCamera(true)}>
                      <Camera className="h-4 w-4 mr-2" />
                      Take Photo
                    </Button>
                    <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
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
                  {result.healthScore && (
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-xs text-muted-foreground">Health Score:</span>
                      <span className={`text-xs font-medium ${result.healthScore >= 7 ? 'text-primary' : result.healthScore >= 4 ? 'text-accent' : 'text-destructive'}`}>
                        {result.healthScore}/10
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Select value={mealType} onValueChange={(v) => setMealType(v as typeof mealType)}>
                    <SelectTrigger className="w-[110px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="breakfast">Breakfast</SelectItem>
                      <SelectItem value="lunch">Lunch</SelectItem>
                      <SelectItem value="dinner">Dinner</SelectItem>
                      <SelectItem value="snack">Snack</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button 
                    size="sm" 
                    className="bg-primary"
                    onClick={handleAddToLog}
                    disabled={logMealMutation.isPending}
                  >
                    {logMealMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-1" />
                        Log
                      </>
                    )}
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center mb-4">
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
              
              {/* Benefits & Warnings */}
              {(result.benefits?.length || result.warnings?.length) && (
                <div className="space-y-2 text-sm">
                  {result.benefits?.map((benefit, i) => (
                    <div key={i} className="flex items-start gap-2 text-primary">
                      <Check className="h-4 w-4 mt-0.5 shrink-0" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                  {result.warnings?.map((warning, i) => (
                    <div key={i} className="flex items-start gap-2 text-accent">
                      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                      <span>{warning}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Recent Scans */}
        <div>
          <h3 className="font-semibold text-foreground mb-3">Recent Logs</h3>
          <div className="space-y-2">
            {recentScans.length > 0 ? (
              recentScans.map((meal) => (
                <Card key={meal.id} className="border-border/50">
                  <CardContent className="p-3 flex justify-between items-center">
                    <div>
                      <span className="text-foreground">{meal.food_name}</span>
                      <span className="text-xs text-muted-foreground ml-2">{meal.meal_type}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{meal.calories} cal</span>
                  </CardContent>
                </Card>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No recent food logs. Start scanning!
              </p>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
