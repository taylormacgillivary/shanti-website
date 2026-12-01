import type { Metadata, Viewport } from "next";
import { YttTrainingApplication } from "@/components/ytt-training-application";
import { getYttWorkflowConfig } from "@/lib/ytt-application-workflow";

export const dynamic = "force-dynamic";
// Let applicants enlarge the form on phones, independently of the site default.
export const viewport: Viewport = { maximumScale: 5, userScalable: true };
export const metadata: Metadata = {
  title: "Apply for 200-Hour Yoga Teacher Training | Shanti",
  description: "Start your application for Shanti’s Spring 2027 foundational yoga teacher training.",
  robots: { index: false, follow: false },
};

export default function YttApplicationPage() {
  return <YttTrainingApplication mode={getYttWorkflowConfig().mode} />;
}
