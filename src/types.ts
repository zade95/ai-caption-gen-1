export interface SavedCaption {
  id: string;
  userId: string;
  caption: string;
  style: string;
  createdAt: number; // timestamp
  resolution?: string;
  lighting?: string;
  dominantColor?: string;
  vibes?: string[];
  imageBase64?: string; // optional base64 image preview
}

export type VibeStyle = "Gen-Z" | "Minimal" | "Humor" | "Pro";

export interface BrandSliders {
  wit: number;
  sarcasm: number;
  professionalism: number;
}

export interface UserProfile {
  email: string | null;
  uid: string;
  isAnonymous: boolean;
  displayName?: string;
}

export interface GenerationResult {
  metadata: {
    resolution: string;
    lighting: string;
    dominantColor: string;
  };
  vibes: string[];
  captions: string[];
  logs: string[];
}
