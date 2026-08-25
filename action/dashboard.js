"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "../lib/prisma";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { toPrismaIndustryInsightsData } from "../lib/industry-insights";

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

export const generateAIInsights = async (industry) => {
  const prompt = `
Analyze the current state of the ${industry} industry and provide insights in ONLY the following JSON format:

{
  "salaryRanges": [
    {
      "role": "string",
      "min": number,
      "max": number,
      "median": number,
      "location": "string"
    }
  ],
  "growthRate": number,
  "demandLevel": "High" | "Medium" | "Low",
  "topSkills": ["skill1", "skill2", "skill3", "skill4", "skill5"],
  "marketOutlook": "Positive" | "Neutral" | "Negative",
  "keyTrends": ["trend1", "trend2", "trend3", "trend4", "trend5"],
  "recommendedSkills": ["skill1", "skill2", "skill3", "skill4", "skill5"]
}

IMPORTANT:
- Return ONLY valid JSON.
- Do NOT use markdown.
- Do NOT use code blocks.
- Do NOT include explanations.
- Do NOT include additional text.

SALARY REQUIREMENTS:
- Include at least 5 common job roles.
- Provide realistic salary ranges.
- Include minimum, maximum, median and location.

GROWTH REQUIREMENTS:
- Growth rate must be a number representing a percentage.

DEMAND REQUIREMENTS:
- Demand level must be exactly one of:
  "High", "Medium", or "Low".

TOP SKILLS REQUIREMENTS:
- Include at least 5 technical skills.
- Skills must be short.
- Each skill should preferably contain 1-3 words.
- Use practical technical skills.
- Do NOT use soft skills.
- Do NOT use business concepts.
- Do NOT use long descriptive phrases.

Good examples:
- Python
- Java
- JavaScript
- SQL
- React
- Node.js
- Machine Learning
- Deep Learning
- Data Analysis
- Cloud Computing
- AWS
- Azure
- Docker
- Git
- Cybersecurity
- TensorFlow
- PyTorch

Bad examples:
- AI/ML Development & Application
- Ethical AI and Data Governance
- Cross-functional Collaboration
- Advanced Data Science
- Cybersecurity Fundamentals
- Cloud Computing Literacy

RECOMMENDED SKILLS REQUIREMENTS:
- Include at least 5 practical technical skills.
- Skills should be useful for a student or software professional.
- Keep each skill short.
- Prefer 1-3 words per skill.
- Avoid long descriptive phrases.
- Avoid soft skills.
- Avoid generic business skills.
- Make the recommendations relevant to the ${industry} industry.

KEY TRENDS REQUIREMENTS:
- Include at least 5 current industry trends.
- Each trend should be concise.
- Avoid very long sentences.
- Make the trends relevant to the ${industry} industry.

Return ONLY the JSON object.
`;

  try {
    const result = await model.generateContent(prompt);

    const response = result.response;
    const text = response.text();

    const cleanedText = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const insights = JSON.parse(cleanedText);

    return insights;
  } catch (error) {
    console.error("Error generating AI insights:", error);
    throw new Error("Failed to generate AI insights");
  }
};

export async function getIndustryInsights() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const user = await db.user.findUnique({
      where: {
        clerkUserId: userId,
      },
      include: {
        industryInsights: true,
      },
    });

    if (!user) {
      throw new Error("User not found");
    }

    if (!user.industry) {
      throw new Error("User industry not found");
    }

    if (!user.industryInsights) {
      const insights = await generateAIInsights(
        user.industry
      );

      const industryInsights =
        await db.industryInsights.create({
          data: {
            ...toPrismaIndustryInsightsData(
              user.industry,
              insights
            ),
            nextUpdated: new Date(
              Date.now() +
                7 * 24 * 60 * 60 * 1000
            ),
          },
        });

      return {
        ...industryInsights,
        marketOutlook:
          industryInsights.markOutlook,
      };
    }

    return {
      ...user.industryInsights,
      marketOutlook:
        user.industryInsights.markOutlook,
    };
  } catch (error) {
    console.error(
      "Error getting industry insights:",
      error
    );

    throw new Error(
      "Failed to get industry insights"
    );
  }
}