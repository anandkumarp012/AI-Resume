"use client";

import { format } from "date-fns";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const PerformanceChart = ({ assessments }) => {
  const chartData =
    assessments
      ?.map((assessment) => ({
        date: format(new Date(assessment.createdAt), "MMM dd"),
        score: Number(assessment.quizScore),
        timestamp: new Date(assessment.createdAt).getTime(),
      }))
      .filter((assessment) => Number.isFinite(assessment.score))
      .sort((first, second) => first.timestamp - second.timestamp)
      .map(({ date, score }) => ({ date, score })) || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="gradient-title text-3xl md:text-4xl">
          Performance Trend
        </CardTitle>

        <CardDescription>
          Your quiz score over time
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="date" />

              <YAxis domain={[0, 100]} />

              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload?.length) {
                    return (
                      <div className="bg-background border rounded-lg p-2 shadow-md">
                        <p className="text-sm font-medium">
                          Score: {payload[0].value}%
                        </p>

                        <p className="text-xs text-muted-foreground">
                          {payload[0].payload.date}
                        </p>
                      </div>
                    );
                  }

                  return null;
                }}
              />

              <Line
                  type="monotone"
                  dataKey="score"
                  name="Score"
                  stroke="white"
                  strokeWidth={3}
                  dot={{ r: 5, fill: "white" }}
                  activeDot={{ r: 7 }}
                />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>

      <CardFooter />
    </Card>
  );
};

export default PerformanceChart;