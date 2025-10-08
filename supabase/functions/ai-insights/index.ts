import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { client, type } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    let systemPrompt = '';
    let userPrompt = '';

    switch (type) {
      case 'lead-score':
        systemPrompt = 'You are a sales AI assistant. Analyze the client data and provide a lead score (0-100) with specific factors that influenced the score.';
        userPrompt = `Analyze this client and provide a lead score:\n\nClient: ${client.name}\nStatus: ${client.status}\nPriority: ${client.priority}\nSource: ${client.source}\nLast Contact: ${client.lastContactedDate || 'Never'}\nEmail: ${client.email ? 'Yes' : 'No'}\nNotes Count: ${client.notes?.length || 0}\n\nProvide a JSON response with: score (number), factors (array of strings explaining why)`;
        break;

      case 'suggestions':
        systemPrompt = 'You are a sales AI assistant. Generate 3-5 actionable follow-up suggestions for the client. Each suggestion should have title, description, action, and priority (high/medium/low).';
        userPrompt = `Generate follow-up suggestions for this client:\n\nClient: ${client.name}\nStatus: ${client.status}\nPriority: ${client.priority}\nLast Contact: ${client.lastContactedDate || 'Never'}\nNext Follow-up: ${client.nextFollowUp || 'Not set'}\nRecent Notes: ${client.notes?.slice(-2).map((n: any) => n.note).join(', ') || 'None'}\n\nProvide a JSON array of suggestions.`;
        break;

      case 'email-template':
        const { purpose } = await req.json();
        systemPrompt = 'You are a sales AI assistant. Generate a professional email template for client communication.';
        userPrompt = `Generate an email template for ${purpose} communication with this client:\n\nClient: ${client.name}\nBusiness: ${client.businessName || 'N/A'}\nStatus: ${client.status}\n\nProvide a JSON response with: subject, body, tone`;
        break;

      case 'next-action':
        systemPrompt = 'You are a sales AI assistant. Suggest the best next action (call, email, meeting, follow_up, or note).';
        userPrompt = `What should be the next best action for this client?\n\nClient: ${client.name}\nStatus: ${client.status}\nPriority: ${client.priority}\nLast Contact: ${client.lastContactedDate || 'Never'}\nRecent Activity: ${client.notes?.slice(-1)[0]?.type || 'None'}\n\nRespond with just the action type: call, email, meeting, follow_up, or note`;
        break;

      default:
        throw new Error('Invalid type specified');
    }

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
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'AI credits exhausted. Please add credits to your workspace.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      throw new Error('AI gateway error');
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    // Try to parse JSON response
    let result;
    try {
      result = JSON.parse(aiResponse);
    } catch {
      result = { response: aiResponse };
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in ai-insights function:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
