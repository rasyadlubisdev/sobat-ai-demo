import { useState, useCallback } from 'react';
import { ImageGenerationRequest, GeneratedImage } from '@/lib/types/image-generation';

interface UseImageGenerationReturn {
  isGenerating: boolean;
  generatedImages: GeneratedImage[];
  error: string | null;
  generateImage: (request: ImageGenerationRequest, files?: File[]) => Promise<void>;
  clearError: () => void;
}

export const useImageGeneration = (): UseImageGenerationReturn => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const generateImage = useCallback(async (
    request: ImageGenerationRequest,
    files?: File[]
  ) => {
    setIsGenerating(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('prompt', request.prompt);
      formData.append('tone', request.tone);
      formData.append('dimensions', JSON.stringify(request.dimensions));
      
      if (request.templateId) {
        formData.append('templateId', request.templateId);
      }

      if (files && files.length > 0) {
        files.forEach((file, index) => {
          formData.append(`image_${index}`, file);
        });
      }

      const response = await fetch('/api/generate-image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.details || errorData.error || `HTTP ${response.status}`);
      }

      const result = await response.json();
      
      const newImage: GeneratedImage = {
        id: result.id,
        url: result.url,
        prompt: request.prompt,
        createdAt: new Date(result.createdAt || new Date()),
        dimensions: request.dimensions,
        tone: request.tone,
      };

      setGeneratedImages(prev => [newImage, ...prev]);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate image';
      setError(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isGenerating,
    generatedImages,
    error,
    generateImage,
    clearError,
  };
};