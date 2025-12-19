import { useState, useEffect } from 'react';
import { X, Sparkles, Loader2 } from 'lucide-react';
import {
  generateCompetency,
  createCompetency,
  updateCompetency,
  getCategories,
  type Competency,
  type Category
} from '../services/competencyService';

interface CompetencyFormProps {
  competency?: Competency | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CompetencyForm({ competency, onClose, onSuccess }: CompetencyFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    category_id: '',
    name: '',
    description: '',
    effectively_used: '',
    underused: '',
    overused: '',
    industry: '',
    organization: '',
    job_role: '',
  });
  const [aiRequest, setAiRequest] = useState({
    industry: '',
    organization: '',
    jobRole: '',
    competencyName: '',
  });
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [showAiDialog, setShowAiDialog] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);

  useEffect(() => {
    loadCategories();
    if (competency) {
      setFormData({
        category_id: competency.categoryId || '',
        name: competency.name,
        description: competency.description,
        effectively_used: competency.effectivelyUsed,
        underused: competency.underused,
        overused: competency.overused,
        industry: competency.industry,
        organization: competency.organization || '',
        job_role: competency.jobRole || '',
      });
    }
  }, [competency]);

  const loadCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const handleAiGenerate = async () => {
    if (!aiRequest.industry || !aiRequest.jobRole || !aiRequest.competencyName) {
      alert('Please fill in all required fields: Industry, Job Role, and Competency Name');
      return;
    }

    try {
      setAiLoading(true);
      const result = await generateCompetency(aiRequest);
      setAiResult(result);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to generate competency');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAcceptAi = () => {
    if (aiResult) {
      setFormData({
        ...formData,
        name: aiRequest.competencyName,
        description: aiResult.description,
        effectively_used: aiResult.effectively_used,
        underused: aiResult.underused,
        overused: aiResult.overused,
        industry: aiRequest.industry,
        organization: aiRequest.organization,
        job_role: aiRequest.jobRole,
      });
      setShowAiDialog(false);
      setAiResult(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name) {
      alert('Competency name is required');
      return;
    }

    try {
      setLoading(true);
      if (competency) {
        await updateCompetency(competency.id, {
          categoryId: formData.category_id || null,
          name: formData.name,
          description: formData.description,
          effectivelyUsed: formData.effectively_used,
          underused: formData.underused,
          overused: formData.overused,
          industry: formData.industry,
          organization: formData.organization,
          jobRole: formData.job_role,
        });
      } else {
        await createCompetency({
          ...formData,
          categoryId: formData.category_id || null,
          aiGenerated: !!aiResult,
        });
      }
      onSuccess();
      onClose();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save competency');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">
              {competency ? 'Edit Competency' : 'Create Competency'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {!competency && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <button
                  type="button"
                  onClick={() => setShowAiDialog(true)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all"
                >
                  <Sparkles className="w-5 h-5" />
                  Generate with AI
                </button>
                <p className="text-sm text-blue-700 text-center mt-2">
                  Let AI help you create a comprehensive competency definition
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Competency Name *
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
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-green-700 mb-2">
                Effectively Used
              </label>
              <textarea
                value={formData.effectively_used}
                onChange={(e) => setFormData({ ...formData, effectively_used: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="What does it look like when this competency is used well?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-yellow-700 mb-2">
                Underused
              </label>
              <textarea
                value={formData.underused}
                onChange={(e) => setFormData({ ...formData, underused: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                placeholder="What happens when this competency is not used enough?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-orange-700 mb-2">
                Overused
              </label>
              <textarea
                value={formData.overused}
                onChange={(e) => setFormData({ ...formData, overused: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="What happens when this competency is overused?"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Industry
                </label>
                <input
                  type="text"
                  value={formData.industry}
                  onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Organization
                </label>
                <input
                  type="text"
                  value={formData.organization}
                  onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Job Role
                </label>
                <input
                  type="text"
                  value={formData.job_role}
                  onChange={(e) => setFormData({ ...formData, job_role: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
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
                {loading ? 'Saving...' : competency ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {showAiDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[60]">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-4 flex justify-between items-center rounded-t-lg">
              <div className="flex items-center gap-2">
                <Sparkles className="w-6 h-6" />
                <h3 className="text-xl font-bold">AI Competency Generator</h3>
              </div>
              <button
                onClick={() => {
                  setShowAiDialog(false);
                  setAiResult(null);
                }}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Industry *
                </label>
                <input
                  type="text"
                  value={aiRequest.industry}
                  onChange={(e) => setAiRequest({ ...aiRequest, industry: e.target.value })}
                  placeholder="e.g., Healthcare, Technology, Finance"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Organization (Optional)
                </label>
                <input
                  type="text"
                  value={aiRequest.organization}
                  onChange={(e) => setAiRequest({ ...aiRequest, organization: e.target.value })}
                  placeholder="e.g., Mayo Clinic, Google"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Job Role *
                </label>
                <input
                  type="text"
                  value={aiRequest.jobRole}
                  onChange={(e) => setAiRequest({ ...aiRequest, jobRole: e.target.value })}
                  placeholder="e.g., Project Manager, Nurse Manager"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Competency Name *
                </label>
                <input
                  type="text"
                  value={aiRequest.competencyName}
                  onChange={(e) => setAiRequest({ ...aiRequest, competencyName: e.target.value })}
                  placeholder="e.g., Communication Skills, Leadership"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {aiResult && (
                <div className="mt-6 space-y-4 border-t pt-6">
                  <h4 className="font-semibold text-gray-900">AI Generated Result:</h4>
                  <div className="space-y-3 text-sm">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <span className="font-medium text-gray-700">Description:</span>
                      <p className="text-gray-600 mt-1">{aiResult.description}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <span className="font-medium text-green-700">Effectively Used:</span>
                      <p className="text-gray-600 mt-1">{aiResult.effectively_used}</p>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <span className="font-medium text-yellow-700">Underused:</span>
                      <p className="text-gray-600 mt-1">{aiResult.underused}</p>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <span className="font-medium text-orange-700">Overused:</span>
                      <p className="text-gray-600 mt-1">{aiResult.overused}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAiDialog(false);
                    setAiResult(null);
                  }}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                {aiResult ? (
                  <button
                    type="button"
                    onClick={handleAcceptAi}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Accept & Use
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleAiGenerate}
                    disabled={aiLoading}
                    className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {aiLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        Generate
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
