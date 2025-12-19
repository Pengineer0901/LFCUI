import { api } from '../lib/api';

export interface IDP {
  id: string;
  groupName: string;
  assessmentPeriod: string;
  jobRoleId: string;
  location: string;
  userId?: string;
  type: 'job_role_sort' | 'individual_sort';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  jobRole?: {
    id: string;
    name: string;
    location: string;
    assessmentPeriod: string;
  };
}

export const getIDPs = async (type?: 'job_role_sort' | 'individual_sort'): Promise<IDP[]> => {
  const url = type ? `/api/idps?type=${type}` : '/api/idps';
  const response = await api.get(url);
  return response.data;
};

export const getIDP = async (id: string): Promise<IDP> => {
  const response = await api.get(`/api/idps/${id}`);
  return response.data;
};

export const createIDP = async (idp: {
  groupName: string;
  assessmentPeriod: string;
  jobRoleId: string;
  location: string;
  userId?: string;
  type: 'job_role_sort' | 'individual_sort';
}): Promise<IDP> => {
  const response = await api.post('/api/idps', idp);
  return response.data;
};

export const updateIDP = async (
  id: string,
  updates: Partial<{
    groupName: string;
    assessmentPeriod: string;
    location: string;
  }>
): Promise<IDP> => {
  const response = await api.patch(`/api/idps/${id}`, updates);
  return response.data;
};

export const deleteIDP = async (id: string): Promise<void> => {
  await api.delete(`/api/idps/${id}`);
};
