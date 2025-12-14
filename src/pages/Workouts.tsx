import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { PageLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Dumbbell, Timer, Flame, Play, RotateCcw, Loader2 } from "lucide-react";

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  rest: string;
  completed: boolean;
}

export default function Workouts() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [workoutType, setWorkoutType] = useState("strength");
  const [exercises, setExercises] = useState<Exercise[]>([
    { id: "1", name: "Push-ups", sets: 3, reps: "12-15", rest: "60s", completed: false },
    { id: "2", name: "Squats", sets: 4, reps: "10-12", rest: "90s", completed: false },
    { id: "3", name: "Plank", sets: 3, reps: "30s hold", rest: "45s", completed: false },
    { id: "4", name: "Lunges", sets: 3, reps: "10 each leg", rest: "60s", completed: false },
    { id: "5", name: "Dumbbell Rows", sets: 3, reps: "12", rest: "60s", completed: false },
  ]);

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

  const toggleExercise = (id: string) => {
    setExercises((prev) =>
      prev.map((ex) => (ex.id === id ? { ...ex, completed: !ex.completed } : ex))
    );
  };

  const completedCount = exercises.filter((e) => e.completed).length;
  const totalCalories = 320;
  const estimatedTime = 45;

  return (
    <PageLayout title="Workouts">
      <div className="space-y-4">
        {/* Workout Type Selector */}
        <Tabs value={workoutType} onValueChange={setWorkoutType} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="strength">Strength</TabsTrigger>
            <TabsTrigger value="cardio">Cardio</TabsTrigger>
            <TabsTrigger value="flexibility">Flexibility</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Today's Workout Summary */}
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-foreground">Today's Workout</h3>
                <p className="text-sm text-muted-foreground">Full Body Strength</p>
              </div>
              <Button className="bg-primary">
                <Play className="h-4 w-4 mr-2" />
                Start
              </Button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 bg-background rounded-lg">
                <div className="flex items-center justify-center gap-1">
                  <Timer className="h-4 w-4 text-muted-foreground" />
                  <span className="font-bold text-foreground">{estimatedTime}</span>
                </div>
                <p className="text-xs text-muted-foreground">mins</p>
              </div>
              <div className="p-2 bg-background rounded-lg">
                <div className="flex items-center justify-center gap-1">
                  <Flame className="h-4 w-4 text-accent" />
                  <span className="font-bold text-foreground">{totalCalories}</span>
                </div>
                <p className="text-xs text-muted-foreground">cal</p>
              </div>
              <div className="p-2 bg-background rounded-lg">
                <div className="flex items-center justify-center gap-1">
                  <Dumbbell className="h-4 w-4 text-primary" />
                  <span className="font-bold text-foreground">{exercises.length}</span>
                </div>
                <p className="text-xs text-muted-foreground">exercises</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium text-foreground">
              {completedCount}/{exercises.length} completed
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${(completedCount / exercises.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Exercise List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Exercises</h3>
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              <RotateCcw className="h-4 w-4 mr-1" />
              Reset
            </Button>
          </div>

          {exercises.map((exercise) => (
            <Card
              key={exercise.id}
              className={`border-border/50 transition-all ${
                exercise.completed ? "bg-primary/5 border-primary/30" : ""
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <Checkbox
                    checked={exercise.completed}
                    onCheckedChange={() => toggleExercise(exercise.id)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <p
                      className={`font-medium ${
                        exercise.completed
                          ? "text-muted-foreground line-through"
                          : "text-foreground"
                      }`}
                    >
                      {exercise.name}
                    </p>
                    <div className="flex gap-4 mt-1 text-sm text-muted-foreground">
                      <span>{exercise.sets} sets</span>
                      <span>{exercise.reps}</span>
                      <span>Rest: {exercise.rest}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Alternative Exercises */}
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Need Alternatives?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              Tap any exercise to see alternative movements based on your equipment and fitness
              level.
            </p>
            <Button variant="outline" size="sm" className="w-full">
              View Alternatives
            </Button>
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
}
