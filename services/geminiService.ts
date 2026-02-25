
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface ExtractedData {
  value?: number;
  period?: string;
  confidence: number;
}

/**
 * Analyzes a document (image or PDF) using Gemini to extract sustainability metrics.
 * @param base64Data The raw base64 string (without the data:mimeType;base64 prefix)
 * @param mimeType The IANA standard MIME type of the file
 * @param category The data category being reported
 */
export const analyzeDocument = async (base64Data: string, mimeType: string, category: string): Promise<ExtractedData> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType, // Dynamically use the correct MIME type
              data: base64Data,
            },
          },
          {
            text: `Act as an expert ESG auditor. Extract the main numeric consumption value (e.g., kWh for electricity, litres for fuel, kg for waste) and the billing/reporting period from this document. 
            Reporting Category: ${category}.
            Provide the result strictly as a JSON object.`
          }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            value: { type: Type.NUMBER, description: 'The numeric quantity/consumption found' },
            period: { type: Type.STRING, description: 'The billing period or date range found' },
            confidence: { type: Type.NUMBER, description: 'Confidence score from 0.0 to 1.0' }
          },
          required: ['value', 'confidence']
        }
      }
    });

    // The GenerateContentResponse object features a .text property (not a method).
    const jsonStr = response.text;
    if (!jsonStr) {
      throw new Error("Empty response from Gemini");
    }
    
    return JSON.parse(jsonStr.trim()) as ExtractedData;
  } catch (error: any) {
    console.error('Gemini Analysis Failed:', error);
    // Return low confidence to allow user to proceed with manual entry
    return { confidence: 0 };
  }
};
