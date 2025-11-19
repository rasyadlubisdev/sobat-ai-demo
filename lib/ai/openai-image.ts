// lib/ai/openai-image.ts (simplified with gpt-image-1 only)
import OpenAI from 'openai';
import { ImageGenerationRequest } from '@/lib/types/image-generation';

interface ImageGeneratePayload {
  model: "gpt-image-1";
  prompt: string;
  n?: number;
  size?: "1024x1024" | "1024x1536" | "1536x1024" | "auto" | null | undefined;
}

export class OpenAIImageService {
  private openai: OpenAI;

  constructor(apiKey: string) {
    this.openai = new OpenAI({
      apiKey: apiKey,
    });
  }

  /**
   * Generate image with gpt-image-1
   * If uploaded images exist, analyze with GPT-4 Vision first for context and enhance the prompt
   */
  async generateImage(
    request: ImageGenerationRequest,
    uploadedImages?: File[]
  ): Promise<{
    imageUrl: string;
    revisedPrompt?: string;
    method: 'generate';
  }> {
    console.log('🎨 Starting image generation with gpt-image-1...');
    console.log('Uploaded images:', uploadedImages?.length || 0);
    try {
      // If there are uploaded images, enhance prompt with their context
      if (uploadedImages && uploadedImages.length > 0) {
        return await this.generateWithImageContext(request, uploadedImages);
      }
      // Generate without image reference
      return await this.generateFromPrompt(request);
    } catch (error) {
      console.error('❌ Generation error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Generate image with context from uploaded images (using vision analysis to enhance prompt)
   */
  private async generateWithImageContext(
    request: ImageGenerationRequest,
    uploadedImages: File[]
  ): Promise<{
    imageUrl: string;
    revisedPrompt?: string;
    method: 'generate';
  }> {
    console.log('🎨 Generating with GPT-Image-1 using image references...');

    // Analyze images to get descriptions
    const imageDescriptions = await this.analyzeImagesWithVision(uploadedImages);
    console.log(`📸 Analyzed ${imageDescriptions.length} image(s) for context`);

    // Build enhanced prompt including image descriptions
    let enhancedPrompt = this.buildEnhancedPrompt(request);
    if (imageDescriptions.length > 0) {
      enhancedPrompt += '\n\nIncorporate elements from these reference images:\n' + imageDescriptions.join('\n');
    }

    // Limit prompt length to avoid API errors
    if (enhancedPrompt.length > 4000) {
      enhancedPrompt = enhancedPrompt.substring(0, 4000);
    }

    const size = this.getImageSize(request.dimensions);

    // Payload without unsupported 'image' param
    const payload: ImageGeneratePayload = {
      model: "gpt-image-1",
      prompt: enhancedPrompt,
      n: 1,
      size,
    };

    const response = await this.openai.images.generate(payload);
    console.log("Raw response:", response);

    const imageObject = response.data?.[0];
    if (!imageObject) {
      throw new Error("No image data object received");
    }

    // Get URL or fallback to base64
    let imageUrl: string;
    if (imageObject.url) {
      imageUrl = imageObject.url;
    } else if (imageObject.b64_json) {
      imageUrl = `data:image/png;base64,${imageObject.b64_json}`;
    } else {
      throw new Error("No image URL or base64 data received");
    }

    return {
      imageUrl,
      revisedPrompt: imageObject.revised_prompt,
      method: "generate",
    };
  }

  /**
   * Generate image from prompt only (no image reference)
   */
  private async generateFromPrompt(
    request: ImageGenerationRequest
  ): Promise<{
    imageUrl: string;
    revisedPrompt?: string;
    method: 'generate';
  }> {
    console.log('🎨 Generating from prompt only...');
    const enhancedPrompt = this.buildEnhancedPrompt(request);
    const size = this.getImageSize(request.dimensions);

    const response = await this.openai.images.generate({
      model: "gpt-image-1",
      prompt: enhancedPrompt,
      n: 1,
      size: size,
    });
    console.log('Raw response:', response);

    const imageObject = response.data?.[0];
    if (!imageObject) {
      throw new Error('No image data object received');
    }

    // Get URL or fallback to base64
    let imageUrl: string;
    if (imageObject.url) {
      imageUrl = imageObject.url;
    } else if (imageObject.b64_json) {
      imageUrl = `data:image/png;base64,${imageObject.b64_json}`;
    } else {
      throw new Error('No image URL or base64 data received');
    }

    return {
      imageUrl,
      revisedPrompt: imageObject.revised_prompt,
      method: 'generate',
    };
  }

  /**
   * Analyze images using GPT-4 Vision to extract context
   */
  private async analyzeImagesWithVision(images: File[]): Promise<string[]> {
    const descriptions: string[] = [];
    const imagesToProcess = images.slice(0, 3); // Limit to 3 images
    for (const image of imagesToProcess) {
      try {
        const base64Image = await this.fileToBase64(image);

        const response = await this.openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Describe this image concisely: main subjects, colors, style, composition, mood. Keep it under 100 words."
                },
                {
                  type: "image_url",
                  image_url: {
                    url: base64Image,
                    detail: "low"
                  }
                }
              ]
            }
          ],
          max_tokens: 200,
        });
        const description = response.choices[0]?.message?.content || '';
        if (description) {
          descriptions.push(description);
        }
      } catch (error) {
        console.error(`Failed to analyze ${image.name}:`, error);
      }
    }
    return descriptions;
  }

  /**
   * Convert File to base64 string (server-side compatible)
   */
  private async fileToBase64(file: File): Promise<string> {
    try {
      // Convert File to Buffer using arrayBuffer
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64 = buffer.toString('base64');

      // Determine mime type from file name
      const mimeType = file.type || 'image/png';

      return `data:${mimeType};base64,${base64}`;
    } catch (error) {
      throw new Error(`Failed to read file ${file.name}: ${error}`);
    }
  }

  /**
   * Build enhanced prompt with tone and style
   */
  private buildEnhancedPrompt(request: ImageGenerationRequest): string {
    const toneDescriptions = {
      'Professional': 'professional, clean, minimalist, corporate, sophisticated',
      'Futuristic': 'futuristic, sci-fi, neon, cyberpunk, modern technology',
      'Fantasy': 'fantasy, magical, ethereal, mystical, dreamlike',
      'Harmony': 'zen, peaceful, natural, balanced, serene'
    };
    const toneStyle = toneDescriptions[request.tone as keyof typeof toneDescriptions] || 'modern';
    let prompt = `${request.prompt}. Style: ${toneStyle}. High quality, detailed, vibrant colors, excellent composition. Instagram optimized.`;
    // Limit prompt length
    if (prompt.length > 4000) {
      prompt = prompt.substring(0, 4000);
    }
    return prompt;
  }

  /**
   * Get appropriate image size based on dimensions (for gpt-image-1 supported sizes)
   */
  private getImageSize(dimensions: { width: number; height: number }): "1024x1024" | "1024x1536" | "1536x1024" | "auto" {
    const aspectRatio = dimensions.width / dimensions.height;

    // Square or near-square
    if (Math.abs(aspectRatio - 1) < 0.3) {
      return "1024x1024";
    }
    // Landscape (wider than tall)
    else if (aspectRatio > 1) {
      return "1536x1024"; // Landscape
    }
    // Portrait (taller than wide)
    else {
      return "1024x1536"; // Portrait
    }
  }

  /**
   * Handle and format errors
   */
  private handleError(error: unknown): Error {
    if (error instanceof Error) {
      if (error.message.includes('content_policy_violation')) {
        return new Error('Content policy violation. Please modify your prompt.');
      }
      if (error.message.includes('rate_limit_exceeded')) {
        return new Error('Rate limit exceeded. Please try again later.');
      }
      if (error.message.includes('insufficient_quota')) {
        return new Error('Insufficient quota. Please check your OpenAI balance.');
      }
      return error;
    }
    return new Error('An unknown error occurred');
  }
}