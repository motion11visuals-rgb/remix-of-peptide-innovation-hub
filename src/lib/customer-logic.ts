import { z } from "zod";
import { orderItemSchema } from "./order-logic";

export const profileInputSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(120),
  phone: z.string().trim().max(40).refine((value) => value === "" || /^[+0-9().\-\s]{7,40}$/.test(value), "Enter a valid phone number"),
  promotionsEmail: z.boolean(),
  promotionsSms: z.boolean(),
  checkoutEmail: z.boolean(),
  checkoutSms: z.boolean(),
});

export const checkoutStartSchema = z.object({
  items: z.array(orderItemSchema).min(1).max(50),
});

