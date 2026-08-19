"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { onboardingFormSchema } from "@/lib/schema";


const OnboardingForm = ({industries}) => {
    const {
        register,
        handleSubmit, 
        formState:{error}, 
        setValue,
         watch,} = useForm({
        resolver: zodResolver(onboardingFormSchema),
})

  return <div>onboardingForm</div>
  
}

export default OnboardingForm;