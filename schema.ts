import { z } from "zod";

export const insertInsectSchema = z.object({
  name: z.string().min(1),
  scientificName: z.string().min(1),
  imageUrl: z.string().url(),
  facts: z.array(z.string()).min(1),
  emoji: z.string().min(1)
});

export type InsertInsect = z.infer<typeof insertInsectSchema>;

export interface Insect extends InsertInsect {
  id: string;
}

export const identificationRequestSchema = z.object({
  imageData: z.string() // base64 encoded image
});

export type IdentificationRequest = z.infer<typeof identificationRequestSchema>;

export interface IdentificationResult {
  success: boolean;
  insect?: Insect;
  error?: string;
}
