"use client"

import useFetch from "@/hooks/use-fetch";
import { useState } from "react";
import { generateQuiz } from "@/action/interview";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarLoader } from "react-spinners";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { saveQuizResult } from "@/action/interview";
import QuizResult from "./quiz-result";


const Quiz = () => {
    const [currentQuestion, setCurrentQuestion] = useState(0);
const [answers, setAnswers] = useState([]);
const [showExplanation, setShowExplanation] = useState(false);
const [resultData, setResultData] = useState(null);

    const {
        loading: generatingQuiz,
        fn: generateQuizFn,
        data: quizData,
    } = useFetch(generateQuiz);

    const {
        loading: savingResult,
        fn: saveQuizResultFn,
        data: savedResult,
    } = useFetch(saveQuizResult);
    
    console.log("Quiz Data:", quizData);
    console.log("Results Data:", resultData);
    console.log("Is Array:", Array.isArray(quizData));
    console.log("Current Question:", currentQuestion);

//     useEffect(() => { 
//     if (quizData && Array.isArray(quizData)) {    
//         setAnswers(new Array(quizData.length).fill(null));
//         setCurrentQuestion(0);
//         setShowExplanation(false); 
//     } 
// }, [quizData]);


    const handleAnswer = (answer) => {
        const newAnswers = [...answers];
        newAnswers[currentQuestion] = answer;
        setAnswers(newAnswers);
    };

    const handleNextQuestion = () => {
        if(currentQuestion < quizData.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
            setShowExplanation(false);
        } else {
            // Handle quiz completion logic here
            finishQuiz();
        }
    };
    
    const calculateScore = () => {
        let score = 0;
        quizData.forEach((question, index) => {
            if (answers[index] === question.correctAnswer) {
                score++;
            }
        });
        return (score/quizData.length)*100;
    }


    const finishQuiz = async () => {
    const score = calculateScore();

    try {
        const result = await saveQuizResultFn(
            quizData,
            answers,
            score
        );

        setResultData(result);

        toast.success(
            "Quiz results saved successfully!"
        );
    } catch (error) {
        toast.error(
            error.message ||
            "Failed to save quiz results"
        );
    }
};

    const startQuiz = async () => {
    setCurrentQuestion(0);
    setShowExplanation(false);
    setResultData(null);
    setAnswers([]);

    await generateQuizFn();
};

const startNewQuiz = async () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setShowExplanation(false);
    setResultData(null);

    try {
        const quiz = await generateQuizFn();

        if (quiz && Array.isArray(quiz)) {
            setAnswers(
                new Array(quiz.length).fill(null)
            );
        }
    } catch (error) {
        console.error("Quiz generation failed:", error);
    }
};

    if(generatingQuiz) {
        return <BarLoader color="gray" className="mx-auto mt-10"/>
    }

    if(resultData){
        return (
            <div className="mx-2">
                <QuizResult result={resultData} onStartNew={startNewQuiz} />
            </div>
        )
    }

    if(!quizData) {
        return(
            <Card className="container mx-auto space-y-4 py-6">
                <CardHeader>
                    <CardTitle>Ready to test your knowledge?</CardTitle>
                    <CardDescription>Card Description</CardDescription>
                </CardHeader>

                <CardContent>
                    <p className="text-muted-foreground">
                        This quiz contains 10 questions specific to your industry skills.
                        Take your time and choose the best answer for each question.
                    </p>
                </CardContent>

                <CardFooter>
                    <Button className="w-full" onClick={startQuiz} disabled={generatingQuiz}> Start Quiz
                    </Button>
                </CardFooter>
            </Card>
        )
    }

    const question = quizData?.[currentQuestion];

    if (!question) {
    return (
        <Card className="container mx-auto py-6">
            <CardContent>
                <p className="text-center text-muted-foreground">
                    Question data is not available.
                </p>
            </CardContent>
        </Card>
    );
}

    return (
        <Card className="container mx-auto space-y-4 py-6">
            <CardHeader>
                <CardTitle>{currentQuestion+1} of {quizData.length}</CardTitle>
                <CardDescription>Card Description</CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                    {question.question}
                </p>
                <RadioGroup className="space-y-2" onValueChange={handleAnswer} value={answers[currentQuestion]}>
                    {question?.options?.map((option, index) => {
                        return (
                            <div className="flex items-center space-x-2" key={index}>
                            <RadioGroupItem value={option} id={`option-${index}`} />
                                <Label htmlFor={`option-${index}`}>{option}</Label>
                            </div>
                        );
                    })}

                    {/* <Label htmlFor="option-two">Option Two</Label> */}
                    </RadioGroup>

                    {showExplanation && (
                        <div className="mt-4 p-4 bg-muted rounded-lg">
                            <p className="font-medium">Explanation: </p>
                            <p className="text-muted-foreground">{question.explanation}</p>
                        </div>
                    )}
            </CardContent>
            <CardFooter>
                {!showExplanation && (
                    <Button onClick={() => setShowExplanation(true)}
                variant="outline"
            disabled={!answers[currentQuestion]}>
                        Show Explanation
                    </Button>
                )}

                <Button onClick={handleNextQuestion}
                className ="ml-auto"
            disabled={!answers[currentQuestion] || savingResult}>
                {savingResult ? "Saving..." : currentQuestion < quizData.length-1 ? "Next Question" : "Finish Quiz"}
                    </Button>
            </CardFooter>
        </Card>
    )
}

export default Quiz;