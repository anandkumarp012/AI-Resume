import { serve } from "inngest/next";
import { inngest } from "../../../lib/inngest/client";
import { generateAIInsightsFunction } from "@/lib/inngest/functions";

export const { GET, POST, PUT } = serve({
  client: inngest,
  // functions: [generateAIInsightsFunction],
  functions: [generateAIInsightsFunction],
});