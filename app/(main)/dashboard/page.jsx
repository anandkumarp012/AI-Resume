import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getUserOnboardingStatus } from "@/action/user";
import { getIndustryInsights } from "@/action/dashboard";
import DashboardView from "./_components/dashboard-view";

const IndustryInsightsPage = async () => {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const { isOnboarded } = await getUserOnboardingStatus();

  if (!isOnboarded) {
    redirect("/onboarding");
  }

  const insights = await getIndustryInsights();

  return (
    <div>
      <DashboardView insights={insights} />
    </div>
  );
};

export default IndustryInsightsPage;