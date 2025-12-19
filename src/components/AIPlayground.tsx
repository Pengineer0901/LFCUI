import { useState } from 'react';
import { 
  Play, ThumbsUp, ThumbsDown, Meh, Loader2, Sparkles, AlertCircle, 
  ChevronDown, ChevronUp, Copy, Download 
} from 'lucide-react';
import { api } from '../lib/api';

interface Competency {
  Name: string;
  Description: string;
  'Effectively Used': string;
  'Under Used': string;
  'Over Used': string;
  'Development Actions': string;
}

interface PlaygroundResponse {
  competencies: Competency[];
}

export default function AIPlayground() {
  const [formData, setFormData] = useState({ inputText: '' });
  const [response, setResponse] = useState<PlaygroundResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [metadata, setMetadata] = useState<any>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState({
    rating: '',
    expectedResponse: '',
    comments: ''
  });
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const handleTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResponse(null);
    setShowFeedback(false);

    try {
      const result = await api.post('/api/playground/test', formData);
      setResponse(result.data);
      setMetadata(result.data.metadata);
      setShowFeedback(true);
    } catch (error: any) {
      alert(error.message || 'Failed to generate competencies');
    } finally {
      setLoading(false);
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

  const copyToClipboard = () => {
    if (response) {
      navigator.clipboard.writeText(JSON.stringify(response.competencies, null, 2));
      // Show toast or visual feedback
    }
  };

  const downloadJSON = () => {
    if (response) {
      const dataStr = JSON.stringify(response.competencies, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      const exportFileDefaultName = `competencies_${Date.now()}.json`;
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    }
  };

  const submitFeedback = async (rating: string) => {
    try {
      await api.post('/api/playground/feedback', {
        prompt: JSON.stringify(formData),
        aiResponse: response,
        userFeedback: rating,
        expectedResponse: feedback.expectedResponse,
        comments: feedback.comments,
        ...formData,
        modelUsed: metadata?.model
      });
      alert('Feedback submitted! Thank you for helping improve our AI.');
      setFeedback({ rating: '', expectedResponse: '', comments: '' });
    } catch (error: any) {
      alert(error.message || 'Failed to submit feedback');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex items-center gap-4 mb-3">
          <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
            <Sparkles className="w-10 h-10" />
          </div>
          <div>
            <h2 className="text-3xl font-black bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
              LFC AI Playground
            </h2>
            <p className="text-blue-100 font-medium">Generate 10 competencies instantly</p>
          </div>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-xl border border-gray-200 rounded-2xl p-8 shadow-xl">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Generate Competencies</h3>
        <form onSubmit={handleTest} className="space-y-6">
          <div>
            <label className="block text-lg font-semibold text-gray-700 mb-3">
              Enter your context, role, or keywords *
            </label>
            <textarea
              value={formData.inputText}
              onChange={(e) => setFormData({ ...formData, inputText: e.target.value })}
              rows={4}
              placeholder="e.g., 'Full Stack Developer', 'Financial Analyst FP&A', 'Leadership competencies'..."
              required
              className="w-full px-6 py-5 text-lg border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500 focus:border-blue-500 resize-vertical min-h-[120px] transition-all duration-300"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group flex items-center gap-3 px-8 py-5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-2xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-2xl hover:shadow-3xl hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg w-full sm:w-auto justify-center"
          >
            {loading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin group-hover:animate-spin" />
                <span>Generating  Competencies...</span>
              </>
            ) : (
              <>
                <Play className="w-6 h-6 group-hover:scale-110 transition-transform" />
                <span>Generate  Competencies</span>
              </>
            )}
          </button>
        </form>
      </div>

      {response && response.competencies && (
        <div className="space-y-6">
          {/* Stats Header */}
          <div className="bg-gradient-to-r from-emerald-500 to-green-600 text-white p-6 rounded-2xl shadow-2xl">
            <div className="flex flex-col sm:flex-row gap-6 items-center justify-between">
              <div className="text-center sm:text-left">
                <div className="text-3xl font-black">{response.competencies.length}</div>
                <div className="text-lg font-medium opacity-90">Competencies Generated</div>
              </div>
             
              <div className="flex gap-2">
                <button
                  onClick={copyToClipboard}
                  className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-all backdrop-blur-sm flex items-center gap-2 text-white font-medium"
                  title="Copy to clipboard"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={downloadJSON}
                  className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-all backdrop-blur-sm flex items-center gap-2 text-white font-medium"
                  title="Download JSON"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Competencies Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {response.competencies.map((competency, index) => {
              const isExpanded = expandedItems.has(index.toString());
              return (
                <div key={index} className="group bg-white/70 backdrop-blur-xl border border-gray-200 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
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
                    {/* Description */}
                    <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 rounded-xl border-l-4 border-blue-500">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-2 h-2 bg-blue-500 rounded-full" />
                        <span className="font-semibold text-blue-900 text-sm uppercase tracking-wide">Description</span>
                      </div>
                      <p className="text-gray-800 font-medium">{competency.Description}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Effectively Used */}
                      <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border-l-4 border-green-500">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-2 h-2 bg-green-500 rounded-full" />
                          <span className="font-semibold text-green-900 text-sm uppercase tracking-wide">Effectively Used</span>
                        </div>
                        <p className="text-gray-800">{competency['Effectively Used']}</p>
                      </div>

                      {/* Under Used */}
                      <div className="bg-gradient-to-r from-orange-50 to-yellow-50 p-4 rounded-xl border-l-4 border-orange-500">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-2 h-2 bg-orange-500 rounded-full" />
                          <span className="font-semibold text-orange-900 text-sm uppercase tracking-wide">Under Used</span>
                        </div>
                        <p className="text-gray-800">{competency['Under Used']}</p>
                      </div>

                      {/* Over Used */}
                      <div className="bg-gradient-to-r from-red-50 to-rose-50 p-4 rounded-xl border-l-4 border-red-500">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-2 h-2 bg-red-500 rounded-full" />
                          <span className="font-semibold text-red-900 text-sm uppercase tracking-wide">Over Used</span>
                        </div>
                        <p className="text-gray-800">{competency['Over Used']}</p>
                      </div>

                      {/* Development Actions */}
                      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-xl border-l-4 border-purple-500 md:col-span-2">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-2 h-2 bg-purple-500 rounded-full" />
                          <span className="font-semibold text-purple-900 text-sm uppercase tracking-wide">Development Actions</span>
                        </div>
                        <p className="text-gray-800 font-medium">{competency['Development Actions']}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showFeedback && response && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-8 backdrop-blur-sm">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            How helpful were these competencies?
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
