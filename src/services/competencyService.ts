import { api, getAuthToken } from '../lib/api';

export interface GenerateCompetencyRequest {
  industry: string;
  organization?: string;
  jobRole: string;
  competencyName: string;
}

export interface GenerateCompetencyResponse {
  description: string;
  effectivelyUsed: string;
  underused: string;
  overused: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  createdAt: string;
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
  organization?: string;
  jobRole?: string;
  aiGenerated: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  categories?: Category;
}

export const generateCompetency = async (
  request: GenerateCompetencyRequest
): Promise<GenerateCompetencyResponse> => {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You must be logged in to generate competencies');
  }

  const response = await api.post('/api/competency/generate', request);
  return response.data;
};

export const getCategories = async (): Promise<Category[]> => {
  const response = await api.get('/api/categories');
  return response.data;
};

export const createCategory = async (category: { name: string; description?: string }): Promise<Category> => {
  const response = await api.post('/api/categories', category);
  return response.data;
};

export const getCompetencies = async (categoryId?: string): Promise<Competency[]> => {
  const url = categoryId ? `/api/competencies?categoryId=${categoryId}` : '/api/competencies';
  const response = await api.get(url);
  return response.data;
};

export const getCompetency = async (id: string): Promise<Competency> => {
  const response = await api.get(`/api/competencies/${id}`);
  return response.data;
};

export const createCompetency = async (competency: Partial<Competency>): Promise<Competency> => {
  const response = await api.post('/api/competencies', competency);
  return response.data;
};

export const updateCompetency = async (id: string, updates: Partial<Competency>): Promise<Competency> => {
  const response = await api.patch(`/api/competencies/${id}`, updates);
  return response.data;
};

export const deleteCompetency = async (id: string): Promise<void> => {
  await api.delete(`/api/competencies/${id}`);
};
