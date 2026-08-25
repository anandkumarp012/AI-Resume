export const toPrismaIndustryInsightsData = (
  industry,
  insights
) => {
  const {
    marketOutlook,
    markOutlook,
    ...restInsights
  } = insights || {};

  return {
    industry,
    ...restInsights,
    markOutlook:
      markOutlook || marketOutlook || "Neutral",
  };
};
