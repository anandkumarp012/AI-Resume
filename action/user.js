"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "../lib/prisma";
import { generateAIInsights } from "./dashboard";
import { toPrismaIndustryInsightsData } from "../lib/industry-insights";

export async function updateUser(data) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("User not authenticated");
  }

  const user = await db.user.findUnique({
    where: {
      clerkUserId: userId,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  try {
    const result = await db.$transaction(
      async (tx) => {
        // Find existing industry insights
        let industryInsights =
          await tx.industryInsights.findUnique({
            where: {
              industry: data.industry,
            },
          });

        // Create industry insights if they don't exist
        if (!industryInsights) {
          const insights = await generateAIInsights(
            data.industry
          );

          industryInsights =
            await tx.industryInsights.create({
              data: {
                ...toPrismaIndustryInsightsData(
                  data.industry,
                  insights
                ),
                nextUpdated: new Date(
                  Date.now() +
                    7 * 24 * 60 * 60 * 1000
                ),
              },
            });
        }

        // Convert skills string into array
        const skillsArray = Array.isArray(data.skills)
          ? data.skills
          : data.skills
          ? data.skills
              .split(",")
              .map((skill) => skill.trim())
              .filter(Boolean)
          : [];

        // Update user
        const updatedUser = await tx.user.update({
          where: {
            id: user.id,
          },
          data: {
            industry: data.industry,
            experience: Number(data.experience),
            bio: data.bio,
            skills: skillsArray,
          },
        });

        return {
          updatedUser,
          industryInsights,
        };
      },
      {
        timeout: 10000,
      }
    );

    return {
      success: true,
      ...result,
    };
  } catch (error) {
    console.error("Error updating user:", error);

    throw new Error(
      "Failed to update profile: " + error.message
    );
  }
}

export async function getUserOnboardingStatus() {
  const { userId } = await auth();

  if (!userId) {
    return {
      isAuthenticated: false,
      isOnboarded: false,
      insights: null,
    };
  }

  try {
    // Get the logged-in user
    const user = await db.user.findUnique({
      where: {
        clerkUserId: userId,
      },
      select: {
        industry: true,
      },
    });

    if (!user) {
      return {
        isAuthenticated: true,
        isOnboarded: false,
        insights: null,
      };
    }

    // User has not completed onboarding
    if (!user.industry) {
      return {
        isAuthenticated: true,
        isOnboarded: false,
        insights: null,
      };
    }

    // Get industry insights
    const insights = await db.industryInsights.findUnique({
      where: {
        industry: user.industry,
      },
    });

    return {
      isAuthenticated: true,
      isOnboarded: true,
      insights,
    };
  } catch (error) {
    console.error(
      "Error checking onboarding status:",
      error
    );

    throw new Error(
      "Failed to check onboarding status"
    );
  }
}