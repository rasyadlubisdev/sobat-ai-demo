'use client';

import React, { useState } from 'react';

// --- Definisi Tipe ---
type ApiResponse = {
  data: unknown; // Ganti 'unknown' jika Anda belum tahu struktur data yang dikembalikan API.
  status: number;
};

type ApiError = {
  error: string;
};

type TestResult =
  | ({ type: 'health' } & (ApiResponse | ApiError))
  | ({ type: 'generate' } & (ApiResponse | ApiError))
  | null;

export const DebugPanel = () => {
  const [testResult, setTestResult] = useState<TestResult>(null);
  const [isLoading, setIsLoading] = useState(false);

  const testHealthAPI = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/health');
      const data = await response.json();
      setTestResult({ type: 'health', data, status: response.status });
    } catch (error) {
      setTestResult({ type: 'health', error: error instanceof Error ? error.message : 'Unknown error' });
    }
    setIsLoading(false);
  };

  const testGenerateAPI = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: 'Test image generation',
          tone: 'Professional',
          dimensions: { width: 1080, height: 1080 }
        })
      });
      const data = await response.json();
      setTestResult({ type: 'generate', data, status: response.status });
    } catch (error) {
      setTestResult({ type: 'generate', error: error instanceof Error ? error.message : 'Unknown error' });
    }
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-4 right-4 bg-white border border-gray-300 rounded-lg p-4 shadow-lg max-w-md">
      <h3 className="font-bold mb-2">🔧 Debug Panel</h3>
      
      <div className="space-y-2 mb-4">
        <button
          onClick={testHealthAPI}
          disabled={isLoading}
          className="w-full bg-blue-500 text-white px-3 py-1 rounded text-sm"
        >
          Test Health API
        </button>
        
        <button
          onClick={testGenerateAPI}
          disabled={isLoading}
          className="w-full bg-green-500 text-white px-3 py-1 rounded text-sm"
        >
          Test Generate API
        </button>
      </div>

      {isLoading && <p className="text-gray-500">Loading...</p>}
      
      {testResult && (
        <div className="bg-gray-100 p-2 rounded text-xs">
          <pre>{JSON.stringify(testResult, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};