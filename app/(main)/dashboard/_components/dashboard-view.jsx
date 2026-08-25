"use client";

import React from "react";
import { format, formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  TrendingDown,
  LineChart,
  Brain,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
} from "recharts";

const DashboardView = ({ insights }) => {
  const resolvedOutlook =
    insights?.marketOutlook ||
    insights?.markOutlook ||
    "Neutral";

  const normalizeSkills = (values) => {
    if (!Array.isArray(values)) return [];

    const blacklist = new Set([
      "skill",
      "skills",
      "skill1",
      "skill2",
      "skill3",
      "skill4",
      "skill5",
    ]);

    return [
      ...new Set(
        values
          .flatMap((value) =>
            typeof value === "string"
              ? value.split(/[,/|]/g)
              : []
          )
          .map((skill) => skill.trim())
          .filter((skill) => {
            if (!skill) return false;
            if (blacklist.has(skill.toLowerCase())) return false;
            if (skill.length > 24) return false;
            return /[a-z]/i.test(skill);
          })
      ),
    ];
  };

  const topSkills = normalizeSkills(insights?.topSkills);

  const recommendedSkills = normalizeSkills(
    insights?.recommendedSkills
  );

  const displaySkills = (
    topSkills.length ? topSkills : recommendedSkills
  ).slice(0, 8);

  const salaryData =
    insights?.salaryRanges?.map((range) => ({
      name: range.role,
      min: range.min / 1000,
      max: range.max / 1000,
      median: range.median / 1000,
    })) || [];

  const getDemandLevelColor = (level) => {
    switch (level) {
      case "High":
        return "bg-green-500";

      case "Medium":
        return "bg-yellow-500";

      case "Low":
        return "bg-red-500";

      default:
        return "bg-gray-500";
    }
  };

  const getMarketOutlookColor = (outlook) => {
    switch (outlook.toLowerCase()) {
      case "positive":
        return {
          icon: TrendingUp,
          color: "text-green-500",
        };

      case "neutral":
        return {
          icon: LineChart,
          color: "text-yellow-500",
        };

      case "negative":
        return {
          icon: TrendingDown,
          color: "text-red-500",
        };

      default:
        return {
          icon: LineChart,
          color: "text-gray-500",
        };
    }
  };

  const OutlookIcon =
    getMarketOutlookColor(resolvedOutlook).icon;

  const OutlookColor =
    getMarketOutlookColor(resolvedOutlook).color;

  const lastUpdatedDate = insights?.nextUpdated
    ? format(
        new Date(insights.nextUpdated),
        "MMMM d, yyyy"
      )
    : "Not available";

  const nextUpdateSource =
    insights?.nextUpdate || insights?.nextUpdated;

  const nextUpdateDate = nextUpdateSource
    ? formatDistanceToNow(new Date(nextUpdateSource), {
        addSuffix: true,
      })
    : "Not available";

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Badge variant="outline">
          Last updated: {lastUpdatedDate}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Market OutLook
            </CardTitle>

            <OutlookIcon
              className={`h-4 w-4 ${OutlookColor}`}
            />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">
              {resolvedOutlook}
            </div>

            <p className="text-xs text-muted-foreground">
              Next Update {nextUpdateDate}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Industry Growth
            </CardTitle>

            <OutlookIcon
              className={`h-4 w-4 ${OutlookColor}`}
            />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">
              {insights?.growthRate?.toFixed(1)}%
            </div>

            <Progress
              value={insights?.growthRate || 0}
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Demand Level
            </CardTitle>

            <OutlookIcon
              className={`h-4 w-4 ${OutlookColor}`}
            />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">
              {insights?.demandLevel}
            </div>

            <div
              className={`h-2 w-full rounded-full mt-2 ${getDemandLevelColor(
                insights?.demandLevel
              )}`}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Top Skills
            </CardTitle>

            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>

          <CardContent>
            <div className="flex flex-wrap gap-1">
              {displaySkills.map((skill) => (
                <Badge
                  key={skill}
                  variant="secondary"
                >
                  {skill}
                </Badge>
              ))}

              {!displaySkills.length && (
                <Badge variant="secondary">
                  No skills available
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>
              Salary Ranges by Role
            </CardTitle>

            <CardDescription>
              Displaying minimum, median, and maximum
              salaries (in thousands) (k)
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="h-[400px]">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart data={salaryData}>
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="name" />

                  <YAxis width="auto" />

                  <Tooltip
                    content={({
                      active,
                      payload,
                      label,
                    }) => {
                      if (
                        active &&
                        payload &&
                        payload.length
                      ) {
                        return (
                          <div className="bg-background border rounded-lg p-4 shadow-md">
                            <p className="font-medium">
                              {label}
                            </p>

                            {payload.map((item) => (
                              <p
                                key={item.name}
                                className="text-sm"
                              >
                                {item.name}: {item.value}k
                              </p>
                            ))}
                          </div>
                        );
                      }

                      return null;
                    }}
                  />

                  <Bar
                    dataKey="min"
                    fill="#94a3b8"
                    name="Min Salary (k)"
                  />

                  <Bar
                    dataKey="median"
                    fill="#64748b"
                    name="Median Salary (k)"
                  />

                  <Bar
                    dataKey="max"
                    fill="#475569"
                    name="Max Salary (k)"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:col-span-4">
        <Card>
          <CardHeader>
            <CardTitle>Key Industry Trends</CardTitle>

            <CardDescription>
              Current trends shaping the industry
            </CardDescription>
          </CardHeader>

          <CardContent>
            <ul className="space-y-4">
              {insights?.keyTrends?.map((trend, index) => (
                <li
                  key={index}
                  className="flex items-center gap-2"
                >
                  <div className="h-2 w-2 rounded-full bg-primary shrink-0" />

                  <span className="text-sm">
                    {trend}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommended Skills</CardTitle>

            <CardDescription>
              Skills to consider developing
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="flex flex-wrap gap-2">
              {insights?.recommendedSkills?.map((skill) => (
                <Badge
                  key={skill}
                  variant="secondary"
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      </div>
    </div>
  );
};

export default DashboardView;