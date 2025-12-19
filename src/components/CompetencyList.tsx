import { useState, useEffect } from 'react';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { getCompetencies, deleteCompetency, type Competency } from '../services/competencyService';

interface CompetencyListProps {
  onEdit: (competency: Competency) => void;
  onAdd: () => void;
  refreshTrigger: number;
}

export default function CompetencyList({ onEdit, onAdd, refreshTrigger }: CompetencyListProps) {
  const [competencies, setCompetencies] = useState<Competency[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCompetencies();
  }, [refreshTrigger]);

  const loadCompetencies = async () => {
    try {
      setLoading(true);
      const data = await getCompetencies();
      setCompetencies(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load competencies');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this competency?')) return;

    try {
      await deleteCompetency(id);
      await loadCompetencies();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete competency');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Competencies</h2>
        <button
          onClick={onAdd}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Competency
        </button>
      </div>

      {competencies.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-600 mb-4">No competencies yet</p>
          <button
            onClick={onAdd}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Your First Competency
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {competencies.map((competency) => (
            <div
              key={competency.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {competency.name}
                    </h3>
                    {competency.aiGenerated && (
                      <span className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded-full">
                        AI Generated
                      </span>
                    )}
                  </div>
                  {competency.categories && (
                    <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
                      {competency.categories.name}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onEdit(competency)}
                    className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Pencil className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(competency.id)}
                    className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Description:</span>
                  <p className="text-gray-600 mt-1">{competency.description}</p>
                </div>
                <div>
                  <span className="font-medium text-green-700">Effectively Used:</span>
                  <p className="text-gray-600 mt-1">{competency.effectivelyUsed}</p>
                </div>
                <div>
                  <span className="font-medium text-yellow-700">Underused:</span>
                  <p className="text-gray-600 mt-1">{competency.underused}</p>
                </div>
                <div>
                  <span className="font-medium text-orange-700">Overused:</span>
                  <p className="text-gray-600 mt-1">{competency.overused}</p>
                </div>
              </div>

              {competency.industry && (
                <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
                  <span className="font-medium">Context:</span> {competency.industry}
                  {competency.organization && ` • ${competency.organization}`}
                  {competency.jobRole && ` • ${competency.jobRole}`}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
