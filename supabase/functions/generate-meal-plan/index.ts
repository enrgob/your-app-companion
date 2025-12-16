import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UserProfile {
  currentWeight?: number;
  targetWeight?: number;
  activityLevel?: string;
  dietPreferences?: string[];
  budget?: number;
  currency?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { profile, mealType, date } = await req.json() as { 
      profile: UserProfile; 
      mealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'all';
      date?: string;
    };
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    console.log('Generating meal plan for profile:', profile);

    const weightGoal = profile.targetWeight && profile.currentWeight
      ? profile.targetWeight < profile.currentWeight ? 'weight loss' : 
        profile.targetWeight > profile.currentWeight ? 'muscle gain' : 'maintenance'
      : 'maintenance';

    const dietaryRestrictions = profile.dietPreferences?.join(', ') || 'none';
    const budgetInfo = profile.budget ? `Budget: ${profile.currency || '$'}${profile.budget}/month for food` : '';

    const systemPrompt = `You are a professional nutritionist AI creating personalized meal plans.

User Profile:
- Current weight: ${profile.currentWeight || 'unknown'} kg
- Target weight: ${profile.targetWeight || 'unknown'} kg
- Goal: ${weightGoal}
- Activity level: ${profile.activityLevel || 'moderate'}
- Dietary preferences/restrictions: ${dietaryRestrictions}
${budgetInfo}

Generate practical, delicious meals that align with the user's goals and preferences.

Always respond with a JSON object in this exact format:
{
  "meals": {
    "breakfast": {
      "name": "Meal name",
      "description": "Brief appetizing description",
      "calories": number,
      "protein": number,
      "carbs": number,
      "fat": number,
      "prepTime": "X mins",
      "ingredients": ["ingredient1", "ingredient2"],
      "instructions": ["step1", "step2"]
    },
    "lunch": { same format },
    "dinner": { same format },
    "snacks": [{ same format but can have multiple items }]
  },
  "dailyTotals": {
    "calories": number,
    "protein": number,
    "carbs": number,
    "fat": number
  },
  "tips": ["tip1", "tip2"]
}`;

    const userPrompt = mealType === 'all' || !mealType
      ? `Generate a complete daily meal plan for ${date || 'today'}.`
      : `Generate a ${mealType} suggestion for ${date || 'today'}.`;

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
    
    console.log('AI meal plan response received');

    // Parse the JSON from the response
    let mealPlan;
    try {
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, content];
      mealPlan = JSON.parse(jsonMatch[1].trim());
    } catch (parseError) {
      console.error('Failed to parse meal plan:', parseError);
      throw new Error('Failed to parse meal plan from AI response');
    }

    return new Response(JSON.stringify(mealPlan), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in generate-meal-plan:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
