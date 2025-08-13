import { type Insect, type InsertInsect } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getRandomInsect(): Promise<Insect>;
  getAllInsects(): Promise<Insect[]>;
}

export class MemStorage implements IStorage {
  private insects: Insect[];

  constructor() {
    // Pre-populate with kid-friendly insects
    this.insects = [
      {
        id: randomUUID(),
        name: "Ladybug",
        scientificName: "Coccinellidae",
        imageUrl: "https://images.unsplash.com/photo-1502900673362-b0e44c2d196f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        emoji: "🐞",
        facts: [
          "🌟 Ladybugs can eat up to 5,000 tiny bugs in their lifetime!",
          "🎨 There are over 6,000 different types of ladybugs in the world!",
          "❄️ Ladybugs sleep together in big groups during winter!"
        ]
      },
      {
        id: randomUUID(),
        name: "Butterfly",
        scientificName: "Lepidoptera",
        imageUrl: "https://images.unsplash.com/photo-1444927714506-8492d94b5ba0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        emoji: "🦋",
        facts: [
          "🌈 Butterflies taste with their feet!",
          "👀 They can see ultraviolet colors that we can't see!",
          "🗺️ Some butterflies migrate thousands of miles!"
        ]
      },
      {
        id: randomUUID(),
        name: "Honeybee",
        scientificName: "Apis mellifera",
        imageUrl: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        emoji: "🐝",
        facts: [
          "💃 Bees dance to tell other bees where flowers are!",
          "🍯 One bee makes only 1/12 teaspoon of honey in her whole life!",
          "👁️ Bees have five eyes - two big ones and three small ones!"
        ]
      },
      {
        id: randomUUID(),
        name: "Dragonfly",
        scientificName: "Libellula",
        imageUrl: "https://images.unsplash.com/photo-1528825871115-3581a5387919?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        emoji: "🜻",
        facts: [
          "✈️ Dragonflies are amazing pilots and can fly backwards!",
          "👀 They have huge eyes with thousands of tiny lenses!",
          "🏃‍♂️ Dragonflies can fly up to 35 miles per hour!"
        ]
      },
      {
        id: randomUUID(),
        name: "Grasshopper",
        scientificName: "Orthoptera",
        imageUrl: "https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        emoji: "🦗",
        facts: [
          "🎵 Grasshoppers make music by rubbing their legs together!",
          "🏃‍♂️ They can jump 20 times their own body length!",
          "👂 Their ears are on their bellies, not their heads!"
        ]
      },
      {
        id: randomUUID(),
        name: "Ant",
        scientificName: "Formicidae",
        imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        emoji: "🐜",
        facts: [
          "💪 Ants can lift 50 times their own weight!",
          "🌍 There are more than 12,000 types of ants around the world!",
          "👥 Ants work together like a big family to build their homes!"
        ]
      }
    ];
  }

  async getRandomInsect(): Promise<Insect> {
    const randomIndex = Math.floor(Math.random() * this.insects.length);
    return this.insects[randomIndex];
  }

  async getAllInsects(): Promise<Insect[]> {
    return [...this.insects];
  }
}

export const storage = new MemStorage();
