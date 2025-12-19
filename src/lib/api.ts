const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    localStorage.setItem('auth_token', token);
  } else {
    localStorage.removeItem('auth_token');
  }
};

export const getAuthToken = (): string | null => {
  if (authToken) return authToken;
  authToken = localStorage.getItem('auth_token');
  return authToken;
};

const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const token = getAuthToken();
  
  const headers = new Headers({
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  });

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }


  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.message || error.error || 'Request failed');
  }

  return response.json();
};

export const api = {
  get: (url: string) => fetchWithAuth(url, { method: 'GET' }),
  post: (url: string, data: unknown) =>
    fetchWithAuth(url, { method: 'POST', body: JSON.stringify(data) }),
  patch: (url: string, data: unknown) =>
    fetchWithAuth(url, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (url: string) => fetchWithAuth(url, { method: 'DELETE' }),
};

export interface Category {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Competency {
  id: string;
  categoryId: string | null;
  name: string;
  description: string;
  effectivelyUsed: string;
  underused: string;
  overused: string;
  industry: string;
  organization: string | null;
  jobRole: string | null;
  aiGenerated: boolean;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  categories?: Category;
}

export interface JobRole {
  id: string;
  name: string;
  location: string;
  assessmentPeriod: string;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobRoleCompetency {
  id: string;
  jobRoleId: string;
  competencyId: string;
  importance: 'essential' | 'nice_to_have' | 'not_essential';
  createdAt: string;
  competencies?: Competency;
}

export interface IDP {
  id: string;
  groupName: string;
  assessmentPeriod: string;
  jobRoleId: string;
  location: string;
  userId: string | null;
  type: 'job_role_sort' | 'individual_sort';
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  jobRoles?: JobRole;
}

export interface AIConfiguration {
  _id: string;
  provider: string;
  apiKey: string;
  modelName: string;
  temperature: number;
  maxTokens: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FineTuningDocument {
  id?: string;
  _id?: string;
  filename: string;
  filePath: string;
  fileSize: number;
  fileType: string;
  extractedText?: string;
  wordCount?: number;
  purpose: 'competency' | 'idp' | 'general' | 'fine-tuning';
  status: 'uploaded' | 'processing' | 'completed' | 'failed';
  fineTuningJobId?: string;
  fineTuningStatus?: string;
  uploadedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AIGenerationLog {
  id: string;
  requestType: string;
  inputData: Record<string, unknown>;
  outputData: Record<string, unknown>;
  modelUsed: string;
  tokensUsed: number;
  responseTime: number;
  userId: string | null;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    token: string;
  };
}
