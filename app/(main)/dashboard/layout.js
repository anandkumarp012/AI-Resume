import React, { Suspense } from "react";
import { BounceLoader } from "react-spinners";

const DashboardLayout = ({ children }) => {
  return (
    <div className="px-5">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="gradient-title text-6xl font-bold">Industry Insights</h1>
      </div>
      <Suspense
        fallback={
          <div className="mt-10 flex items-center justify-center">
            <BounceLoader color="gray" />
          </div>
        }
      >
        {children}
      </Suspense>
    </div>
  );
};

export default DashboardLayout;