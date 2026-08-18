// import { currentUser } from "@clerk/nextjs/server";
// import { db } from "./prisma";

// export const checkUser = async () => {
//   const user = await currentUser();

//   if (!user) {
//     return null;
//   }

//   try {
//     // Check if user already exists
//     const loggedInUser = await db.user.findUnique({
//       where: {
//         clerkUserId: user.id,
//       },
//     });

//     if (loggedInUser) {
//       return loggedInUser;
//     }

//     // Create new user
//     const name =
//       `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();

//     const newUser = await db.user.create({
//       data: {
//         clerkUserId: user.id,
//         name: name || null,
//         imageUrl: user.imageUrl,
//         email: user.emailAddresses[0].emailAddress,
//         skills: [],
//       },
//     });

//     return newUser;
//   } catch (error) {
//     console.error("Error checking user:", error);
//     return null;
//   }
// };

import { currentUser } from "@clerk/nextjs/server";
import { db } from "./prisma";

export const checkUser = async () => {
  const user = await currentUser();

  console.log("========== CHECK USER ==========");
  console.log("Clerk user ID:", user?.id);

  if (!user) {
    console.log("No Clerk user found");
    return null;
  }

  try {
    const email = user.emailAddresses?.[0]?.emailAddress;

    console.log("Email:", email);
    console.log("Name:", user.firstName, user.lastName);

    if (!email) {
      console.log("No email found");
      return null;
    }

    const name =
      `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();

    const existingUser = await db.user.findFirst({
      where: {
        OR: [{ clerkUserId: user.id }, { email }],
      },
    });

    console.log("Existing database user:", existingUser);

    if (existingUser) {
      const updatedUser = await db.user.update({
        where: {
          id: existingUser.id,
        },
        data: {
          clerkUserId: user.id,
          email,
          name: name || null,
          imageUrl: user.imageUrl,
        },
      });

      console.log("UPDATED USER:");
      console.log(updatedUser);

      return updatedUser;
    }

    const savedUser = await db.user.create({
      data: {
        clerkUserId: user.id,
        email,
        name: name || null,
        imageUrl: user.imageUrl,
        skills: [],
      },
    });

    console.log("SAVED USER:");
    console.log(savedUser);

    return savedUser;
  } catch (error) {
    console.error("DATABASE ERROR:");
    console.error(error);

    throw error;
  }
};