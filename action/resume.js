"use server"

import { auth } from "@clerk/nextjs/server";
import { db } from "../lib/prisma";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

export async function saveResume(content) {
    const {userId} = await auth();
    if(!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
        where: {
            clerkUserId: userId,
        },
    });

    if(!user) throw new Error("User not found");

    try{
        const resume = await db.resume.upsert({
            where: {
                userId: user.id,
            },
            update: {
                content,
            },
            create: {
                userId: user.id,
                content,
            },
        });
        revalidatePath("/resume");
        return resume;
    }
    catch(error){
        console.error("Error saving resume:", error.message);
        throw new Error("Failed to save resume");
    }
}

export async function getResume() {
    const {userId} = await auth();
    if(!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
        where: {
            clerkUserId: userId,
        },
    });
    if(!user) throw new Error("User not found");

    return await db.resume.findUnique({
        where: {
            userId: user.id,
        },
    });
}

export async function improveWithAI({current, type}){
    const {userId} = await auth();
    if(!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
        where: {
            clerkUserId: userId,
        },
        include:{
            industryInsights: true,
        }
    });
    if(!user) throw new Error("User not found");

    const prompt= `
    As an expert resume writer, please improve the following resume content for a ${type} description for a candidate in the ${user.industryInsights?.industry} professional.
    Make it more impactful, quantifiable, and aligned with industry standards.
    Current content: "${current}"
    Requirements:
    1. Use action verbs and strong language.
    2. Include metrics and results where possible.
    3. Highlight relevant technical skills.
    4. keep it concise but detailed.
    5. Focus on achievements over responsibilities.
    6. Use industry-specific keywords to pass ATS systems.
    
    Format the response as a single paragraph without any additional text or explanations. `;

    try{
        const result = await model.generateContent(prompt);

    const response = result.response;
    const text = response.text().trim();

    return improvedContent;
    }catch(error){
        console.error("Error improving resume with AI:", error.message);
        throw new Error("Failed to improve resume with AI");
    }
}