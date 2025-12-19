import { useState, useEffect } from 'react';
import { Briefcase, Plus, Eye } from 'lucide-react';
import { getJobRoles, type JobRole } from '../services/jobRoleService';

interface JobRoleListProps {
  onView: (jobRole: JobRole) => void;
  onAdd: () => void;
  refreshTrigger: number;
}

export default function JobRoleList({ onView, onAdd, refreshTrigger }: JobRoleListProps) {
  const [jobRoles, setJobRoles] = useState<JobRole[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadJobRoles();
  }, [refreshTrigger]);

  const loadJobRoles = async () => {
    try {
      setLoading(true);
      const data = await getJobRoles();
      setJobRoles(data);
    } catch (err) {
      console.error('Failed to load job roles:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Job Role Sort</h2>
        <button
          onClick={onAdd}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create Job Role
        </button>
      </div>

      {jobRoles.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">No job roles yet</p>
          <button
            onClick={onAdd}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Your First Job Role
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {jobRoles.map((jobRole) => (
            <div
              key={jobRole.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {jobRole.name}
                  </h3>
                  <div className="space-y-1 text-sm text-gray-600">
                    {jobRole.location && (
                      <p>Location: {jobRole.location}</p>
                    )}
                    {jobRole.assessment_period && (
                      <p>Period: {jobRole.assessment_period}</p>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => onView(jobRole)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <Eye className="w-4 h-4" />
                View Details
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
