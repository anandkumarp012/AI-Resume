import React, { Suspense } from "react";
import { BounceLoader } from "react-spinners";

const DashboardLayout = ({ children }) => {
  return (
    <div className="px-5">
      
      <Suspense
        fallback={
          <div className="mt-10 flex items-center justify-center">
            <BounceLoader color="white" />
          </div>
        }
      >
        {children}
      </Suspense>
    </div>
  );
};

export default DashboardLayout;