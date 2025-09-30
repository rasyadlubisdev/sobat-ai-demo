import { useState, useCallback } from 'react';
import { MAX_FILE_SIZE, ACCEPTED_IMAGE_TYPES } from '@/lib/types/constants';

interface UseUploadReturn {
  uploadedFiles: File[];
  isUploading: boolean;
  uploadError: string | null;
  addFiles: (files: File[]) => void;
  removeFile: (index: number) => void;
  clearFiles: () => void;
}

export const useUpload = (): UseUploadReturn => {
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_FILE_SIZE) {
      return `File ${file.name} is too large. Maximum size is 10MB.`;
    }
    
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      return `File ${file.name} is not a supported image format.`;
    }

    return null;
  };

  const addFiles = useCallback((files: File[]) => {
    setUploadError(null);
    
    const validFiles: File[] = [];
    const errors: string[] = [];

    files.forEach(file => {
      const error = validateFile(file);
      if (error) {
        errors.push(error);
      } else {
        validFiles.push(file);
      }
    });

    if (errors.length > 0) {
      setUploadError(errors.join('\n'));
    }

    if (validFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...validFiles]);
    }
  }, []);

  const removeFile = useCallback((index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  const clearFiles = useCallback(() => {
    setUploadedFiles([]);
    setUploadError(null);
  }, []);

  return {
    uploadedFiles,
    isUploading,
    uploadError,
    addFiles,
    removeFile,
    clearFiles,
  };
};