import { Metadata } from "next";
import { AuthExperience } from "@/components/auth/AuthExperience";

export const metadata: Metadata = {
  title: "Forgot Password | GlucoTwin Clinician Intelligence",
  description: "Reset your password to access GlucoTwin clinician & patient intelligence.",
};

export default function ForgotPasswordPage() {
  return <AuthExperience initialMode="forgot-password" />;
}
