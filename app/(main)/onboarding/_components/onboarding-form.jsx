"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { onboardingFormSchema } from "@/app/lib/schema";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { updateUser } from "@/action/user";


import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import useFetch from "@/hooks/use-fetch";


const OnboardingForm = ({ industries }) => {
  const [selectIndustry, setSelectIndustry] = useState(null);
  const router = useRouter();

  const{
    loading: updateLoading,
    fn: updateUserFn,
    data: updateResult,
  }= useFetch(updateUser);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(onboardingFormSchema),
  });

  const onSubmit = async(values) => {
    try{
      const formattedIndustry = `${values.industry}-${values.subIndustry
        .toLowerCase()
        .replace(/ /g, "-")}`;

      await updateUserFn({
        ...values,
        industry: formattedIndustry,
      });
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };


  useEffect(() => {
    if(updateResult && !updateLoading){
      toast.success("Profile updated successfully!");
      router.push("/dashboard");
      router.refresh();
    }
  }, [updateResult, updateLoading]);


  const watchIndustry = watch("industry");

  // Find the complete industry object
  const selectedIndustry = industries.find(
    (ind) => ind.id === watchIndustry
  );

  return (
    <div className="flex items-center justify-center bg-background gap-4">
      <Card className="w-full max-w-lg mt-10 mx-2">
        <CardHeader>
          <CardTitle className="gradient-title text-4xl">
            Complete Your Profile
          </CardTitle>

          <CardDescription>
            Select your industry to get personalised career insights and
            recommendations.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {/* Industry */}
            <div className="space-y-2">
              <Label htmlFor="industry">Industry</Label>

              <Select
                onValueChange={(value) =>
                  setValue("industry", value, {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select an industry" />
                </SelectTrigger>

                <SelectContent>
                  {industries.map((ind) => (
                    <SelectItem value={ind.id} key={ind.id}>
                      {ind.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {errors.industry && (
                <p className="text-red-500">
                  {errors.industry.message}
                </p>
              )}
            </div>

            {/* Sub Industry */}
            {watchIndustry && (
              <div className="space-y-2 mt-4">
                <Label htmlFor="subIndustry">
                  Specialization
                </Label>

                <Select
                  onValueChange={(value) =>
                    setValue("subIndustry", value, {
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger id="subIndustry">
                    <SelectValue placeholder="Select a specialization" />
                  </SelectTrigger>

                  <SelectContent>
                    {selectedIndustry?.subIndustries?.map((sub) => (
                      <SelectItem value={sub} key={sub}>
                        {sub}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {errors.subIndustry && (
                  <p className="text-red-500">
                    {errors.subIndustry.message}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2 mt-4">
                <Label htmlFor="experience">Years of Experience</Label>
                <Input
                  id="experience"
                  type="number"
                  min="0"
                  max="50"
                  placeholder="Enter your years of experience"
                  {...register("experience", { required: "Years of experience is required" })}
                />
                {errors.experience && (
                  <p className="text-red-500">
                    {errors.experience.message}
                  </p>
                )}
              </div>

              <div className="space-y-2 mt-4">
                <Label htmlFor="skills">Skills</Label>
                <Input
                  id="skills"
                  placeholder="e.g., JavaScript, React, Node.js "
                  {...register("skills")}
                />
                {errors.skills && (
                  <p className="text-sm text-muted-foreground">
                    {errors.skills.message}
                  </p>
                )}
              </div>
              
              <div className="space-y-2 mt-4">
                <Label htmlFor="bio">Professional Bio</Label>
                <Input
                  id="bio"
                  placeholder="Tell us about your professional background"
                  {...register("bio")}
                />
                {errors.bio && (
                  <p className="text-sm text-muted-foreground">
                    {errors.bio.message}
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={updateLoading}>
                {updateLoading? (
                  <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin "/>
                  Saving...
                  </>
                ):(
                  "Complete Profile"
                )}
                </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default OnboardingForm;