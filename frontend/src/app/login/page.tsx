import { Metadata } from "next";
import { AuthExperience } from "@/components/auth/AuthExperience";

export const metadata: Metadata = {
  title: "Log In | GlucoTwin Clinician Intelligence",
  description: "Sign in to access patient glycemic digital twins and real-time event forecasting.",
};

export default function LoginPage() {
  return <AuthExperience initialMode="login" />;
}
