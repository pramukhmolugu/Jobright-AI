import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Resume Tailor - AI-Powered Resume Optimization",
  description:
    "Upload your resume, paste a job description, and get an AI-tailored resume that matches the job requirements perfectly.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
