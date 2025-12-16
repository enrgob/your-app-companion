import { useState } from "react";
import { PageLayout } from "@/components/layout";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Dumbbell, Timer, Flame, Play, RotateCcw, Loader2, Check } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { generateWorkout, logWorkout, WorkoutPlan } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface ExerciseState {
  name: string;
  sets?: number;
  reps?: string;
  duration?: string;
  rest?: string;
  instructions: string;
  completed: boolean;
}

export default function Workouts() {
  const { t } = useLanguage();
  const [workoutType, setWorkoutType] = useState<"strength" | "cardio" | "flexibility" | "hiit" | "full-body">("strength");
  const [exercises, setExercises] = useState<ExerciseState[]>([]);
  const [workoutStarted, setWorkoutStarted] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch AI-generated workout
  const { data: workout, isLoading, error, refetch } = useQuery({
    queryKey: ["workout", workoutType],
    queryFn: () => generateWorkout(workoutType, 30),
    staleTime: 1000 * 60 * 30,
  });

  // Initialize exercises from workout data
  const initializeExercises = (workoutData: WorkoutPlan) => {
    const allExercises: ExerciseState[] = [
      ...workoutData.warmup.exercises.map(e => ({ ...e, completed: false })),
      ...workoutData.mainWorkout.exercises.map(e => ({ ...e, completed: false })),
      ...workoutData.cooldown.exercises.map(e => ({ ...e, completed: false })),
    ];
    setExercises(allExercises);
    setWorkoutStarted(true);
  };

  // Log workout mutation
  const logWorkoutMutation = useMutation({
    mutationFn: logWorkout,
    onSuccess: () => {
      toast({
        title: t("workoutLogged"),
        description: t("greatJobCompleting"),
      });
      setWorkoutStarted(false);
      setExercises([]);
      queryClient.invalidateQueries({ queryKey: ["workout-logs"] });
    },
    onError: (error) => {
      toast({
        title: t("failedToLogWorkout"),
        description: error instanceof Error ? error.message : t("tryAgain"),
        variant: "destructive",
      });
    },
  });

  // Regenerate mutation
  const regenerateMutation = useMutation({
    mutationFn: () => generateWorkout(workoutType, 30),
    onSuccess: (data) => {
      queryClient.setQueryData(["workout", workoutType], data);
      setWorkoutStarted(false);
      setExercises([]);
      toast({
        title: t("newWorkoutGenerated"),
        description: t("personalizedWorkoutReady"),
      });
    },
    onError: (error) => {
      toast({
        title: t("failedToGenerateWorkout"),
        description: error instanceof Error ? error.message : t("tryAgain"),
        variant: "destructive",
      });
    },
  });

  const toggleExercise = (index: number) => {
    setExercises((prev) =>
      prev.map((ex, i) => (i === index ? { ...ex, completed: !ex.completed } : ex))
    );
  };

  const handleCompleteWorkout = () => {
    if (!workout) return;
    
    const completedCount = exercises.filter(e => e.completed).length;
    
    logWorkoutMutation.mutate({
      workout_name: workout.workoutName,
      workout_type: workout.type,
      duration_minutes: workout.duration,
      calories_burned: workout.estimatedCalories,
      exercises_completed: completedCount,
    });
  };

  const completedCount = exercises.filter((e) => e.completed).length;
  const totalExercises = exercises.length || (workout ? 
    workout.warmup.exercises.length + 
    workout.mainWorkout.exercises.length + 
    workout.cooldown.exercises.length : 0);

  const handleWorkoutTypeChange = (type: string) => {
    setWorkoutType(type as typeof workoutType);
    setWorkoutStarted(false);
    setExercises([]);
  };

  return (
    <PageLayout title={t("workouts")}>
      <div className="space-y-4">
        {/* Workout Type Selector */}
        <Tabs value={workoutType} onValueChange={handleWorkoutTypeChange} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="strength">{t("strength")}</TabsTrigger>
            <TabsTrigger value="cardio">{t("cardio")}</TabsTrigger>
            <TabsTrigger value="flexibility">{t("flexibility")}</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Loading State */}
        {isLoading && (
          <Card className="border-border/50">
            <CardContent className="p-8 flex flex-col items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
              <p className="text-muted-foreground">{t("generatingWorkout")}</p>
            </CardContent>
          </Card>
        )}

        {/* Error State */}
        {error && (
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="p-4 text-center">
              <p className="text-destructive mb-2">{t("failedToGenerateWorkout")}</p>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                {t("tryAgain")}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Today's Workout Summary */}
        {workout && (
          <Card className="border-primary/50 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-foreground">{workout.workoutName}</h3>
                  <p className="text-sm text-muted-foreground capitalize">
                    {workout.difficulty} • {workout.type}
                  </p>
                </div>
                {!workoutStarted ? (
                  <Button className="bg-primary" onClick={() => initializeExercises(workout)}>
                    <Play className="h-4 w-4 mr-2" />
                    {t("startWorkoutBtn")}
                  </Button>
                ) : completedCount === totalExercises && totalExercises > 0 ? (
                  <Button 
                    className="bg-primary" 
                    onClick={handleCompleteWorkout}
                    disabled={logWorkoutMutation.isPending}
                  >
                    {logWorkoutMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        {t("complete")}
                      </>
                    )}
                  </Button>
                ) : null}
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 bg-background rounded-lg">
                  <div className="flex items-center justify-center gap-1">
                    <Timer className="h-4 w-4 text-muted-foreground" />
                    <span className="font-bold text-foreground">{workout.duration}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{t("mins")}</p>
                </div>
                <div className="p-2 bg-background rounded-lg">
                  <div className="flex items-center justify-center gap-1">
                    <Flame className="h-4 w-4 text-accent" />
                    <span className="font-bold text-foreground">{workout.estimatedCalories}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{t("cal")}</p>
                </div>
                <div className="p-2 bg-background rounded-lg">
                  <div className="flex items-center justify-center gap-1">
                    <Dumbbell className="h-4 w-4 text-primary" />
                    <span className="font-bold text-foreground">{totalExercises}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{t("exercises")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Progress Bar */}
        {workoutStarted && exercises.length > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t("progress")}</span>
              <span className="font-medium text-foreground">
                {completedCount}/{exercises.length} {t("completed")}
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${(completedCount / exercises.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Exercise List */}
        {workoutStarted && exercises.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground">{t("exercisesTitle")}</h3>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-muted-foreground"
                onClick={() => setExercises(prev => prev.map(e => ({ ...e, completed: false })))}
              >
                <RotateCcw className="h-4 w-4 mr-1" />
                {t("reset")}
              </Button>
            </div>

            {exercises.map((exercise, index) => (
              <Card
                key={index}
                className={`border-border/50 transition-all ${
                  exercise.completed ? "bg-primary/5 border-primary/30" : ""
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <Checkbox
                      checked={exercise.completed}
                      onCheckedChange={() => toggleExercise(index)}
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
                      <div className="flex gap-4 mt-1 text-sm text-muted-foreground flex-wrap">
                        {exercise.sets && <span>{exercise.sets} {t("sets")}</span>}
                        {exercise.reps && <span>{exercise.reps}</span>}
                        {exercise.duration && <span>{exercise.duration}</span>}
                        {exercise.rest && <span>{t("rest")}: {exercise.rest}</span>}
                      </div>
                      {!exercise.completed && (
                        <p className="text-xs text-muted-foreground mt-2">{exercise.instructions}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Preview exercises when not started */}
        {workout && !workoutStarted && (
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{t("workoutPreview")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground mb-1">{t("warmup")} ({workout.warmup.duration} {t("mins")})</p>
                <p className="text-sm text-foreground">
                  {workout.warmup.exercises.map(e => e.name).join(", ")}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  {t("mainWorkout")} {workout.mainWorkout.rounds && `(${workout.mainWorkout.rounds} ${t("rounds")})`}
                </p>
                <p className="text-sm text-foreground">
                  {workout.mainWorkout.exercises.map(e => e.name).join(", ")}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">{t("cooldown")} ({workout.cooldown.duration} {t("mins")})</p>
                <p className="text-sm text-foreground">
                  {workout.cooldown.exercises.map(e => e.name).join(", ")}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tips */}
        {workout?.tips && workout.tips.length > 0 && (
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {t("workoutTips")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                {workout.tips.map((tip, i) => (
                  <li key={i}>• {tip}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Regenerate Button */}
        {workout && (
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => regenerateMutation.mutate()}
            disabled={regenerateMutation.isPending}
          >
            {regenerateMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <RotateCcw className="h-4 w-4 mr-2" />
            )}
            {t("generateNewWorkout")}
          </Button>
        )}
      </div>
    </PageLayout>
  );
}
