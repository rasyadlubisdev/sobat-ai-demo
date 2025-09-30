import { NextRequest, NextResponse } from 'next/server';
import { OpenAIImageService } from '@/lib/ai/openai-image';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    const prompt = formData.get('prompt') as string;
    const tone = formData.get('tone') as string;
    const dimensionsStr = formData.get('dimensions') as string;
    const templateIdRaw = formData.get('templateId');
    const templateId = typeof templateIdRaw === 'string' && templateIdRaw.trim() !== '' ? templateIdRaw : undefined;
    
    const uploadedFiles: File[] = [];
    let index = 0;
    while (formData.has(`image_${index}`)) {
      const file = formData.get(`image_${index}`) as File;
      if (file && file.size > 0) {
        uploadedFiles.push(file);
      }
      index++;
    }

    if (!prompt?.trim()) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const MAX_FILE_SIZE = 20 * 1024 * 1024;
    for (const file of uploadedFiles) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `File ${file.name} is too large. Maximum 20MB.` },
          { status: 400 }
        );
      }
    }

    const dimensions = dimensionsStr ? JSON.parse(dimensionsStr) : { width: 1024, height: 1024 };

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    const openAIService = new OpenAIImageService(apiKey);
    const startTime = Date.now();

    const result = await openAIService.generateImage(
      { prompt, tone: tone || 'Professional', dimensions, templateId },
      uploadedFiles.length > 0 ? uploadedFiles : undefined
    );

    const response = {
      id: `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      url: result.imageUrl,
      prompt,
      tone,
      dimensions,
      revisedPrompt: result.revisedPrompt,
      uploadedImagesCount: uploadedFiles.length,
      provider: 'openai-gpt-image-1',
      generationTime: Date.now() - startTime,
      createdAt: new Date().toISOString(),
      status: 'completed'
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { 
        error: 'Image generation failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}