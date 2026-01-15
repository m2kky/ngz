import { ToolContext } from './tools';
import { SYSTEM_PROMPT } from './system-prompt';

export interface AgentResponse {
  message?: string;
  toolCall?: {
    name: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    args: any;
  };
}

// NOTE: In a production environment, this key should be in an environment variable (import.meta.env.VITE_GEMINI_API_KEY)
// and calls should ideally go through a backend proxy to hide the key.
const GEMINI_API_KEY = 'AIzaSyBSxknAg66Oy63YtqD9gh76insqne_GTao';
// Updated to use available model 'gemini-2.0-flash' as 1.5-flash was not found for this key.
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

export const processUserMessage = async (input: string, context: ToolContext): Promise<AgentResponse> => {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${SYSTEM_PROMPT}\n\nUser Input: ${input}` }]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 500,
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Gemini API Error:", response.status, errorData);

      if (response.status === 429) {
          return { message: "My brain is tired (Quota Exceeded). Please try again later or check your billing." };
      }
      if (response.status === 404) {
          return { message: "Model not found. Please check the API configuration." };
      }

      throw new Error(`Gemini API returned ${response.status}`);
    }

    const data = await response.json();
    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    // Attempt to parse tool call from JSON in the text
    // We look for a JSON block or just try parsing the whole string if it looks like JSON
    let toolCall = null;
    let message = textResponse;

    try {
      // Regex to find JSON object: starts with { and ends with }
      const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const potentialJson = JSON.parse(jsonMatch[0]);
        if (potentialJson.tool && potentialJson.args) {
          toolCall = {
            name: potentialJson.tool,
            args: potentialJson.args
          };
          // If the response was purely JSON, the message might be empty or contained in the JSON
          // If existing text outside JSON exists, keep it as message.
          message = textResponse.replace(jsonMatch[0], '').trim();
          if (!message && potentialJson.message) {
              message = potentialJson.message;
          }
        }
      }
    } catch (e) {
      console.warn("Failed to parse JSON from agent response", e);
    }

    // Fallback/Clean up
    if (!message && !toolCall) {
        message = "I processed your request but decided to do nothing. (Empty response)";
    }

    return {
      message: message || undefined,
      toolCall: toolCall || undefined
    };

  } catch (error) {
    console.error("Agent processing failed:", error);
    // Fallback to offline logic if API fails
    return fallbackLogic(input);
  }
};

// Original offline logic as fallback
const fallbackLogic = (input: string): AgentResponse => {
  const lowerInput = input.toLowerCase();

  if (lowerInput.includes('dashboard') || lowerInput.includes('home')) {
    return { message: "Heading to the dashboard (Offline Mode).", toolCall: { name: 'navigate', args: { path: '/' } } };
  }
  // ... (simplified fallback)
  return { message: "I am having trouble connecting to my brain (Gemini API). Please check your internet connection." };
};
