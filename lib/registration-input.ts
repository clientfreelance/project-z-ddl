import { z } from "zod";

const requiredText = (label: string, max = 254) => z.string({ required_error: `Enter your ${label}.` }).trim().min(1, `Enter your ${label}.`).max(max, `Keep ${label} under ${max + 1} characters.`);
export const application = z.object({
  full_name: requiredText("full name"),
  email: z.string().trim().toLowerCase().max(254).email("Enter a valid email address."),
  mobile: z.string().max(18).transform(value => value.replace(/[\s()-]/g, "").replace(/^\+91(?=[0-9]{10}$)/, ""))
    .refine(value => /^[6-9][0-9]{9}$/.test(value), "Enter a valid 10-digit Indian mobile number, optionally with +91."),
  college: requiredText("college or university"),
  degree: requiredText("degree or course"),
  department: requiredText("department"),
  study_year: z.enum(["1", "2", "3", "4", "5", "6+"], { message: "Select your current year of study." }),
  program_duration: z.enum(["4", "8"], { message: "Choose a program duration." }),
  technical_interests: requiredText("areas of interest", 250),
  programming_languages: requiredText("programming languages", 250),
  previous_projects: z.string().trim().max(1200).default(""),
  motivation: z.string().trim().max(1200).default(""),
  accuracy: z.literal("on", { errorMap: () => ({ message: "Confirm that your information is accurate." }) }),
  contact: z.literal("on", { errorMap: () => ({ message: "Agree to be contacted regarding the program." }) }),
});
