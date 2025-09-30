import { ImageGenerationRequest } from '@/lib/types/image-generation';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export class OpenRouterService {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async generateImage(request: ImageGenerationRequest): Promise<string> {
    const prompt = this.buildPrompt(request);
    
    console.log('🔗 OpenRouter URL:', OPENROUTER_API_URL);
    console.log('📝 Generated prompt:', prompt);

    try {
      const response = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'X-Title': 'Sobat AI Image Generation',
          'HTTP-Referer': 'http://localhost:3000',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash-image-preview',
          messages: [
            {
              role: 'user',
              content: prompt, // Prompt sudah diubah untuk langsung membuat gambar
            },
          ],
          // Ini sudah benar, pastikan ada.
          modalities: ['image', 'text'], 
          // Gemini Vision Preview tidak memerlukan max_tokens atau temperature untuk image generation.
          // Pertahankan jika Anda ingin menggunakannya untuk output teks juga, tapi untuk image, parameter ini diabaikan.
        }),
      });

      console.log('📡 OpenRouter response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ OpenRouter API error response:', errorText);
        throw new Error(`OpenRouter API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      
      if (!data.choices || data.choices.length === 0) {
        throw new Error('No response from AI model');
      }
      
      // Ambil konten Base64
      const imageBase64Data = data.choices[0].message.content;

      // Pastikan data adalah string dan diawali dengan data:image/
      if (typeof imageBase64Data === 'string' && imageBase64Data.startsWith('data:image/')) {
        console.log('✅ Image data received successfully.');
        return imageBase64Data;
      } else {
        // Log respons lengkap untuk debugging lebih lanjut
        console.error('Expected image data but received:', imageBase64Data);
        throw new Error('Expected image data but received text or invalid format. Check your prompt.');
      }

    } catch (error) {
      console.error('💥 OpenRouter service error:', error);
      throw error;
    }
  }

  // ⚠️ PERBAIKAN PENTING: Ubah logika buildPrompt
  private buildPrompt(request: ImageGenerationRequest): string {
    const toneDescriptions = {
      'Professional': 'in a professional, corporate, and clean style with a sophisticated color palette.',
      'Futuristic': 'in a modern, tech-inspired, and sleek style with neon accents and geometric shapes.',
      'Fantasy': 'in a magical, dreamlike, and whimsical style with ethereal lighting and mystical elements.',
      'Harmony': 'in a balanced, peaceful, and zen-like style with natural colors and a calming composition.',
    };

    const toneDesc = toneDescriptions[request.tone as keyof typeof toneDescriptions] || 'modern and appealing.';
    
    // Ganti instruksi "Create a detailed description..." menjadi "Generate a..."
    // Instruksi sekarang lebih ringkas dan langsung ke poin.
    let prompt = `Generate a high-quality image for an Instagram post based on the following:

Content: "${request.prompt}"
Visual Style: "${toneDesc}"
Dimensions: ${request.dimensions.width}x${request.dimensions.height}
`;

    if (request.templateId) {
      prompt += `\n\nAdditionally, incorporate elements from template style ID ${request.templateId}.`;
    }

    // Ubah instruksi terakhir agar lebih langsung
    prompt += `\n\nReturn the final image directly.`;

    return prompt;
  }
}