export interface Template {
  id: string;
  title: string;
  preview: string;
  category: string;
  tags: string[];
}

export interface ToneOption {
  name: string;
  value: number;
  color: string;
  description?: string;
}

export interface ImageDimensions {
  width: number;
  height: number;
}

export interface ImageGenerationRequest {
  prompt: string;
  tone: string;
  dimensions: ImageDimensions;
  templateId?: string;
  productImages?: File[];
  style?: string;
  aspectRatio?: string;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  createdAt: Date;
  dimensions: ImageDimensions;
  tone: string;
}