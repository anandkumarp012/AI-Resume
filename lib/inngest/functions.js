import { GoogleGenerativeAI } from "@google/generative-ai";
import { inngest } from "./client";
import { db } from "../prisma";
import { toPrismaIndustryInsightsData } from "../industry-insights";

let model;

const getGeminiModel = () => {
  if (model) {
    return model;
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
  });

  return model;
};

export const generateAIInsightsFunction = inngest.createFunction(
  {
    id: "generate-industry-insights",
    name: "Generate Industry Insights",
    triggers: [{ cron: "0 0 * * 0" }],
  },
  async ({ step }) => {
    const industries = await step.run("get-industries", async () => {
      return db.industryInsights.findMany({
        select: {
          industry: true,
        },
      });
    });

    for (const { industry } of industries) {
      const prompt = `Analyze the current state of the ${industry} industry and provide insights in ONLY the following JSON format:
{
  "salaryRanges": [{ "role": "string", "min": number, "max": number, "median": number, "location": "string" }],
  "growthRate": number,
  "demandLevel": "High" | "Medium" | "Low",
  "topSkills": ["skill1", "skill2", "skill3", "skill4", "skill5"],
  "marketOutlook": "Positive" | "Neutral" | "Negative",
  "keyTrends": ["trend1", "trend2", "trend3", "trend4", "trend5"],
  "recommendedSkills": ["skill1", "skill2", "skill3", "skill4", "skill5"]
}
Return ONLY valid JSON.`;

      const responseText = await step.run(
        `generate-ai-insights-${industry}`,
        async () => {
          const aiModel = getGeminiModel();
          const result = await aiModel.generateContent(prompt);
          return result.response.text();
        }
      );

      const cleanedText = responseText
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      let insights;
      try {
        insights = JSON.parse(cleanedText);
      } catch {
        throw new Error(
          `Invalid JSON response generated for ${industry}`
        );
      }

      await step.run(`update-insights-${industry}`, async () => {
        return db.industryInsights.update({
          where: { industry },
          data: {
            ...toPrismaIndustryInsightsData(
              industry,
              insights
            ),
            lastUpdated: new Date(),
            nextUpdated: new Date(
              Date.now() + 7 * 24 * 60 * 60 * 1000
            ),
          },
        });
      });
    }

    return {
      success: true,
      message: "Industry insights generated successfully",
    };
  }
);
