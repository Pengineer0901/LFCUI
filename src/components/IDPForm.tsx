import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { createIDP, type IDP } from '../services/idpService';
import { getJobRoles, type JobRole } from '../services/jobRoleService';

interface IDPFormProps {
  type: 'job_role_sort' | 'individual_sort';
  idp?: IDP | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function IDPForm({ type, idp, onClose, onSuccess }: IDPFormProps) {
  const [jobRoles, setJobRoles] = useState<JobRole[]>([]);
  const [formData, setFormData] = useState({
    group_name: '',
    assessment_period: '',
    job_role_id: '',
    location: '',
    user_id: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadJobRoles();
    if (idp) {
      setFormData({
        group_name: idp.groupName,
        assessment_period: idp.assessmentPeriod,
        job_role_id: idp.jobRoleId,
        location: idp.location,
        user_id: idp.userId || '',
      });
    }
  }, [idp]);

  const loadJobRoles = async () => {
    try {
      const data = await getJobRoles();
      setJobRoles(data);
    } catch (err) {
      console.error('Failed to load job roles:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.group_name || !formData.job_role_id) {
      alert('Group name and job role are required');
      return;
    }

    try {
      setLoading(true);
      await createIDP({
        ...formData,
        type,
        user_id: formData.user_id || undefined,
      });
      onSuccess();
      onClose();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create IDP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">
            Create {type === 'job_role_sort' ? 'Job Role Sort' : 'Individual Sort'} IDP
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Group Name *
            </label>
            <input
              type="text"
              value={formData.group_name}
              onChange={(e) => setFormData({ ...formData, group_name: e.target.value })}
              placeholder="e.g., Looking Forward Consulting"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assessment Period *
            </label>
            <input
              type="text"
              value={formData.assessment_period}
              onChange={(e) => setFormData({ ...formData, assessment_period: e.target.value })}
              placeholder="e.g., September 25-27"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Role *
            </label>
            <select
              value={formData.job_role_id}
              onChange={(e) => setFormData({ ...formData, job_role_id: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Select a job role</option>
              {jobRoles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name} {role.location && `- ${role.location}`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g., Malaysia"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {type === 'individual_sort' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                User ID (Optional)
              </label>
              <input
                type="text"
                value={formData.user_id}
                onChange={(e) => setFormData({ ...formData, user_id: e.target.value })}
                placeholder="User identifier"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create IDP'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
