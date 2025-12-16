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
      console.error('LOVABLE_API_KEY is not configured');
      return new Response(JSON.stringify({ error: 'Service temporarily unavailable. Please try again later.' }), {
        status: 503,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validate profile input
    if (!profile || typeof profile !== 'object') {
      return new Response(JSON.stringify({ error: 'Invalid request.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Sanitize profile data
    const sanitizedProfile: UserProfile = {};
    if (profile.currentWeight && typeof profile.currentWeight === 'number' && profile.currentWeight > 0 && profile.currentWeight < 1000) {
      sanitizedProfile.currentWeight = profile.currentWeight;
    }
    if (profile.targetWeight && typeof profile.targetWeight === 'number' && profile.targetWeight > 0 && profile.targetWeight < 1000) {
      sanitizedProfile.targetWeight = profile.targetWeight;
    }
    if (profile.activityLevel && typeof profile.activityLevel === 'string' && profile.activityLevel.length < 50) {
      sanitizedProfile.activityLevel = profile.activityLevel;
    }
    if (profile.age && typeof profile.age === 'number' && profile.age > 0 && profile.age < 150) {
      sanitizedProfile.age = profile.age;
    }
    if (profile.gender && typeof profile.gender === 'string' && profile.gender.length < 30) {
      sanitizedProfile.gender = profile.gender;
    }

    // Sanitize other inputs
    const validWorkoutTypes = ['strength', 'cardio', 'flexibility', 'hiit', 'full-body'];
    const sanitizedWorkoutType = validWorkoutTypes.includes(workoutType || '') ? workoutType : 'full-body';
    const sanitizedDuration = typeof duration === 'number' && duration > 0 && duration <= 180 ? duration : 30;
    const sanitizedEquipment = Array.isArray(equipment) ? equipment.slice(0, 20).filter(e => typeof e === 'string' && e.length < 50) : [];

    console.log('Generating workout request received');

    const fitnessGoal = sanitizedProfile.targetWeight && sanitizedProfile.currentWeight
      ? sanitizedProfile.targetWeight < sanitizedProfile.currentWeight ? 'fat loss and toning' : 
        sanitizedProfile.targetWeight > sanitizedProfile.currentWeight ? 'muscle building' : 'maintaining fitness'
      : 'general fitness';

    const equipmentList = sanitizedEquipment.length ? sanitizedEquipment.join(', ') : 'no equipment (bodyweight only)';

    const systemPrompt = `You are a professional fitness trainer AI creating personalized workout plans.

User Profile:
- Age: ${sanitizedProfile.age || 'adult'}
- Gender: ${sanitizedProfile.gender || 'not specified'}
- Current weight: ${sanitizedProfile.currentWeight || 'unknown'} kg
- Target weight: ${sanitizedProfile.targetWeight || 'unknown'} kg
- Fitness goal: ${fitnessGoal}
- Activity level: ${sanitizedProfile.activityLevel || 'moderate'}
- Available equipment: ${equipmentList}
- Requested duration: ${sanitizedDuration} minutes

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

    const userPrompt = `Generate a ${sanitizedWorkoutType} workout for ${sanitizedDuration} minutes.`;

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
        return new Response(JSON.stringify({ error: 'Too many requests. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'Service temporarily unavailable. Please try again later.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ error: 'Unable to generate workout. Please try again.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    console.log('AI workout response received successfully');

    // Parse the JSON from the response
    let workout;
    try {
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, content];
      workout = JSON.parse(jsonMatch[1].trim());
    } catch (parseError) {
      console.error('Failed to parse workout:', parseError);
      return new Response(JSON.stringify({ error: 'Unable to process workout. Please try again.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify(workout), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in generate-workout:', error);
    return new Response(JSON.stringify({ error: 'Unable to process request. Please try again.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
