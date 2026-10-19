import { Metadata } from "next";
import { AuthExperience } from "@/components/auth/AuthExperience";

export const metadata: Metadata = {
  title: "Create Account | GlucoTwin Clinician Intelligence",
  description: "Create your clinician or hospital account for patient-specific metabolic digital twins.",
};

export default function SignUpPage() {
  return <AuthExperience initialMode="signup" />;
}
