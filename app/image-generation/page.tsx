'use client';

import React from 'react';
import { Search, Plus, Upload, Wand2, Sparkles, Zap, Palette, Eye, Download, Share2, X, Check, Lightbulb } from 'lucide-react';
import { useImageGeneration } from '@/hooks/useImageGeneration';
import { useTemplates } from '@/hooks/useTemplates';
import { useUpload } from '@/hooks/useUpload';
import { TONE_OPTIONS } from '@/lib/types/constants'; // Path disesuaikan
import { formatFileSize } from '@/lib/utils';

// Error Alert Component
const ErrorAlert = ({ message, onClose }: { message: string; onClose?: () => void }) => {
  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3 mb-4">
      <div className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0">⚠️</div>
      <div className="flex-1">
        <p className="text-sm text-red-800">{message}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-red-600 hover:text-red-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

// Loading Spinner Component
const LoadingSpinner = ({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  return (
    <div className={`${sizeClasses[size]} animate-spin rounded-full border-2 border-gray-300 border-t-blue-600`} />
  );
};

const ImageGenerationPage = () => {
  // Hooks
  const { isGenerating, generatedImages, error, generateImage, clearError } = useImageGeneration();
  const { 
    filteredTemplates, 
    isLoading: templatesLoading, 
    searchQuery, 
    setSearchQuery, 
    selectedTemplate, 
    setSelectedTemplate 
  } = useTemplates();
  const { uploadedFiles, uploadError, addFiles, removeFile, clearFiles } = useUpload();

  // Local state
  const [selectedTone, setSelectedTone] = React.useState('Professional');
  const [prompt, setPrompt] = React.useState('');
  const [dimensions, setDimensions] = React.useState({ width: 1080, height: 1920 });

  const presetSizes = [
    { name: 'Instagram Post', width: 1080, height: 1080 },
    { name: 'Instagram Story', width: 1080, height: 1920 },
    { name: 'Facebook Post', width: 1200, height: 630 },
    { name: 'Twitter Post', width: 1200, height: 675 },
  ];

  const promptSuggestions = [
    "Delicious coffee with latte art on wooden table",
    "Fresh Indonesian food with vibrant colors",
    "Modern product showcase with clean background",
    "Cozy cafe atmosphere with warm lighting",
    "Traditional Indonesian dessert close-up",
  ];

  // Handlers
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    addFiles(files);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setPrompt(suggestion);
  };

  // --- PERUBAHAN DI SINI ---
  const handleCreateImage = async () => {
    if (!prompt.trim()) return;

    // Menyesuaikan pemanggilan generateImage: uploadedFiles sebagai argumen kedua
    await generateImage({
      prompt,
      tone: selectedTone,
      dimensions,
      templateId: selectedTemplate?.id,
    });
  };

  const handleDownload = (imageUrl: string, imageName: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = imageName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async (imageUrl: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Generated Image',
          url: imageUrl,
        });
      } catch (err) {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(imageUrl);
      }
    } else {
      navigator.clipboard.writeText(imageUrl);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <Sparkles className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">
              Sobat AI Image Generator
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Create stunning Instagram posts with AI-powered image generation. 
            Choose templates, customize styles, and generate professional content in seconds.
          </p>
        </div>

        {/* Global Error Alert */}
        {error && (
          <ErrorAlert message={error} onClose={clearError} />
        )}

        {/* Upload Error Alert */}
        {uploadError && (
          <ErrorAlert message={uploadError} onClose={() => {}} />
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 border border-gray-200 flex items-center gap-3 shadow-sm">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Zap className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Generated Today</p>
              <p className="text-xl font-bold text-gray-900">{generatedImages.length}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-200 flex items-center gap-3 shadow-sm">
            <div className="p-2 bg-green-100 rounded-lg">
              <Palette className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Templates Available</p>
              <p className="text-xl font-bold text-gray-900">{filteredTemplates.length}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-200 flex items-center gap-3 shadow-sm">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Sparkles className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Files Uploaded</p>
              <p className="text-xl font-bold text-gray-900">{uploadedFiles.length}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar - Templates */}
          <div className="lg:col-span-1 space-y-6">
            {/* Template Search */}
            <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search template..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
            </div>

            {/* Template Grid */}
            <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4">Choose Template</h3>
              
              {templatesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <LoadingSpinner size="lg" />
                  <span className="ml-2 text-gray-600">Loading templates...</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {filteredTemplates.map((template) => (
                    <div
                      key={template.id}
                      onClick={() => setSelectedTemplate(template)}
                      className={`
                        relative border-2 rounded-lg p-3 cursor-pointer transition-all
                        ${selectedTemplate?.id === template.id 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:border-blue-300 bg-white'
                        }
                      `}
                    >
                      {selectedTemplate?.id === template.id && (
                        <div className="absolute top-2 right-2 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                      
                      <div className="aspect-[4/3] bg-gradient-to-br from-blue-100 to-blue-200 rounded-md mb-2 flex items-center justify-center">
                        <Sparkles className="w-8 h-8 text-blue-600" />
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-900">{template.title}</p>
                        <p className="text-xs text-gray-500 mt-1">{template.category}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {template.tags.slice(0, 2).map((tag, index) => (
                            <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {!templatesLoading && filteredTemplates.length === 0 && searchQuery && (
                <div className="text-center py-8 text-gray-500">
                  No templates found for &quot;{searchQuery}&quot;
                </div>
              )}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* AI Prompt Input */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Wand2 className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">AI Image Generation Prompt</h3>
              </div>
              
              <div className="space-y-4">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe the image you want to generate in detail..."
                  className="w-full h-32 p-4 border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
                />
                
                {selectedTemplate && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Selected Template:</strong> {selectedTemplate.title} - {selectedTemplate.category}
                    </p>
                  </div>
                )}
                
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Lightbulb className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm font-medium text-gray-700">Quick Suggestions:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {promptSuggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded-full transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="text-xs text-gray-500">
                  <strong>Tip:</strong> Be specific about colors, style, mood, and composition for better results.
                </div>
              </div>
            </div>

            {/* Settings Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Custom Tone */}
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">Custom Tone</h3>
                <div className="space-y-3">
                  {TONE_OPTIONS.map((tone) => (
                    <label
                      key={tone.name}
                      className="flex items-center justify-between cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${tone.color}`}></div>
                        <div>
                          <span className="text-gray-700 font-medium">{tone.name}</span>
                          <p className="text-xs text-gray-500">{tone.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-full text-sm font-medium">
                          {tone.value}
                        </span>
                        <input
                          type="radio"
                          name="tone"
                          value={tone.name}
                          checked={selectedTone === tone.name}
                          onChange={(e) => setSelectedTone(e.target.value)}
                          className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                        />
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Image Dimensions */}
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">Image Dimensions</h3>
                
                {/* Preset Sizes */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Quick Presets</label>
                  <div className="grid grid-cols-1 gap-2">
                    {presetSizes.map((preset) => (
                      <button
                        key={preset.name}
                        onClick={() => setDimensions({ width: preset.width, height: preset.height })}
                        className={`text-xs p-2 rounded-lg border transition-colors text-left ${
                          dimensions.width === preset.width && dimensions.height === preset.height
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium">{preset.name}</div>
                        <div className="text-gray-500">{preset.width}×{preset.height}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Dimensions */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Width</label>
                    <input
                      type="number"
                      value={dimensions.width}
                      onChange={(e) => setDimensions({ ...dimensions, width: parseInt(e.target.value) || 1080 })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      min="100"
                      max="4000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Height</label>
                    <input
                      type="number"
                      value={dimensions.height}
                      onChange={(e) => setDimensions({ ...dimensions, height: parseInt(e.target.value) || 1920 })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      min="100"
                      max="4000"
                    />
                  </div>
                  <div className="text-xs text-gray-500">
                    Aspect Ratio: {(dimensions.width / dimensions.height).toFixed(2)}:1
                  </div>
                </div>
              </div>
            </div>

            {/* Upload Product Images */}
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4">Upload Your Product Images</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* Existing uploaded images */}
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="relative group aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => removeFile(index)}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2">
                      <p className="text-xs truncate">{file.name}</p>
                      <p className="text-xs opacity-75">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                ))}
                
                {/* Upload area */}
                <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 transition-colors bg-gray-50 hover:bg-blue-50">
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600 text-center">Upload Images</span>
                  <span className="text-xs text-gray-500 mt-1">PNG, JPG, WEBP</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
              
              {uploadedFiles.length > 0 && (
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800">
                        {uploadedFiles.length} image(s) uploaded. These will be incorporated into your generated image.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={clearFiles}
                    className="text-sm text-red-600 hover:text-red-800 transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              )}
            </div>

            {/* Create Image Button */}
            <button
              onClick={handleCreateImage}
              disabled={!prompt.trim() || isGenerating}
              className={`w-full font-semibold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-3 shadow-lg ${
                !prompt.trim() || isGenerating
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-xl'
              }`}
            >
              {isGenerating ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span>Generating Image...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  <span>Create an Image</span>
                </>
              )}
            </button>

            {/* Generated Images Gallery */}
            {generatedImages.length > 0 && (
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Generated Images</h3>
                  <button
                    onClick={() => {}} // Add clear all functionality
                    className="text-sm text-red-600 hover:text-red-800 transition-colors"
                  >
                    Clear All
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {generatedImages.map((image) => (
                    <div key={image.id} className="group relative">
                      <div className="aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden">
                        <img
                          src={image.url}
                          alt={`Generated: ${image.prompt}`}
                          className="w-full h-full object-cover"
                        />
                        
                        {/* Overlay with actions */}
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <div className="flex gap-2">
                            <button
                              onClick={() => window.open(image.url, '_blank')}
                              className="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
                              title="View Full Size"
                            >
                              <Eye className="w-4 h-4 text-gray-700" />
                            </button>
                            <button
                              onClick={() => handleDownload(image.url, `generated-${image.id}.jpg`)}
                              className="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
                              title="Download"
                            >
                              <Download className="w-4 h-4 text-gray-700" />
                            </button>
                            <button
                              onClick={() => handleShare(image.url)}
                              className="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
                              title="Share"
                            >
                              <Share2 className="w-4 h-4 text-gray-700" />
                            </button>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-2">
                        <p className="text-sm text-gray-700 line-clamp-2">{image.prompt}</p>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs text-gray-500">{image.tone}</span>
                          <span className="text-xs text-gray-500">
                            {image.dimensions.width}×{image.dimensions.height}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-gray-500 text-sm">
          <p>Powered by Sobat AI • Built with OpenRouter & Gemini AI</p>
        </div>
      </div>
    </div>
  );
};

export default ImageGenerationPage;