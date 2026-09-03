// "use server";
// import { auth } from "@clerk/nextjs/server";
// import { db } from "../lib/prisma";
// import { GoogleGenerativeAI } from "@google/generative-ai";

// const genAI = new GoogleGenerativeAI(
//   process.env.GEMINI_API_KEY
// );

// const model = genAI.getGenerativeModel({
//   model: "gemini-2.5-flash",
// });

// export async function generateQuiz(){
//     const { userId } = await auth();
    
//       if (!userId) {
//         throw new Error("User not authenticated");
//       }
    
//       const user = await db.user.findUnique({
//         where: {
//           clerkUserId: userId,
//         },
//       });
    
//       if (!user) {
//         throw new Error("User not found");
//       }

//       const prompt = 
//       `Generate 10 technical interview question for a $(user.industry)professional${ user.skills?.length ? `with expertise in $(user.skills.join(", ")}` : ""
//     }.

//     Each question should have 4 multiple options.Each
    
//     Return the response in this JSON format only, no additional text:{
//         "questions": [
//             {
//             "question": "string",
//             "options": ["string", "String", "string"],
//             "correctAnswer": "string",
//             "explanation": "string"
//             }
//         ]
//     }`;
//     try{
//     const result = await model.generateContent(prompt);

//     const response = result.response;
//     const text = response.text();

//     const cleanedText = text
//       .replace(/```json/g, "")
//       .replace(/```/g, "")
//       .trim();

//     const quiz = JSON.parse(cleanedText);

//     return quiz.questions;
//     } catch (error) {
//         console.error("Error generating AI quiz:", error);
//         throw new Error("Failed to generate AI quiz");
//     }
// }

// export async function saveQuizResult(questions, answers, score){
//     const { userId } = await auth();
    
//       if (!userId) {
//         throw new Error("User not authenticated");
//       }
    
//       const user = await db.user.findUnique({
//         where: {
//           clerkUserId: userId,
//         },
//       });
    
//       if (!user) throw new Error("User not found");
      

//       const questionResults = questions.map((question, index) => ({
//     question: question.question,
//     answer: question.correctAnswer,
//     userAnswer: answers[index],
//     isCorrect: question.correctAnswer === answers[index],
//     explanation: question.explanation,
// }));


//     const wrongAnswers = questionResults.filter((q) => !q.isCorrect);

//     let improvementTip = null;

//     if (wrongAnswers.length > 0) {
//         const wrongQuestionsText = wrongAnswers.map(
//             (q)=>
//                 `Question: "${q.question}"\nCorrect Answer: "${q.answer}"\nUser Answer: "${q.userAnswer}"`
//         )
//         .join("\n\n");

//         const imporvementPrompt =
//         `The user got the following ${user.industry} technical interview questions wrong: 
//         ${wrongQuestionsText}
        
//         Based on these mistakes, provide a concise, specific improvement tip.
//         Focus on the knowledge gaps revealed by these wrong answers.
//         keep the response under 45 sentences and make it encouraging.
//         Don't explicity mention the mistakes, instead focus on what to learn/practice.`;

//         try{
//             const result = await model.generateContent(imporvementPrompt);

//     const response = result.response;
//     improvementTip = response.text().trim();

//         }catch (error) {
//             console.error("Error generating improvement tip:", error);
//             throw new Error("Failed to generate improvement tip");
//         }
//     }

//     try{
//         const assessment = await db.assessment.create({
//             data: {
//                 userId: user.id,
//                 quizScore: score,
//                 questions: questions,
//                 category: "Technical",
//                 improvementTip,
//             },
//         });
//         return assessment;
//     }
//     catch (error) {
//         console.error("Error saving assessment:", error);
//         throw new Error("Failed to save assessment");
//     }
// }

"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "../lib/prisma";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});


// ======================================================
// GENERATE QUIZ
// ======================================================

export async function generateQuiz() {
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

  const prompt = `
Generate 10 technical interview questions for a ${user.industry} professional
${
  user.skills?.length
    ? `with expertise in ${user.skills.join(", ")}`
    : ""
}.

Each question should have exactly 4 multiple-choice options.

Each question must have:
- question
- options
- correctAnswer
- explanation

Return the response in this JSON format only, with no additional text:

{
  "questions": [
    {
      "question": "string",
      "options": [
        "string",
        "string",
        "string",
        "string"
      ],
      "correctAnswer": "string",
      "explanation": "string"
    }
  ]
}
`;

  try {
    const result = await model.generateContent(prompt);

    const response = result.response;
    const text = response.text();

    const cleanedText = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const quiz = JSON.parse(cleanedText);

    console.log("Generated Quiz:", quiz);

    // IMPORTANT:
    // Return only the questions array
    return quiz.questions;

  } catch (error) {
    console.error(
      "Error generating AI quiz:",
      error
    );

    throw new Error(
      "Failed to generate AI quiz"
    );
  }
}


// ======================================================
// SAVE QUIZ RESULT
// ======================================================

export async function saveQuizResult(
  questions,
  answers,
  score
) {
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


    // ------------------------------------------
    // Create question results
    // ------------------------------------------

    const questionResults = questions.map(
      (question, index) => ({
        question: question.question,

        answer: question.correctAnswer,

        userAnswer: answers[index],

        isCorrect:
          question.correctAnswer === answers[index],

        explanation: question.explanation,
      })
    );


    // ------------------------------------------
    // Find wrong answers
    // ------------------------------------------

    const wrongAnswers =
      questionResults.filter(
        (question) => !question.isCorrect
      );


    let improvementTip = null;


    // ------------------------------------------
    // Generate improvement tip
    // ------------------------------------------

    if (wrongAnswers.length > 0) {

      const wrongQuestionsText =
        wrongAnswers
          .map(
            (question) =>
              `Question: "${question.question}"
  Correct Answer: "${question.answer}"
  User Answer: "${question.userAnswer}"`
          )
          .join("\n\n");


      const improvementPrompt = `
  The user got the following ${user.industry}
  technical interview questions wrong:

  ${wrongQuestionsText}

  Based on these answers, provide a concise and
  specific improvement tip.

  Focus on the knowledge gaps revealed by these
  answers.

  Do not explicitly mention the mistakes.
  Instead, focus on what the user should
  learn and practice.

  Keep the response under 45 sentences and
  make it encouraging.
  `;


      try {

        const result =
          await model.generateContent(
            improvementPrompt
          );

        const response =
          result.response;

        improvementTip =
          response.text().trim();

      } catch (error) {

        console.error(
          "Error generating improvement tip:",
          error
        );

        throw new Error(
          "Failed to generate improvement tip"
        );
      }
    }


    // ------------------------------------------
    // Save assessment
    // ------------------------------------------

    try {

      const assessment =
        await db.assessment.create({
          data: {
            userId: user.id,

            quizScore: score,

            questions: questionResults,

            category: "Technical",

            improvementTip,
          },
        });

      return assessment;

    } catch (error) {
    console.error("Error saving assessment:", error);

    throw new Error(
      error?.message || "Failed to save assessment"
    );
  }
}

export async function getAssessments(){
  const { userId } = await auth();

    if (!userId) {
      throw new Error("User not authenticated");
    }

    const user = await db.user.findUnique({
      where: {
        clerkUserId: userId,
      },
    });

    try {
      const assessments = await db.assessment.findMany({
        where: {
          userId: user.id,
        },
        orderBy: {
          createdAt: "asc",
        },
      });
      return assessments;
    } catch (error) {
      console.error("Error fetching assessments:", error);
      throw new Error("Failed to fetch assessments");
    }
}