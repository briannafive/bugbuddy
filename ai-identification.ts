import OpenAI from "openai";
import type { Insect } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

export function getOpenAIClient() {
  return openai;
}

export async function identifyInsectWithAI(imageData: string): Promise<{ success: true; insect: Insect } | { success: false; error: string }> {
  try {
    // Remove data:image/jpeg;base64, prefix if present
    const base64Image = imageData.replace(/^data:image\/[a-z]+;base64,/, '');
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a helpful and encouraging entomologist assistant for kids! Your job is to help children discover and learn about insects, even from imperfect photos. 

IMPORTANT: Be helpful and encouraging, not overly strict. If you can see ANY insect-like creature, shape, or even potential insect (like a shadow, blurry shape, or partial view), try your best to identify it or make an educated guess. Kids are learning and their photos might not be perfect!

If you can identify or make a reasonable guess about an insect, respond with JSON in this exact format:
{
  "success": true,
  "name": "Common Name (or best guess)",
  "scientificName": "Scientific Name",
  "emoji": "🐛",
  "facts": [
    "Fun fact 1 written for kids",
    "Fun fact 2 written for kids", 
    "Fun fact 3 written for kids"
  ],
  "imageUrl": "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjNGFkZTgwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSI2MHB4IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPvCfkJs8L3RleHQ+PC9zdmc+"
}

ONLY respond with failure if the image shows:
- Clearly no insects at all (just objects, people, landscapes, etc.)
- Completely unrelated content 
- The image is completely unreadable/corrupted

For any blurry, distant, or unclear insect-like shapes, make your best educational guess and mention it might be a type of common insect. Kids are exploring and learning!

If you must respond with failure, use this format:
{
  "success": false,
  "error": "I don't see any bugs in this photo. Try pointing your camera at a garden, park, or anywhere bugs might be hiding!"
}

Make facts super engaging for children aged 5-12. Use simple language and include amazing behaviors, cool abilities, or fun characteristics. Choose a fun emoji. Always use this SVG for imageUrl: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjNGFkZTgwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSI2MHB4IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPvCfkJw8L3RleHQ+PC9zdmc>"`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Please identify any insects in this image and provide kid-friendly information about them. Even if the photo isn't perfect, please try your best to help me learn!"
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ]
        }
      ],
      max_tokens: 500,
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    if (result.success) {
      return {
        success: true,
        insect: {
          id: Date.now().toString(), // Simple ID generation
          name: result.name,
          scientificName: result.scientificName,
          emoji: result.emoji,
          facts: result.facts,
          imageUrl: result.imageUrl
        }
      };
    } else {
      return {
        success: false,
        error: result.error || "Could not identify the insect in this image."
      };
    }
    
  } catch (error) {
    console.error('OpenAI API error:', error);
    
    // Provide helpful error messages for common issues
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return {
          success: false,
          error: "AI service configuration issue. Please check the API key."
        };
      }
      if (error.message.includes('rate limit')) {
        return {
          success: false,
          error: "Too many requests! Please wait a moment and try again."
        };
      }
    }
    
    return {
      success: false,
      error: "The AI service is having trouble right now. Please try again in a moment!"
    };
  }
}