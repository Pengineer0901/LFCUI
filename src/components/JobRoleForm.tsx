import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import {
  createJobRole,
  getJobRoleWithCompetencies,
  addCompetencyToJobRole,
  removeCompetencyFromJobRole,
  updateJobRoleCompetencyImportance,
  type JobRole,
} from '../services/jobRoleService';
import { getCompetencies, getCategories, type Competency, type Category } from '../services/competencyService';

interface JobRoleFormProps {
  jobRole?: JobRole | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function JobRoleForm({ jobRole, onClose, onSuccess }: JobRoleFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    assessment_period: '',
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [competencies, setCompetencies] = useState<Competency[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCompetencies, setSelectedCompetencies] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(false);
  const [currentJobRoleId, setCurrentJobRoleId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [jobRole]);

  const loadData = async () => {
    try {
      const [categoriesData, competenciesData] = await Promise.all([
        getCategories(),
        getCompetencies(),
      ]);
      setCategories(categoriesData);
      setCompetencies(competenciesData);

      if (jobRole) {
        setFormData({
          name: jobRole.name,
          location: jobRole.location,
          assessment_period: jobRole.assessment_period,
        });
        setCurrentJobRoleId(jobRole.id);

        const jobRoleData = await getJobRoleWithCompetencies(jobRole.id);
        const competencyMap = new Map();
        jobRoleData.job_role_competencies?.forEach((jrc: any) => {
          competencyMap.set(jrc.competency_id, jrc.importance);
        });
        setSelectedCompetencies(competencyMap);
      }
    } catch (err) {
      console.error('Failed to load data:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name) {
      alert('Job role name is required');
      return;
    }

    try {
      setLoading(true);
      let jobRoleId = currentJobRoleId;

      if (!jobRoleId) {
        const newJobRole = await createJobRole(formData);
        jobRoleId = newJobRole.id;
        setCurrentJobRoleId(jobRoleId);
      }

      if (jobRoleId && selectedCompetencies.size > 0) {
        const existingCompetencies = jobRole
          ? await getJobRoleWithCompetencies(jobRole.id)
          : { job_role_competencies: [] };

        const existingIds = new Set(
          existingCompetencies.job_role_competencies?.map((jrc: any) => jrc.competency_id) || []
        );

        for (const [competencyId, importance] of selectedCompetencies.entries()) {
          if (!existingIds.has(competencyId)) {
            await addCompetencyToJobRole(jobRoleId, competencyId, importance as any);
          } else {
            await updateJobRoleCompetencyImportance(jobRoleId, competencyId, importance as any);
          }
        }

        for (const jrc of existingCompetencies.job_role_competencies || []) {
          if (!selectedCompetencies.has(jrc.competency_id)) {
            await removeCompetencyFromJobRole(jobRoleId, jrc.competency_id);
          }
        }
      }

      onSuccess();
      onClose();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save job role');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCompetency = (competencyId: string, importance: string) => {
    const newMap = new Map(selectedCompetencies);
    if (newMap.has(competencyId)) {
      if (newMap.get(competencyId) === importance) {
        newMap.delete(competencyId);
      } else {
        newMap.set(competencyId, importance);
      }
    } else {
      newMap.set(competencyId, importance);
    }
    setSelectedCompetencies(newMap);
  };

  const filteredCompetencies = selectedCategory
    ? competencies.filter((c) => c.category_id === selectedCategory)
    : competencies;

  const countByImportance = (importance: string) => {
    return Array.from(selectedCompetencies.values()).filter((i) => i === importance).length;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">
            {jobRole ? 'Edit Job Role' : 'Create Job Role'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Job Role *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assessment Period
              </label>
              <input
                type="text"
                value={formData.assessment_period}
                onChange={(e) => setFormData({ ...formData, assessment_period: e.target.value })}
                placeholder="e.g., Q1 2025"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Competencies</h3>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter by Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg mb-4">
              <div className="flex gap-6 text-sm">
                <div>
                  <span className="font-medium text-green-700">Essential:</span>
                  <span className="ml-2 font-bold">{countByImportance('essential')}</span>
                </div>
                <div>
                  <span className="font-medium text-blue-700">Nice to Have:</span>
                  <span className="ml-2 font-bold">{countByImportance('nice_to_have')}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Not Essential:</span>
                  <span className="ml-2 font-bold">{countByImportance('not_essential')}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredCompetencies.map((competency) => {
                const importance = selectedCompetencies.get(competency.id);
                return (
                  <div
                    key={competency.id}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{competency.name}</h4>
                      {competency.categories && (
                        <span className="text-xs text-gray-500">
                          {competency.categories.name}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleCompetency(competency.id, 'essential')}
                        className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                          importance === 'essential'
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-green-100'
                        }`}
                      >
                        Essential
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleCompetency(competency.id, 'nice_to_have')}
                        className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                          importance === 'nice_to_have'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-blue-100'
                        }`}
                      >
                        Nice to Have
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleCompetency(competency.id, 'not_essential')}
                        className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                          importance === 'not_essential'
                            ? 'bg-gray-600 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        Not Essential
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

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
              {loading ? 'Saving...' : jobRole ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
