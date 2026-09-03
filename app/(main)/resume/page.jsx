import ResumeBuilder from './_components/resume-builder';

import { getResume } from '@/action/resume';

const ResumePage = async () => {

    const resume = await getResume();
  return (
    <div className="container mx-auto py-6"> 
        <ResumeBuilder initialContent={resume?.content} />
    </div>
  )
}

export default ResumePage