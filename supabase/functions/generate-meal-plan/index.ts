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

    // Sanitize profile data - only allow expected fields with reasonable limits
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
    if (profile.dietPreferences && Array.isArray(profile.dietPreferences)) {
      sanitizedProfile.dietPreferences = profile.dietPreferences.slice(0, 20).filter(p => typeof p === 'string' && p.length < 100);
    }
    if (profile.budget && typeof profile.budget === 'number' && profile.budget > 0 && profile.budget < 1000000) {
      sanitizedProfile.budget = profile.budget;
    }
    if (profile.currency && typeof profile.currency === 'string' && profile.currency.length < 10) {
      sanitizedProfile.currency = profile.currency;
    }

    console.log('Generating meal plan request received');

    const weightGoal = sanitizedProfile.targetWeight && sanitizedProfile.currentWeight
      ? sanitizedProfile.targetWeight < sanitizedProfile.currentWeight ? 'weight loss' : 
        sanitizedProfile.targetWeight > sanitizedProfile.currentWeight ? 'muscle gain' : 'maintenance'
      : 'maintenance';

    const dietaryRestrictions = sanitizedProfile.dietPreferences?.join(', ') || 'none';
    const budgetInfo = sanitizedProfile.budget ? `Budget: ${sanitizedProfile.currency || '$'}${sanitizedProfile.budget}/month for food` : '';

    const systemPrompt = `You are a professional nutritionist AI creating personalized meal plans.

User Profile:
- Current weight: ${sanitizedProfile.currentWeight || 'unknown'} kg
- Target weight: ${sanitizedProfile.targetWeight || 'unknown'} kg
- Goal: ${weightGoal}
- Activity level: ${sanitizedProfile.activityLevel || 'moderate'}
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

    const sanitizedMealType = ['breakfast', 'lunch', 'dinner', 'snack', 'all'].includes(mealType || '') ? mealType : 'all';
    const userPrompt = sanitizedMealType === 'all' || !sanitizedMealType
      ? `Generate a complete daily meal plan for today.`
      : `Generate a ${sanitizedMealType} suggestion for today.`;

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
      return new Response(JSON.stringify({ error: 'Unable to generate meal plan. Please try again.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    console.log('AI meal plan response received successfully');

    // Parse the JSON from the response
    let mealPlan;
    try {
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, content];
      mealPlan = JSON.parse(jsonMatch[1].trim());
    } catch (parseError) {
      console.error('Failed to parse meal plan:', parseError);
      return new Response(JSON.stringify({ error: 'Unable to process meal plan. Please try again.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify(mealPlan), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in generate-meal-plan:', error);
    return new Response(JSON.stringify({ error: 'Unable to process request. Please try again.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
