import { useState, useEffect } from 'react';
import { Users, Plus, Eye } from 'lucide-react';
import { getIDPs, type IDP } from '../services/idpService';

interface IDPListProps {
  type: 'job_role_sort' | 'individual_sort';
  onView: (idp: IDP) => void;
  onAdd: () => void;
  refreshTrigger: number;
}

export default function IDPList({ type, onView, onAdd, refreshTrigger }: IDPListProps) {
  const [idps, setIdps] = useState<IDP[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadIDPs();
  }, [type, refreshTrigger]);

  const loadIDPs = async () => {
    try {
      setLoading(true);
      const data = await getIDPs(type);
      setIdps(data);
    } catch (err) {
      console.error('Failed to load IDPs:', err);
    } finally {
      setLoading(false);
    }
  };

  const title = type === 'job_role_sort' ? 'Job Role Sort IDPs' : 'Individual Sort IDPs';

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
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        <button
          onClick={onAdd}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create IDP
        </button>
      </div>

      {idps.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">No IDPs yet</p>
          <button
            onClick={onAdd}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Your First IDP
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {idps.map((idp) => (
            <div
              key={idp.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {idp.groupName}
                  </h3>
                  <div className="space-y-1 text-sm text-gray-600">
                    {idp.jobRole && (
                      <p>Role: {idp.jobRole.name}</p>
                    )}
                    {idp.assessmentPeriod && (
                      <p>Period: {idp.assessmentPeriod}</p>
                    )}
                    {idp.location && (
                      <p>Location: {idp.location}</p>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => onView(idp)}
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
