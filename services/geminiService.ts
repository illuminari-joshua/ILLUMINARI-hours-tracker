
import { GoogleGenAI } from "@google/genai";
import { TimeEntry } from "../types";

export const generateWeeklyInsights = async (entries: TimeEntry[]): Promise<string> => {
  const API_KEY = process.env.API_KEY;

  if (!API_KEY) {
    return Promise.reject("API Key for Gemini is not configured.");
  }
  
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const model = "gemini-2.5-flash";

  const simplifiedEntries = entries.map(e => ({
      project: e.project.name,
      startTime: e.startTime,
      endTime: e.endTime,
      durationMinutes: e.endTime ? Math.round((new Date(e.endTime).getTime() - new Date(e.startTime).getTime()) / 60000) : 0,
  }));

  const prompt = `
    You are a productivity analyst reviewing a user's weekly time log.
    The data is provided as a JSON array of time entries.
    
    Please provide a concise analysis of the work week. Your analysis should include:
    1.  A brief, encouraging opening statement.
    2.  The total hours worked, calculated from the provided data.
    3.  A breakdown of time spent on different projects or tasks, highlighting the top 2-3 activities.
    4.  Identify the most productive day of the week based on total hours logged.
    5.  Offer one actionable suggestion for improving productivity or work-life balance for the upcoming week.
    
    Keep the tone positive and helpful. Format the output for easy readability. Do not output JSON, just plain text.
    
    Time Log Data:
    ${JSON.stringify(simplifiedEntries, null, 2)}
  `;

  try {
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating insights from Gemini:", error);
    throw new Error("Failed to communicate with the AI model.");
  }
};
