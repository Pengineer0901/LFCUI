import { api } from '../lib/api';
import type { AIConfiguration, FineTuningDocument, AIGenerationLog } from '../lib/api';

export type { AIConfiguration, FineTuningDocument, AIGenerationLog };

export const validateOpenAIKey = async (apiKey: string, model: string = 'gpt-3.5-turbo'): Promise<boolean> => {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: 'user', content: 'test' }],
        max_tokens: 5,
      }),
    });

    if (response.status === 401) {
      throw new Error('Invalid API key. Please check your OpenAI API key.');
    }

    if (response.status === 404) {
      throw new Error(`Model '${model}' not found. Please check if you have access to this model.`);
    }

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to validate API key');
    }

    return true;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to connect to OpenAI API. Please check your network connection.');
  }
};

export const getAIConfigurations = async (): Promise<AIConfiguration[]> => {
  const response = await api.get('/api/ai-config');
  return response.data;
};

export const getActiveAIConfiguration = async (): Promise<AIConfiguration | null> => {
  const response = await api.get('/api/ai-config/active');
  return response.data;
};

export const createAIConfiguration = async (config: {
  provider: string;
  apiKey: string;
  modelName: string;
  temperature: number;
  maxTokens: number;
  isActive: boolean;
}): Promise<AIConfiguration> => {
  // if (config.provider === 'openai' && config.apiKey) {
  //   await validateOpenAIKey(config.apiKey, config.modelName);
  // }

  const response = await api.post('/api/ai-config', config);
  return response.data;
};

export const updateAIConfiguration = async (id: string, updates: Partial<{
  provider: string;
  apiKey: string;
  modelName: string;
  temperature: number;
  maxTokens: number;
  isActive: boolean;
}>): Promise<AIConfiguration> => {
  const response = await api.patch(`/api/ai-config/${id}`, updates);
  return response.data;
};

export const deleteAIConfiguration = async (id: string): Promise<void> => {
  await api.delete(`/api/ai-config/${id}`);
};

// aiService.ts
export const getFineTuningDocuments = async (): Promise<FineTuningDocument[]> => {
  const response = await api.get('/api/documents');
  return response.data || [];
};


// No change needed - already perfect
export const startFineTuningWithDocuments = async (documentIds: string[]): Promise<any> => {
  const response = await api.post('/api/documents/fine-tune', { documentIds });
  return response.data;
};


export const uploadFineTuningDocument = async (file: File, purpose: string): Promise<FineTuningDocument> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('purpose', purpose);

  const token = localStorage.getItem('auth_token');
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  const response = await fetch(`${API_URL}/api/documents/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to upload document');
  }

  const data = await response.json();
  return data.data;
};

export const deleteFineTuningDocument = async (id: string): Promise<void> => {
  await api.delete(`/api/documents/${id}`);
};

export const getAIGenerationLogs = async (limit: number = 50): Promise<AIGenerationLog[]> => {
  const response = await api.get(`/api/logs?limit=${limit}`);
  return response.data;
};

export const getAIGenerationLogStats = async () => {
  const response = await api.get('/api/logs/stats');
  return response.data;
};
