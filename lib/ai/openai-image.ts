// lib/ai/openai-image.ts (dengan image editing support)
import OpenAI from 'openai';
import { ImageGenerationRequest } from '@/lib/types/image-generation';

export class OpenAIImageService {
  private openai: OpenAI;

  constructor(apiKey: string) {
    this.openai = new OpenAI({
      apiKey: apiKey,
    });
  }

  /**
   * Generate image dengan DALL-E 3
   * Jika ada uploaded images, analyze dengan GPT-4 Vision dulu
   */
  async generateImage(
    request: ImageGenerationRequest,
    uploadedImages?: File[]
  ): Promise<{
    imageUrl: string;
    revisedPrompt?: string;
    method: 'generate' | 'edit' | 'variation';
  }> {
    console.log('🎨 Starting image generation...');
    console.log('Uploaded images:', uploadedImages?.length || 0);

    try {
      // Option 1: Jika ada uploaded images, bisa pilih edit atau generate dengan context
      if (uploadedImages && uploadedImages.length > 0) {
        // Check apakah user ingin edit image atau generate baru dengan reference
        // Untuk sekarang kita assume: generate baru dengan context dari GPT-4 Vision
        return await this.generateWithImageContext(request, uploadedImages);
      }

      // Option 2: Generate tanpa image reference
      return await this.generateFromPrompt(request);

    } catch (error) {
      console.error('❌ Generation error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Generate image baru dengan context dari uploaded images
   */
  private async generateWithImageContext(
    request: ImageGenerationRequest,
    uploadedImages: File[]
  ): Promise<{
    imageUrl: string;
    revisedPrompt?: string;
    method: 'generate';
  }> {
    console.log('📸 Analyzing uploaded images with GPT-4 Vision...');
    
    const imageDescriptions = await this.analyzeImagesWithVision(uploadedImages);
    
    let enhancedPrompt = request.prompt;
    if (imageDescriptions.length > 0) {
      const context = imageDescriptions.join('. ');
      enhancedPrompt = `${request.prompt}. Incorporate visual elements from: ${context}`;
      console.log('✅ Enhanced prompt with image context');
    }

    const finalPrompt = this.buildEnhancedPrompt({
      ...request,
      prompt: enhancedPrompt,
    });

    const size = this.getImageSize(request.dimensions);

    const response = await this.openai.images.generate({
      model: "dall-e-3",
      prompt: finalPrompt,
      n: 1,
      size: size,
      quality: "standard",
    });

    if (!response.data?.[0]?.url) {
      throw new Error('No image URL received');
    }

    return {
      imageUrl: response.data[0].url,
      revisedPrompt: response.data[0].revised_prompt,
      method: 'generate',
    };
  }

  /**
   * Generate image dari prompt saja (tanpa image reference)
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
      model: "dall-e-3",
      prompt: enhancedPrompt,
      n: 1,
      size: size,
      quality: "standard",
    });

    if (!response.data?.[0]?.url) {
      throw new Error('No image URL received');
    }

    return {
      imageUrl: response.data[0].url,
      revisedPrompt: response.data[0].revised_prompt,
      method: 'generate',
    };
  }

  /**
   * Edit existing image (untuk future feature)
   * Requires: image file + optional mask + prompt
   */
  async editImage(
    imageFile: File,
    prompt: string,
    maskFile?: File
  ): Promise<string> {
    console.log('✏️ Editing image...');

    const response = await this.openai.images.edit({
      model: "dall-e-2", // DALL-E 2 untuk editing
      image: imageFile,
      mask: maskFile,
      prompt: prompt,
      n: 1,
      size: "1024x1024",
    });

    if (!response.data?.[0]?.url) {
      throw new Error('No edited image URL received');
    }

    return response.data[0].url;
  }

  /**
   * Create variations dari existing image (untuk future feature)
   */
  async createVariation(imageFile: File): Promise<string> {
    console.log('🔄 Creating variation...');

    const response = await this.openai.images.createVariation({
      model: "dall-e-2", // DALL-E 2 untuk variations
      image: imageFile,
      n: 1,
      size: "1024x1024",
    });

    if (!response.data?.[0]?.url) {
      throw new Error('No variation image URL received');
    }

    return response.data[0].url;
  }

  /**
   * Analyze images using GPT-4 Vision
   */
  private async analyzeImagesWithVision(images: File[]): Promise<string[]> {
    const descriptions: string[] = [];
    const imagesToProcess = images.slice(0, 3);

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

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  private buildEnhancedPrompt(request: ImageGenerationRequest): string {
    const toneDescriptions = {
      'Professional': 'professional, clean, minimalist, corporate, sophisticated',
      'Futuristic': 'futuristic, sci-fi, neon, cyberpunk, modern technology',
      'Fantasy': 'fantasy, magical, ethereal, mystical, dreamlike',
      'Harmony': 'zen, peaceful, natural, balanced, serene'
    };

    const toneStyle = toneDescriptions[request.tone as keyof typeof toneDescriptions] || 'modern';

    let prompt = `${request.prompt}. Style: ${toneStyle}. High quality, detailed, vibrant colors, excellent composition. Instagram optimized.`;

    if (prompt.length > 4000) {
      prompt = prompt.substring(0, 4000);
    }

    return prompt;
  }

  private getImageSize(dimensions: { width: number; height: number }): "1024x1024" | "1792x1024" | "1024x1792" {
    const aspectRatio = dimensions.width / dimensions.height;
    
    if (Math.abs(aspectRatio - 1) < 0.3) {
      return "1024x1024";
    } else if (aspectRatio > 1.3) {
      return "1792x1024";
    } else {
      return "1024x1792";
    }
  }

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