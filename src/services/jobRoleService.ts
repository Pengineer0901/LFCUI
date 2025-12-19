import { api } from '../lib/api';

export interface JobRole {
  id: string;
  name: string;
  location: string;
  assessmentPeriod: string;
  competencies?: JobRoleCompetency[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface JobRoleCompetency {
  id: string;
  jobRoleId: string;
  competencyId: string;
  importance: 'essential' | 'nice_to_have' | 'not_essential';
  competency?: {
    id: string;
    name: string;
    description: string;
  };
}

export const getJobRoles = async (): Promise<JobRole[]> => {
  const response = await api.get('/api/job-roles');
  return response.data;
};

export const getJobRole = async (id: string): Promise<JobRole> => {
  const response = await api.get(`/api/job-roles/${id}`);
  return response.data;
};

export const createJobRole = async (jobRole: {
  name: string;
  location: string;
  assessmentPeriod: string;
  competencies?: Array<{
    competencyId: string;
    importance: 'essential' | 'nice_to_have' | 'not_essential';
  }>;
}): Promise<JobRole> => {
  const response = await api.post('/api/job-roles', jobRole);
  return response.data;
};

export const updateJobRole = async (
  id: string,
  updates: Partial<{
    name: string;
    location: string;
    assessmentPeriod: string;
  }>
): Promise<JobRole> => {
  const response = await api.patch(`/api/job-roles/${id}`, updates);
  return response.data;
};

export const deleteJobRole = async (id: string): Promise<void> => {
  await api.delete(`/api/job-roles/${id}`);
};

export const addCompetencyToJobRole = async (
  jobRoleId: string,
  competencyId: string,
  importance: 'essential' | 'nice_to_have' | 'not_essential'
): Promise<void> => {
  await api.post(`/api/job-roles/${jobRoleId}/competencies`, {
    competencyId,
    importance,
  });
};

export const removeCompetencyFromJobRole = async (
  jobRoleId: string,
  competencyId: string
): Promise<void> => {
  await api.delete(`/api/job-roles/${jobRoleId}/competencies/${competencyId}`);
};

export const updateJobRoleCompetency = async (
  jobRoleId: string,
  competencyId: string,
  importance: 'essential' | 'nice_to_have' | 'not_essential'
): Promise<void> => {
  await api.patch(`/api/job-roles/${jobRoleId}/competencies/${competencyId}`, {
    importance,
  });
};
