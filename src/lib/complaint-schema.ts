import { z } from "zod";

export const COMPLAINT_CATEGORIES = [
  { value: "service", label: "Service experience" },
  { value: "delivery", label: "Delivery / timing" },
  { value: "quality", label: "Design quality" },
  { value: "communication", label: "Communication" },
  { value: "other", label: "Other" },
] as const;

export const complaintSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  category: z.enum(["service", "delivery", "quality", "communication", "other"]),
  subject: z.string().trim().min(1, "Please add a subject").max(150),
  message: z.string().trim().min(10, "Please describe the issue (at least 10 characters)").max(3000),
});

export type Complaint = z.infer<typeof complaintSchema>;
