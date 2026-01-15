import { useState, useCallback } from 'react';
import { 
  Play, ThumbsUp, ThumbsDown, Meh, Loader2, Sparkles, AlertCircle, 
  ChevronDown, ChevronUp, Copy, Download, Eye, Minimize2, Maximize2 
} from 'lucide-react';
import { 
  api, 
  type PlaygroundResponse, 
  type CompetencyDetail,
  type PlaygroundCompetency 
} from '../lib/api';

export default function AIPlayground() {
  const [formData, setFormData] = useState({
    inputText: '',
    industry: '',
    jobRole: '',
    organization: '',
    detailCompetency: ''
  });
  const [response, setResponse] = useState<PlaygroundResponse | null>(null);
  const [detailResponse, setDetailResponse] = useState<CompetencyDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [metadata, setMetadata] = useState<any>(null);
  const [detailMetadata, setDetailMetadata] = useState<any>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState({
    rating: '',
    expectedResponse: '',
    comments: ''
  });
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  
  // 🆕 COLLAPSE STATES
  const [competenciesCollapsed, setCompetenciesCollapsed] = useState(false);
  const [detailsCollapsed, setDetailsCollapsed] = useState(false);

  // 🔧 UNIVERSAL SAFE RENDERER
  const renderFieldContent = useCallback((field: any, fallbackLabel?: string) => {
    if (!field) return null;

    if (Array.isArray(field)) {
      return field.map((item: any, i: number) => {
        const label = item.category || item.level || item.method || item.type || fallbackLabel || `Item ${i + 1}`;
        const content = item.behavior || item.description || item.action || item || JSON.stringify(item);
        return (
          <div key={i} className="border-l-4 border-blue-400 pl-3 bg-blue-50 p-3 rounded-r-lg">
            <span className="font-semibold text-blue-800 mr-2">{label}:</span>
            <span className="break-words">{content}</span>
          </div>
        );
      });
    } else if (field && typeof field === 'object') {
      return Object.entries(field).map(([key, value]: [string, any], i: number) => (
        <div key={i} className="border-l-4 border-blue-400 pl-3 bg-blue-50 p-3 rounded-r-lg">
          <span className="font-semibold text-blue-800 mr-2">{key}:</span>
          <span className="break-words">{value}</span>
        </div>
      ));
    } else {
      return <p className="text-gray-800 leading-relaxed">{String(field)}</p>;
    }
  }, []);

  const handleGenerateCompetencies = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.inputText.trim()) return;

    setLoading(true);
    setResponse(null);
    setShowFeedback(false);

    try {
      const result = await api.generateCompetencyList(formData.inputText);
      setResponse(result);
      setMetadata(result.metadata);
      setShowFeedback(true);
      setCompetenciesCollapsed(false); // 🆕 Auto-expand when new data loads
    } catch (error: any) {
      alert(error.message || 'Failed to generate competencies');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateDetail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.detailCompetency.trim() || !formData.industry || !formData.jobRole) {
      alert('Please fill industry, job role, and competency name');
      return;
    }

    setDetailLoading(true);
    setDetailResponse(null);

    try {
      const result = await api.generateCompetencyDetailJWT({
        industry: formData.industry,
        jobRole: formData.jobRole,
        competencyName: formData.detailCompetency,
        organization: formData.organization || undefined
      });
      
      setDetailResponse(result.data);
      setDetailMetadata(result.metadata);
      setDetailsCollapsed(false); // 🆕 Auto-expand when new data loads
    } catch (error: any) {
      alert(error.message || 'Failed to generate competency detail');
    } finally {
      setDetailLoading(false);
    }
  };

  const toggleExpand = (index: number) => {
    const id = index.toString();
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const copyToClipboard = useCallback((data: any) => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
  }, []);

  const downloadJSON = useCallback((data: any, filename: string) => {
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', filename);
    linkElement.click();
  }, []);

  const submitFeedback = async (rating: string) => {
    try {
      await api.submitPlaygroundFeedback({
        prompt: JSON.stringify(formData),
        aiResponse: response,
        userFeedback: rating,
        expectedResponse: feedback.expectedResponse,
        comments: feedback.comments,
        industry: formData.industry,
        organization: formData.organization,
        jobRole: formData.jobRole,
        competencyName: formData.detailCompetency,
        modelUsed: metadata?.model
      });
      alert('Feedback submitted! Thank you for helping improve our AI.');
      setFeedback({ rating: '', expectedResponse: '', comments: '' });
    } catch (error: any) {
      alert(error.message || 'Failed to submit feedback');
    }
  };

  const quickDetail = useCallback((competencyName: string) => {
    setFormData(prev => ({
      ...prev,
      industry: prev.industry || 'Technology',
      jobRole: prev.jobRole || 'Full Stack Developer',
      detailCompetency: competencyName
    }));
  }, []);

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex items-center gap-4 mb-3">
          <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
            <Sparkles className="w-10 h-10" />
          </div>
          <div>
            <h2 className="text-3xl font-black bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
              LFC AI Playground
            </h2>
            <p className="text-blue-100 font-medium">Generate competencies and deep-dive profiles</p>
          </div>
        </div>
      </div>

      {/* Inputs card */}
      <div className="bg-white/80 backdrop-blur-xl border border-gray-200 rounded-2xl p-8 shadow-xl space-y-8">
        <h3 className="text-2xl font-bold text-gray-900 mb-8">AI Competency Generator</h3>

        {/* Quick competency list form */}
        <div className="border-b border-gray-200 pb-8">
          <h4 className="text-xl font-bold text-gray-900 mb-4">Quick Competency List</h4>
          <form onSubmit={handleGenerateCompetencies} className="space-y-6">
            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-3">
                Context, role, or keywords *
              </label>
              <textarea
                value={formData.inputText}
                onChange={(e) => setFormData({ ...formData, inputText: e.target.value })}
                rows={3}
                placeholder='e.g., "Full Stack Developer", "Financial Analyst FP&A", "Leadership competencies"'
                required
                className="w-full px-6 py-4 text-lg border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500 focus:border-blue-500 resize-vertical transition-all duration-300"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="group flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-2xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-2xl hover:shadow-3xl hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg w-full sm:w-auto justify-center"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>Generating Competencies...</span>
                </>
              ) : (
                <>
                  <Play className="w-6 h-6 group-hover:scale-110 transition-transform" />
                  <span>Generate Competency List</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Detailed competency profile form */}
        <div>
          <h4 className="text-xl font-bold text-gray-900 mb-6">Detailed Competency Profile</h4>
          <form onSubmit={handleGenerateDetail} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-3">Industry *</label>
              <input
                type="text"
                value={formData.industry}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                placeholder="e.g., Software Development, Finance"
                required
                className="w-full px-6 py-4 text-lg border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300"
              />
            </div>
            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-3">Job Role *</label>
              <input
                type="text"
                value={formData.jobRole}
                onChange={(e) => setFormData({ ...formData, jobRole: e.target.value })}
                placeholder="e.g., Full Stack Developer, Financial Analyst"
                required
                className="w-full px-6 py-4 text-lg border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300"
              />
            </div>
            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-3">Organization (optional)</label>
              <input
                type="text"
                value={formData.organization}
                onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                placeholder="e.g., TechCorp Inc."
                className="w-full px-6 py-4 text-lg border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-lg font-semibold text-gray-700 mb-3">Competency Name *</label>
              <input
                type="text"
                value={formData.detailCompetency}
                onChange={(e) => setFormData({ ...formData, detailCompetency: e.target.value })}
                placeholder="e.g., Frontend Development, Strategic Thinking"
                required
                className="w-full px-6 py-4 text-lg border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300"
              />
            </div>
            <button
              type="submit"
              disabled={detailLoading || !formData.industry || !formData.jobRole || !formData.detailCompetency}
              className="md:col-span-2 group flex items-center gap-3 px-8 py-5 bg-gradient-to-r from-indigo-600 to-purple-700 text-white rounded-2xl hover:from-indigo-700 hover:to-purple-800 transition-all duration-300 shadow-2xl hover:shadow-3xl hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg w-full justify-center"
            >
              {detailLoading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>Generating Detailed Profile...</span>
                </>
              ) : (
                <>
                  <Play className="w-6 h-6 group-hover:scale-110 transition-transform" />
                  <span>Generate Detailed Competency Profile</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* 🆕 COLLAPSIBLE Competencies list */}
      {response?.data?.competencies && response.data.competencies.length > 0 && (
        <div className="space-y-4">
          {/* Collapsible Header */}
          <div className={`bg-gradient-to-r from-emerald-500 to-green-600 text-white p-6 rounded-2xl shadow-2xl transition-all duration-300 ${
            competenciesCollapsed ? 'rounded-b-none' : ''
          }`}>
            <div className="flex flex-col sm:flex-row gap-6 items-center justify-between">
              <div className="text-center sm:text-left">
                <div className="text-3xl font-black">{response.data.competencies.length}</div>
                <div className="text-lg font-medium opacity-90">Competencies Generated</div>
                {metadata && (
                  <div className="text-sm opacity-80 mt-1">
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex gap-2">
                  <button
                    onClick={() => copyToClipboard(response.data.competencies)}
                    className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-all backdrop-blur-sm flex items-center gap-2 text-white font-medium"
                    title="Copy to clipboard"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => downloadJSON(response.data.competencies, `competencies_${Date.now()}.json`)}
                    className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-all backdrop-blur-sm flex items-center gap-2 text-white font-medium"
                    title="Download JSON"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
                {/* 🆕 COLLAPSE BUTTON */}
                <button
                  onClick={() => setCompetenciesCollapsed(!competenciesCollapsed)}
                  className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-all backdrop-blur-sm flex items-center gap-2 text-white font-medium group"
                  title={competenciesCollapsed ? "Expand competencies" : "Collapse competencies"}
                >
                  {competenciesCollapsed ? (
                    <Maximize2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  ) : (
                    <Minimize2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Collapsible Content */}
          <div className={`transition-all duration-300 overflow-hidden ${
            competenciesCollapsed ? 'max-h-0 opacity-0 p-0' : 'max-h-[2000px] opacity-100 p-6'
          } bg-white/70 backdrop-blur-xl border border-gray-200 rounded-b-2xl shadow-xl`}>
            <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6 ${competenciesCollapsed ? 'invisible' : ''}`}>
              {response.data.competencies.map((competency: PlaygroundCompetency, index: number) => {
                const isExpanded = expandedItems.has(index.toString());
                return (
                  <div
                    key={index}
                    className="group bg-white/90 backdrop-blur-xl border border-gray-200 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="flex items-start justify-between mb-6">
                      <h4 className="text-2xl font-black text-gray-900 pr-4 flex-1 min-h-[3rem] group-hover:text-blue-600 transition-colors">
                        {competency.Name}
                      </h4>
                      <button
                        onClick={() => toggleExpand(index)}
                        className="p-2 hover:bg-gray-100 rounded-xl transition-all group-hover:scale-110"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-6 h-6 text-gray-600" />
                        ) : (
                          <ChevronDown className="w-6 h-6 text-gray-600" />
                        )}
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 rounded-xl border-l-4 border-blue-500">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-2 h-2 bg-blue-500 rounded-full" />
                          <span className="font-semibold text-blue-900 text-sm uppercase tracking-wide">Description</span>
                        </div>
                        <p className="text-gray-800 font-medium">{competency.Description}</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border-l-4 border-green-500">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-2 h-2 bg-green-500 rounded-full" />
                            <span className="font-semibold text-green-900 text-sm uppercase tracking-wide">Effectively Used</span>
                          </div>
                          <p className="text-gray-800">{competency['Effectively Used']}</p>
                        </div>
                        <div className="bg-gradient-to-r from-orange-50 to-yellow-50 p-4 rounded-xl border-l-4 border-orange-500">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-2 h-2 bg-orange-500 rounded-full" />
                            <span className="font-semibold text-orange-900 text-sm uppercase tracking-wide">Under Used</span>
                          </div>
                          <p className="text-gray-800">{competency['Under Used']}</p>
                        </div>
                        <div className="bg-gradient-to-r from-red-50 to-rose-50 p-4 rounded-xl border-l-4 border-red-500">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-2 h-2 bg-red-500 rounded-full" />
                            <span className="font-semibold text-red-900 text-sm uppercase tracking-wide">Over Used</span>
                          </div>
                          <p className="text-gray-800">{competency['Over Used']}</p>
                        </div>
                        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-xl border-l-4 border-purple-500 md:col-span-2">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-2 h-2 bg-purple-500 rounded-full" />
                            <span className="font-semibold text-purple-900 text-sm uppercase tracking-wide">Development Actions</span>
                          </div>
                          <p className="text-gray-800 font-medium">{competency['Development Actions']}</p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-gray-200">
                        <button
                          onClick={() => quickDetail(competency.Name)}
                          className="w-full flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold py-3 px-4 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-all border border-indigo-200 hover:shadow-md"
                        >
                          <Eye className="w-4 h-4" />
                          View Detailed Profile
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 🆕 COLLAPSIBLE Detailed competency section */}
      {detailResponse && (
        <div className="space-y-4">
          {/* Collapsible Header */}
          <div className={`bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6 rounded-2xl shadow-2xl transition-all duration-300 ${
            detailsCollapsed ? 'rounded-b-none' : ''
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h3 className="text-2xl font-bold">Detailed Profile: {formData.detailCompetency}</h3>
                {detailMetadata && (
                  <div className="text-white/80 text-sm opacity-90 bg-black/20 px-3 py-1 rounded-full">
                    {detailMetadata.missingKeys?.length > 0 && (
                      <span className="ml-2 bg-yellow-300/50 px-2 py-1 rounded text-xs font-medium">
                        ⚠️ {detailMetadata.missingKeys.length} partial fields
                      </span>
                    )}
                  </div>
                )}
              </div>
              
              {/* 🆕 COLLAPSE BUTTON */}
              <button
                onClick={() => setDetailsCollapsed(!detailsCollapsed)}
                className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-all backdrop-blur-sm flex items-center gap-2 text-white font-medium group"
                title={detailsCollapsed ? "Expand details" : "Collapse details"}
              >
                {detailsCollapsed ? (
                  <Maximize2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                ) : (
                  <Minimize2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                )}
              </button>
            </div>
            {!detailsCollapsed && detailResponse.summary && (
              <p className="text-white/90 text-lg mt-3">{detailResponse.summary}</p>
            )}
          </div>

          {/* Collapsible Content */}
          <div className={`transition-all duration-500 overflow-hidden ${
            detailsCollapsed ? 'max-h-0 opacity-0 p-0' : 'max-h-[3000px] opacity-100 p-6'
          } bg-white/70 backdrop-blur-xl border border-gray-200 rounded-b-2xl shadow-xl`}>
            <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6 ${detailsCollapsed ? 'invisible' : ''}`}>
              {/* Behavior Indicators */}
              {detailResponse.behaviorIndicators && (
                <div className="bg-white/90 rounded-2xl border border-gray-200 p-6 shadow-md">
                  <h4 className="text-xl font-bold mb-4 text-gray-900 flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full" />
                    Behavior Indicators
                  </h4>
                  <div className="space-y-2 text-gray-800 text-sm max-h-80 overflow-y-auto">
                    {renderFieldContent(detailResponse.behaviorIndicators, 'Indicator')}
                  </div>
                </div>
              )}

              {/* Proficiency Levels */}
              {detailResponse.proficiencyLevels && (
                <div className="bg-white/90 rounded-2xl border border-gray-200 p-6 shadow-md">
                  <h4 className="text-xl font-bold mb-4 text-gray-900 flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                    Proficiency Levels
                  </h4>
                  <div className="space-y-3 text-gray-800 text-sm max-h-80 overflow-y-auto">
                    {renderFieldContent(detailResponse.proficiencyLevels, 'Level')}
                  </div>
                </div>
              )}

              {/* Development Actions */}
              {detailResponse.developmentActions && (
                <div className="bg-white/90 rounded-2xl border border-gray-200 p-6 shadow-md">
                  <h4 className="text-xl font-bold mb-4 text-gray-900 flex items-center gap-2">
                    <span className="w-2 h-2 bg-purple-500 rounded-full" />
                    Development Actions
                  </h4>
                  <div className="space-y-2 text-gray-800 text-sm max-h-80 overflow-y-auto">
                    {renderFieldContent(detailResponse.developmentActions, 'Action')}
                  </div>
                </div>
              )}

              {/* Risks */}
              <div className="lg:col-span-2 space-y-4">
                {detailResponse.risksIfMissing && (
                  <div className="bg-white/90 rounded-2xl border border-red-200 p-6 shadow-md">
                    <h4 className="text-xl font-bold mb-3 text-red-700 flex items-center gap-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full" />
                      Risks If Missing
                    </h4>
                    <div className="text-sm text-gray-800 leading-relaxed max-h-48 overflow-y-auto">
                      {renderFieldContent(detailResponse.risksIfMissing)}
                    </div>
                  </div>
                )}
                
                {detailResponse.risksIfOverused && (
                  <div className="bg-white/90 rounded-2xl border border-orange-200 p-6 shadow-md">
                    <h4 className="text-xl font-bold mb-3 text-orange-700 flex items-center gap-2">
                      <span className="w-2 h-2 bg-orange-500 rounded-full" />
                      Risks If Overused
                    </h4>
                    <div className="text-sm text-gray-800 leading-relaxed max-h-48 overflow-y-auto">
                      {renderFieldContent(detailResponse.risksIfOverused)}
                    </div>
                  </div>
                )}
              </div>

              {/* Measurement Methods */}
              {detailResponse.measurementMethods && (
                <div className="lg:col-span-2 bg-white/90 rounded-2xl border border-teal-200 p-6 shadow-md">
                  <h4 className="text-xl font-bold mb-4 text-teal-700 flex items-center gap-2">
                    <span className="w-2 h-2 bg-teal-500 rounded-full" />
                    Measurement Methods
                  </h4>
                  <div className="space-y-2 text-sm text-gray-800 max-h-80 overflow-y-auto">
                    {renderFieldContent(detailResponse.measurementMethods, 'Method')}
                  </div>
                </div>
              )}

              {/* Common Misconceptions */}
              {detailResponse.commonMisconceptions && (
                <div className="lg:col-span-2 bg-white/90 rounded-2xl border border-yellow-200 p-6 shadow-md">
                  <h4 className="text-xl font-bold mb-4 text-yellow-800 flex items-center gap-2">
                    <span className="w-2 h-2 bg-yellow-500 rounded-full" />
                    Common Misconceptions
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-800 max-h-80 overflow-y-auto">
                    {renderFieldContent(detailResponse.commonMisconceptions)}
                  </div>
                </div>
              )}

              {/* Detail Actions */}
              <div className="lg:col-span-2 bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 p-6 rounded-2xl">
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={() => copyToClipboard(detailResponse)}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all font-semibold shadow-md hover:shadow-lg"
                  >
                    <Copy className="w-4 h-4" />
                    Copy Detailed Profile
                  </button>
                  <button
                    onClick={() => downloadJSON(detailResponse, `competency_${formData.detailCompetency.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.json`)}
                    className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-all font-semibold shadow-md hover:shadow-lg"
                  >
                    <Download className="w-4 h-4" />
                    Download JSON
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Feedback */}
      {showFeedback && response && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-8 backdrop-blur-sm">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            How helpful was this competency list?
          </h3>
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <button
              onClick={() => submitFeedback('accurate')}
              className="flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl flex-1 sm:flex-none font-semibold text-lg"
            >
              <ThumbsUp className="w-6 h-6" />
              Very Helpful
            </button>
            <button
              onClick={() => submitFeedback('partially_accurate')}
              className="flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-xl hover:from-orange-600 hover:to-amber-700 transition-all shadow-lg hover:shadow-xl flex-1 sm:flex-none font-semibold text-lg"
            >
              <Meh className="w-6 h-6" />
              Partially Helpful
            </button>
            <button
              onClick={() => submitFeedback('inaccurate')}
              className="flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl hover:from-red-600 hover:to-rose-700 transition-all shadow-lg hover:shadow-xl flex-1 sm:flex-none font-semibold text-lg"
            >
              <ThumbsDown className="w-6 h-6" />
              Not Helpful
            </button>
          </div>
        </div>
      )}

      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-2xl p-6 backdrop-blur-sm">
        <div className="flex items-start gap-4">
          <AlertCircle className="w-8 h-8 text-yellow-600 flex-shrink-0 mt-1" />
          <div>
            <p className="font-bold text-xl text-yellow-900 mb-2">Your Feedback Powers AI Improvement</p>
            <p className="text-lg text-yellow-800 leading-relaxed">
              Help us train better competency models by rating accuracy and sharing suggestions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
