import { z } from "zod";

export const holdingFormSchema = z.object({
  symbol: z
    .string()
    .trim()
    .min(1, "Symbol is required")
    .max(12, "Symbol is too long")
    .regex(/^[A-Za-z0-9.-]+$/, "Use letters and numbers only"),
  name: z.string().trim().min(1, "Name is required").max(64, "Name is too long"),
  kind: z.enum(["crypto", "stock", "etf", "cash"]),
  quantity: z.number().positive("Quantity must be greater than 0"),
  avgBuy: z.number().nonnegative("Average buy cannot be negative"),
});

export type HoldingFormValues = z.infer<typeof holdingFormSchema>;
