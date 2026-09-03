"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { format } from "date-fns";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import QuizResult from "./quiz-result";

const QuizList = ({ assessments }) => {
  const router = useRouter();
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  return (
    <>
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="gradient-title text-3xl md:text-4xl">
            Recent Quizzes
          </CardTitle>

          <CardDescription>
            Review your past quiz performance
          </CardDescription>
        </div>

        <Button
          onClick={() => router.push("/interview/quiz/new")}
        >
          Start New Quiz
        </Button>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          {assessments?.map((assessment, i) => (
            <Card key={assessment.id}className="cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => setSelectedQuiz(assessment)}>
              <CardHeader>
                <CardTitle>
                  Quiz {i + 1}
                </CardTitle>

                <CardDescription className="flex justify-between w-full">
                  <div>
                    Score:{" "}
                    {Number(assessment.quizScore).toFixed(1)}%
                  </div>

                  <div>
                    {format(
                      new Date(assessment.createdAt),
                      "MMM dd, yyyy hh:mm a"
                    )}
                  </div>
                </CardDescription>
              </CardHeader>

              <CardContent>
                <p className="text-sm text-muted-foreground">{assessment.improvementTip}</p>
              </CardContent>
            </Card>
          ))}

          {!assessments?.length && (
            <p className="text-center text-muted-foreground py-6">
              No quizzes found.
            </p>
          )}
        </div>
      </CardContent>
    </Card>

    <Dialog open={!!selectedQuiz} onOpenChange={(open) => !open && setSelectedQuiz(null)}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" >
        <DialogHeader>
          <DialogTitle></DialogTitle>
        </DialogHeader>
        <QuizResult result= {selectedQuiz} onStartNew={() => router.push("/interview/mock")}hideStartNew>

        </QuizResult>
      </DialogContent>
    </Dialog>
    </>
  );
};

export default QuizList;