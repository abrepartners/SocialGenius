
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AspectRatio, AnalysisResult, ImageSize, Platform, VideoAnalysisData, UserRole, Tone } from "../types";

// Helper to ensure we get a fresh instance with the potentially newly selected key
const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const slideSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    textOverlay: { type: Type.STRING, description: "Short, punchy text to appear on the slide image." },
    imagePrompt: { type: Type.STRING, description: "Visual description for this specific slide." },
  },
  required: ["textOverlay", "imagePrompt"],
};

const platformContentSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    postContent: { type: Type.STRING },
    imagePrompt: { type: Type.STRING },
  },
  required: ["postContent", "imagePrompt"],
};

const textResponseSchemaProperties: Record<string, Schema> = {
  linkedin: platformContentSchema,
  twitter: platformContentSchema,
  instagram: platformContentSchema,
  facebook: platformContentSchema,
  youtube: {
    type: Type.OBJECT,
    properties: {
      postContent: { type: Type.STRING, description: "Video Title followed by a Video Description." },
      imagePrompt: { type: Type.STRING, description: "Thumbnail image description." },
    },
    required: ["postContent", "imagePrompt"],
  },
  instagram_carousel: {
    type: Type.OBJECT,
    properties: {
      postContent: { type: Type.STRING, description: "The caption for the carousel post." },
      imagePrompt: { type: Type.STRING, description: "A generic prompt (unused but required by type)." },
      slides: {
        type: Type.ARRAY,
        items: slideSchema,
        description: "4-5 slides telling a cohesive story."
      }
    },
    required: ["postContent", "slides"],
  },
};

// Video Analysis Schema Definition
const videoAnalysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING, description: "General summary of the video content." },
    key_objects: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of main objects visible (max 5)." },
    actions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of key actions taking place (max 5)." },
    mood: { type: Type.STRING, description: "The overall mood or vibe of the video." },
    sound_description: { type: Type.STRING, description: "Description of implied or likely audio context." },
  },
  required: ["summary", "key_objects", "actions", "mood", "sound_description"],
};

// --- ANALYSIS FUNCTIONS ---

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    inferredCategory: { type: Type.STRING, description: "The most likely professional occupation or category for this content (e.g., 'Real Estate Agent', 'Tech Reviewer')." },
    suggestedTone: { type: Type.STRING, enum: ['Professional', 'Witty', 'Urgent', 'Empathetic', 'Bold'], description: "The best matching tone for this content." },
    carouselTip: { type: Type.STRING, description: "A specific, high-value tip for creating an Instagram Carousel based on this topic (start with 'Hey Genius...')." },
    videoAnalysis: videoAnalysisSchema
  },
  required: ["inferredCategory", "suggestedTone", "carouselTip"]
};

export const analyzeContextFromIdea = async (
  idea: string,
  userRole: UserRole
): Promise<AnalysisResult> => {
  const ai = getAIClient();
  const roleContext = userRole === 'agent' ? "The user is likely a Real Estate Agent." : "The user is a general Content Creator.";

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Analyze this content idea: '${idea}'.
    ${roleContext}
    
    1. Infer the specific professional Category/Occupation of the user based on the idea.
    2. Suggest the best Tone from the list: [Professional, Witty, Urgent, Empathetic, Bold].
    3. Provide a 'Hey Genius' tip for an Instagram Carousel strategy specific to this topic.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          inferredCategory: analysisSchema.properties!.inferredCategory,
          suggestedTone: analysisSchema.properties!.suggestedTone,
          carouselTip: analysisSchema.properties!.carouselTip
        },
        required: ["inferredCategory", "suggestedTone", "carouselTip"]
      },
    },
  });

  const text = response.text;
  if (!text) throw new Error("No analysis response");
  return JSON.parse(text);
};

export const analyzeContextFromVideo = async (
  videoBase64: string,
  mimeType: string,
  userRole: UserRole
): Promise<AnalysisResult> => {
  const ai = getAIClient();
  const roleContext = userRole === 'agent' ? "The user is likely a Real Estate Agent." : "The user is a general Content Creator.";

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: {
      parts: [
        { inlineData: { mimeType, data: videoBase64 } },
        { text: `Analyze this video. ${roleContext}
        
        1. Provide a structural analysis (summary, objects, actions, mood, sound).
        2. Infer the professional Category/Occupation.
        3. Suggest the best Tone.
        4. Provide a 'Hey Genius' tip for an Instagram Carousel strategy.` }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: analysisSchema,
    },
  });

  const text = response.text;
  if (!text) throw new Error("No analysis response");
  return JSON.parse(text);
};

// --- GENERATION FUNCTIONS ---

export const generateFinalContent = async (
  source: { type: 'text', content: string } | { type: 'video', data: string, mime: string },
  context: AnalysisResult,
  platforms: Platform[]
): Promise<any> => {
  const ai = getAIClient();

  // Filter schema
  const selectedProperties: Record<string, Schema> = {};
  platforms.forEach(p => {
    if (textResponseSchemaProperties[p]) selectedProperties[p] = textResponseSchemaProperties[p];
  });

  const dynamicSchema: Schema = {
    type: Type.OBJECT,
    properties: selectedProperties,
    required: platforms,
  };

  const personaPrompt = `You are a top-tier ${context.inferredCategory}. 
  Your tone is ${context.suggestedTone}.
  Adhere to this strategy tip: "${context.carouselTip}".`;

  let userContentPart;
  if (source.type === 'text') {
    userContentPart = { text: `Create content for this idea: "${source.content}".` };
  } else {
    // For video, we pass the video again to the generation model for deep context
    // Ideally we would use the cache or same session, but for stateless REST:
    userContentPart = { 
       parts: [
         { inlineData: { mimeType: source.mime, data: source.data } },
         { text: "Create content based on this video." }
       ] 
    };
  }

  const systemPrompt = `Act as a ${context.inferredCategory}. ${personaPrompt}
  Generate content ONLY for: ${platforms.join(', ')}.
  
  Guidelines:
    - LinkedIn: Long-form, professional, insightful.
    - Twitter/X: Short, punchy, engaging.
    - Instagram: Visual-focused, engaging caption.
    - Facebook: Conversational, community-focused.
    - YouTube: Title & Description. Thumbnail prompt.
    - Instagram Carousel: 4-5 slides telling a story.
  `;

  // Use Gemini 3 Pro for high quality generation
  const modelName = "gemini-3-pro-preview"; 

  const request: any = {
    model: modelName,
    contents: source.type === 'text' 
      ? [ { text: systemPrompt + "\n" + source.content } ]
      : { 
          parts: [
            ...userContentPart.parts,
            { text: systemPrompt }
          ]
        },
    config: {
      responseMimeType: "application/json",
      responseSchema: dynamicSchema,
      thinkingConfig: { thinkingBudget: 2048 },
    },
  };

  const response = await ai.models.generateContent(request);
  const text = response.text;
  if (!text) throw new Error("No generation response");
  return JSON.parse(text);
};


export const generateSocialImage = async (
  prompt: string,
  aspectRatio: AspectRatio,
  size: ImageSize
): Promise<string> => {
  const ai = getAIClient();

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-image-preview",
    contents: {
      parts: [{ text: prompt }],
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio,
        imageSize: size,
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("No image data found in response");
};
