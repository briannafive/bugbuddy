import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { identificationRequestSchema } from "@shared/schema";
import type { IdentificationResult } from "@shared/schema";
import { identifyInsectWithAI } from "./ai-identification";
import OpenAI from "openai";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Real AI insect identification endpoint
  app.post("/api/identify", async (req, res) => {
    try {
      const { imageData } = identificationRequestSchema.parse(req.body);
      
      // Use real AI identification
      const aiResult = await identifyInsectWithAI(imageData);
      
      if (aiResult.success) {
        const result: IdentificationResult = {
          success: true,
          insect: aiResult.insect
        };
        res.json(result);
      } else {
        const result: IdentificationResult = {
          success: false,
          error: aiResult.error
        };
        res.json(result);
      }
    } catch (error) {
      console.error("Identification error:", error);
      const result: IdentificationResult = {
        success: false,
        error: "Something went wrong while analyzing your photo. Please try again!"
      };
      res.status(500).json(result);
    }
  });

  // Text-to-speech endpoint using OpenAI TTS
  app.post("/api/text-to-speech", async (req, res) => {
    try {
      const { text } = req.body;
      
      if (!text) {
        return res.status(400).json({ error: "Text is required" });
      }

      // Create OpenAI client for TTS
      const openai = new OpenAI({ 
        apiKey: process.env.OPENAI_API_KEY 
      });

      const mp3 = await openai.audio.speech.create({
        model: "tts-1",
        voice: "alloy", // Clear, natural voice
        input: text,
        speed: 1.0, // Normal speed for clarity
      });

      const buffer = Buffer.from(await mp3.arrayBuffer());
      
      res.set({
        'Content-Type': 'audio/mpeg',
        'Content-Length': buffer.length,
      });
      
      res.send(buffer);
    } catch (error) {
      console.error("TTS error:", error);
      res.status(500).json({ error: "Failed to generate speech" });
    }
  });

  // Get all insects endpoint (for potential future features)
  app.get("/api/insects", async (req, res) => {
    try {
      const insects = await storage.getAllInsects();
      res.json(insects);
    } catch (error) {
      console.error("Error fetching insects:", error);
      res.status(500).json({ error: "Failed to fetch insects" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
