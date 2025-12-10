

export type Tone = 'Auto' | 'Professional' | 'Witty' | 'Urgent' | 'Empathetic' | 'Bold';

export type Platform = 'linkedin' | 'twitter' | 'instagram' | 'instagram_carousel' | 'youtube' | 'facebook';

export type AspectRatio = '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '9:16' | '16:9' | '21:9';
export type ImageSize = '1K' | '2K' | '4K';

export type AppMode = 'text' | 'video';

export type UserRole = 'agent' | 'general';

export interface GeneratedContent {
  postContent: string;
  imagePrompt: string;
}

export interface CarouselSlide {
  textOverlay: string;
  imagePrompt: string;
  imageUrl?: string;
  isGenerating: boolean;
}

export interface PlatformContent extends GeneratedContent {
  platform: Platform;
  imageUrl?: string;
  isGeneratingImage: boolean;
  aspectRatio: AspectRatio;
  slides?: CarouselSlide[]; // Optional for carousel platform
}

export interface VideoAnalysisData {
  summary: string;
  key_objects: string[];
  actions: string[];
  mood: string;
  sound_description: string;
}

export interface AnalysisResult {
  inferredCategory: string;
  suggestedTone: Tone;
  carouselTip: string;
  videoAnalysis?: VideoAnalysisData;
}

export interface ContentState {
  linkedin: PlatformContent;
  twitter: PlatformContent;
  instagram: PlatformContent;
  instagram_carousel: PlatformContent;
  youtube: PlatformContent;
  facebook: PlatformContent;
  analysis?: AnalysisResult;
}
