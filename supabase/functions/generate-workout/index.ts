import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UserProfile {
  currentWeight?: number;
  targetWeight?: number;
  activityLevel?: string;
  age?: number;
  gender?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { profile, workoutType, duration, equipment } = await req.json() as {
      profile: UserProfile;
      workoutType?: 'strength' | 'cardio' | 'flexibility' | 'hiit' | 'full-body';
      duration?: number; // minutes
      equipment?: string[];
    };
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    console.log('Generating workout for profile:', profile, 'type:', workoutType);

    const fitnessGoal = profile.targetWeight && profile.currentWeight
      ? profile.targetWeight < profile.currentWeight ? 'fat loss and toning' : 
        profile.targetWeight > profile.currentWeight ? 'muscle building' : 'maintaining fitness'
      : 'general fitness';

    const equipmentList = equipment?.length ? equipment.join(', ') : 'no equipment (bodyweight only)';

    const systemPrompt = `You are a professional fitness trainer AI creating personalized workout plans.

User Profile:
- Age: ${profile.age || 'adult'}
- Gender: ${profile.gender || 'not specified'}
- Current weight: ${profile.currentWeight || 'unknown'} kg
- Target weight: ${profile.targetWeight || 'unknown'} kg
- Fitness goal: ${fitnessGoal}
- Activity level: ${profile.activityLevel || 'moderate'}
- Available equipment: ${equipmentList}
- Requested duration: ${duration || 30} minutes

Create safe, effective workouts appropriate for the user's fitness level.

Always respond with a JSON object in this exact format:
{
  "workoutName": "Workout title",
  "type": "strength/cardio/flexibility/hiit",
  "duration": number (minutes),
  "difficulty": "beginner/intermediate/advanced",
  "estimatedCalories": number,
  "warmup": {
    "duration": number,
    "exercises": [
      {
        "name": "Exercise name",
        "duration": "X seconds/mins",
        "instructions": "How to perform"
      }
    ]
  },
  "mainWorkout": {
    "rounds": number or null,
    "exercises": [
      {
        "name": "Exercise name",
        "sets": number,
        "reps": "X reps" or "X seconds",
        "rest": "X seconds",
        "instructions": "Detailed form instructions",
        "muscleGroups": ["muscle1", "muscle2"],
        "alternatives": ["easier alternative", "harder alternative"]
      }
    ]
  },
  "cooldown": {
    "duration": number,
    "exercises": [
      {
        "name": "Stretch name",
        "duration": "X seconds",
        "instructions": "How to perform"
      }
    ]
  },
  "tips": ["safety tip 1", "performance tip 2"]
}`;

    const userPrompt = `Generate a ${workoutType || 'full-body'} workout for ${duration || 30} minutes.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'AI credits exhausted. Please add credits to continue.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    console.log('AI workout response received');

    // Parse the JSON from the response
    let workout;
    try {
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, content];
      workout = JSON.parse(jsonMatch[1].trim());
    } catch (parseError) {
      console.error('Failed to parse workout:', parseError);
      throw new Error('Failed to parse workout from AI response');
    }

    return new Response(JSON.stringify(workout), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in generate-workout:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
