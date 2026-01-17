
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, ReviewStatus } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeReview = async (reviewText?: string, base64Image?: string): Promise<AnalysisResult> => {
  const model = "gemini-3-pro-preview";
  
  const prompt = `Analyze the following review for authenticity. 
    Use principles of Lexicon-Enhanced LSTM (LE-LSTM) and sentiment analysis. 
    Look for:
    1. Sentiment-Word correlation (Inconsistencies).
    2. Over-lexicality or repetitive phrasing common in synthetic reviews.
    3. Extremity of sentiment (Bias).
    4. Structural discourse analysis.
    
    If an image is provided, extract the text from the screenshot first, then perform the analysis.
    
    ${reviewText ? `Review Text: "${reviewText}"` : "Please analyze the review text found in the attached image."}`;

  const contents: any = { parts: [{ text: prompt }] };
  
  if (base64Image) {
    contents.parts.push({
      inlineData: {
        mimeType: "image/png",
        data: base64Image.split(',')[1] || base64Image
      }
    });
  }

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          status: { type: Type.STRING, description: "GENUINE, SUSPICIOUS, or FAKE" },
          confidence: { type: Type.NUMBER, description: "Confidence score 0-1" },
          sentiment: { type: Type.STRING, description: "positive, negative, or neutral" },
          explanation: { type: Type.STRING },
          linguisticMarkers: { type: Type.ARRAY, items: { type: Type.STRING } },
          metrics: {
            type: Type.OBJECT,
            properties: {
              lexicalDiversity: { type: Type.NUMBER },
              emotionalIntensity: { type: Type.NUMBER },
              readabilityScore: { type: Type.NUMBER }
            }
          }
        },
        required: ["status", "confidence", "sentiment", "explanation", "linguisticMarkers", "metrics"]
      }
    }
  });

  try {
    const data = JSON.parse(response.text || '{}');
    return {
      ...data,
      status: data.status as ReviewStatus
    };
  } catch (e) {
    throw new Error("Failed to parse analysis results");
  }
};

export const summarizeReviews = async (reviews: string[]): Promise<string> => {
  if (reviews.length === 0) return "";
  
  const prompt = `Provide a concise 2-3 sentence summary of the following customer reviews. 
  Highlight common themes, key positive aspects, and main negative feedback. 
  
  Reviews:
  ${reviews.map((r, i) => `${i+1}. ${r}`).join('\n')}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });

  return response.text || "Summary unavailable.";
};
