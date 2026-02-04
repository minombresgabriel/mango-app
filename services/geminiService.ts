
import { GoogleGenAI, Type } from "@google/genai";
import { ParsedTransaction, BudgetData, Insight, ComprehensiveInsight } from '../types';

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. Gemini features will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const parseTransaction = async (text: string, categories: string[]): Promise<ParsedTransaction> => {
  if (!categories || categories.length === 0) {
    throw new Error("No categories available for parsing.");
  }

  const schema = {
    type: Type.OBJECT,
    properties: {
      description: { type: Type.STRING, description: 'A short, clean summary of the expense.' },
      amount: { type: Type.NUMBER, description: 'The cost of the transaction as a positive number.' },
      category: { type: Type.STRING, description: `The most appropriate category. Must be one of: ${categories.join(', ')}` },
      date: { type: Type.STRING, description: 'The ISO 8601 date string of the transaction if a date or relative time like "yesterday" or "last Friday" is mentioned. Otherwise, null.' }
    },
    required: ['description', 'amount', 'category']
  };

  const prompt = `You are a personal finance assistant. Analyze the user's text and extract transaction details.
The current date is: ${new Date().toISOString()}
The user's text is: "${text}"
The available spending categories are: ${JSON.stringify(categories)}.

Instructions:
1. Match the transaction to the most appropriate category from the list.
2. If the user mentions a date (e.g., "Yesterday", "Oct 5", "last week"), calculate the specific date and return it as an ISO string.
3. If no date is mentioned, return null for the date field.
4. If the user mentions "today", use the current date provided.`;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: schema,
            temperature: 0,
        }
    });

    const jsonStr = response.text.trim();
    const parsedData = JSON.parse(jsonStr) as ParsedTransaction;
    
    if (!parsedData.description || typeof parsedData.amount !== 'number' || !parsedData.category) {
        throw new Error("Invalid JSON structure received from AI.");
    }
    
    const lowerCaseCategories = categories.map(c => c.toLowerCase());
    if(!lowerCaseCategories.includes(parsedData.category.toLowerCase())) {
        throw new Error(`AI suggested an invalid category: "${parsedData.category}". Please try rephrasing.`);
    }

    return parsedData;

  } catch (error) {
    console.error("Gemini API Error in parseTransaction:", error);
    throw new Error("Failed to parse transaction. The AI assistant might be unavailable or the input was unclear.");
  }
};

const getFinancialAdvice = async (dataForPrompt: object): Promise<Insight[]> => {
  
  const schema = {
    type: Type.OBJECT,
    properties: {
      insights: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, enum: ['warning', 'praise', 'info'] },
            message: { type: Type.STRING }
          },
          required: ['type', 'message']
        }
      }
    }
  };

  const prompt = `
    You are "Mango Coach", a friendly and encouraging AI financial assistant. Your goal is to provide a short list of actionable and positive insights based on the user's recent financial data.

    - Analyze the provided financial summary.
    - Generate 2-3 brief insights.
    - Classify each insight as 'praise' (for good habits), 'warning' (for potential issues), or 'info' (a neutral observation).
    - Do not use markdown in your messages.

    Here is the user's financial summary:
    ${JSON.stringify(dataForPrompt, null, 2)}
  `;

  try {
     const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: schema,
            temperature: 0.7,
        }
    });

    const jsonStr = response.text.trim();
    const parsedData = JSON.parse(jsonStr) as { insights: Insight[] };
    
    if (!parsedData.insights || !Array.isArray(parsedData.insights)) {
        throw new Error("Invalid JSON structure for insights received from AI.");
    }
    
    return parsedData.insights;
    
  } catch (error) {
     console.error("Gemini API Error in getFinancialAdvice:", error);
     throw new Error("Could not get financial advice at this time.");
  }
};

const getComprehensiveInsights = async (dataForPrompt: object): Promise<ComprehensiveInsight[]> => {
  const schema = {
    type: Type.OBJECT,
    properties: {
      insights: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            emoji: { type: Type.STRING, description: 'An emoji that represents the insight (e.g., 📈, 💰, 🍽️, 💡).' },
            title: { type: Type.STRING, description: 'A short, catchy title for the insight.' },
            message: { type: Type.STRING, description: 'The detailed insight message, limited to one or two sentences.' }
          },
          required: ['emoji', 'title', 'message']
        }
      }
    }
  };

  const prompt = `
    You are "Mango Insights", an expert financial analyst. Your tone is clear, encouraging, and sharp. Analyze the user's financial data for the last few months.
    
    Your task is to provide a list of 3-4 key insights. Do not use markdown.
    
    Here is the user's financial data:
    ${JSON.stringify(dataForPrompt, null, 2)}
  `;

  try {
     const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: schema,
            temperature: 0.8,
        }
    });

    const jsonStr = response.text.trim();
    const parsedData = JSON.parse(jsonStr) as { insights: ComprehensiveInsight[] };
    
    if (!parsedData.insights || !Array.isArray(parsedData.insights)) {
        throw new Error("Invalid JSON structure for insights received from AI.");
    }
    
    return parsedData.insights;
    
  } catch (error) {
     console.error("Gemini API Error in getComprehensiveInsights:", error);
     throw new Error("Could not get financial insights at this time.");
  }
};

// Add editImage function to allow editing images with Gemini
// Always use gemini-2.5-flash-image for general image editing tasks.
const editImage = async (base64Image: string, prompt: string, mimeType: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Iterate through candidates and parts to find the image part in the response.
    const candidates = response.candidates;
    if (candidates && candidates.length > 0 && candidates[0].content.parts) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          const returnedMimeType = part.inlineData.mimeType;
          return `data:${returnedMimeType};base64,${base64EncodeString}`;
        }
      }
    }
    throw new Error("The model did not return an edited image.");
  } catch (error) {
    console.error("Gemini API Error in editImage:", error);
    throw new Error("Failed to edit image. The AI assistant might be unavailable or the input was unclear.");
  }
};

export const geminiService = {
  parseTransaction,
  getFinancialAdvice,
  getComprehensiveInsights,
  editImage,
};
