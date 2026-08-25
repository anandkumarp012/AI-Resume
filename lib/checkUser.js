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

  if (!user) {
    return null;
  }

  try {
    const email = user.emailAddresses?.[0]?.emailAddress;

    if (!email) {
      return null;
    }

    const name =
      `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();

    const [userByClerkId, userByEmail] = await Promise.all([
      db.user.findUnique({
        where: { clerkUserId: user.id },
      }),
      db.user.findUnique({
        where: { email },
      }),
    ]);

    if (userByClerkId && userByEmail && userByClerkId.id !== userByEmail.id) {
      console.warn(
        "checkUser: conflicting records found for clerkUserId and email",
        {
          clerkUserId: user.id,
          email,
          userByClerkId: userByClerkId.id,
          userByEmail: userByEmail.id,
        }
      );

      return db.user.update({
        where: { id: userByClerkId.id },
        data: {
          name: name || null,
          imageUrl: user.imageUrl,
        },
      });
    }

    const targetUser = userByClerkId || userByEmail;

    if (targetUser) {
      return db.user.update({
        where: { id: targetUser.id },
        data: {
          clerkUserId: user.id,
          email,
          name: name || null,
          imageUrl: user.imageUrl,
        },
      });
    }

    return db.user.create({
      data: {
        clerkUserId: user.id,
        email,
        name: name || null,
        imageUrl: user.imageUrl,
        skills: [],
      },
    });
  } catch (error) {
    console.error("checkUser database sync failed:", error);
    return null;
  }
};