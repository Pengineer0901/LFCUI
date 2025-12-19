import { useState, useEffect } from 'react';
import { Upload, Trash2, CheckCircle, XCircle, Loader2, Database, Zap, FileText } from 'lucide-react';
import { toast } from 'react-hot-toast';
import {
  getAIConfigurations,
  createAIConfiguration,
  updateAIConfiguration,
  deleteAIConfiguration,
  uploadFineTuningDocument,
  getFineTuningDocuments,
  deleteFineTuningDocument,
  getAIGenerationLogs,
  startFineTuningWithDocuments,
  type AIConfiguration,
  type FineTuningDocument,
  type AIGenerationLog,
} from '../services/aiService';

interface AdminSettingsProps {
  activeTab: 'config' | 'documents' | 'logs';
}

export default function AdminSettings({ activeTab }: AdminSettingsProps) {
  const [configurations, setConfigurations] = useState<AIConfiguration[]>([]);
  const [documents, setDocuments] = useState<FineTuningDocument[]>([]);
  const [logs, setLogs] = useState<AIGenerationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showConfigForm, setShowConfigForm] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [fineTuneLoading, setFineTuneLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const [configForm, setConfigForm] = useState({
    provider: 'openai',
    apiKey: '',
    modelName: 'gpt-4.1-mini',
    temperature: 0.7,
    maxTokens: 400,
    isActive: true,
  });

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'config') {
        const data = await getAIConfigurations();
        setConfigurations(data);
      } else if (activeTab === 'documents') {
        const data = await getFineTuningDocuments();
        setDocuments(data);
      } else if (activeTab === 'logs') {
        const data = await getAIGenerationLogs(50);
        setLogs(data);
      }
    } catch (err) {
      console.error('Failed to load data:', err);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    if (!configForm.apiKey) {
      alert('Please enter your OpenAI API key');
      return;
    }

    if (!configForm.modelName) {
      alert('Please enter a model name');
      return;
    }

    try {
      setSaveLoading(true);
      await createAIConfiguration(configForm);
      alert('Configuration saved successfully! Your OpenAI API key has been validated and stored securely.');
      setShowConfigForm(false);
      setConfigForm({
        provider: 'openai',
        apiKey: '',
        modelName: 'gpt-4',
        temperature: 0.7,
        maxTokens: 1500,
        isActive: true,
      });
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save configuration');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await updateAIConfiguration(id, { isActive: !isActive });
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update configuration');
    }
  };

  const handleDeleteConfig = async (id: string) => {
    if (!confirm('Are you sure you want to delete this configuration?')) return;
    try {
      await deleteAIConfiguration(id);
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete configuration');
    }
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    purpose: 'competency' | 'idp' | 'general' | 'fine-tuning'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadLoading(true);
      await uploadFineTuningDocument(file, purpose);
      alert('Document uploaded successfully!');
      await loadData();
      e.target.value = '';
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to upload document');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleDeleteDocument = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    try {
      await deleteFineTuningDocument(id);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete document');
    }
  };

  const uploadedDocumentsCount = documents.filter((doc) => doc.status === 'uploaded').length;

  const handleFineTune = async () => {
    const uploadedDocs = documents.filter((doc) => doc.status === 'uploaded');

    if (uploadedDocs.length === 0) {
      alert('No documents with "uploaded" status available for fine-tuning');
      return;
    }

    if (!confirm(`Process ${uploadedDocs.length} document(s) for fine-tuning?`)) {
      return;
    }

    try {
      setFineTuneLoading(true);
      setProgress(0);

      // Simulated progress animation
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 95) return prev;
          return prev + Math.random() * 8;
        });
      }, 500);

      const documentIds = uploadedDocs.map((doc: any) => doc._id || (doc as any).id);
      await startFineTuningWithDocuments(documentIds);

      clearInterval(progressInterval);
      
      // Animate to 100%
      setProgress(100);
      toast.success('Fine-tuning preparation completed successfully!');
      await loadData();

      // Keep success state visible briefly
      setTimeout(() => {
        setFineTuneLoading(false);
        setProgress(0);
      }, 1500);
    } catch (err) {
      setFineTuneLoading(false);
      setProgress(0);
      toast.error(err instanceof Error ? err.message : 'Failed to start fine-tuning');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="space-y-6 relative">
      {/* Stunning Full-Screen Progress Overlay */}
      {fineTuneLoading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl border border-white/20 animate-in fade-in zoom-in duration-500">
            <div className="relative w-32 h-32 mx-auto mb-6">
              {/* Background Circle */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  stroke="#E5E7EB"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray="327"
                  className="animate-pulse"
                />
                {/* Progress Circle */}
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  stroke="url(#gradient)"
                  strokeWidth="8"
                  strokeDasharray="327"
                  strokeDashoffset={327 - (progress / 100) * 327}
                  strokeLinecap="round"
                  fill="none"
                  className="transition-all duration-700 ease-out origin-center"
                  strokeLinejoin="round"
                />
                {/* Gradient Definition */}
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366F1" />
                    <stop offset="50%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#EC4899" />
                  </linearGradient>
                </defs>
              </svg>
              
              {/* Percentage Text */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-3xl font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent drop-shadow-lg">
                  {Math.floor(progress)}%
                </div>
              </div>

              {/* Animated Checkmark at 100% */}
              {progress === 100 && (
                <div className="absolute inset-0 flex items-center justify-center animate-bounce">
                  <CheckCircle className="w-20 h-20 text-green-500 drop-shadow-2xl" />
                </div>
              )}
            </div>

            <div className="text-center space-y-4">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Fine-Tuning In Progress
              </h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                Processing {uploadedDocumentsCount} document{uploadedDocumentsCount !== 1 ? 's' : ''}...
              </p>
              <div className="flex items-center justify-center space-x-2 text-sm text-gray-500 animate-pulse">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>This may take a few moments</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <>
          {activeTab === 'config' && (
            <div className="space-y-6">
              {!showConfigForm && (
                <button
                  onClick={() => setShowConfigForm(true)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add AI Configuration
                </button>
              )}

              {showConfigForm && (
                <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">New AI Configuration</h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Provider</label>
                      <select
                        value={configForm.provider}
                        onChange={(e) => setConfigForm({ ...configForm, provider: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="openai">OpenAI</option>
                        <option value="anthropic">Anthropic</option>
                        <option value="azure">Azure OpenAI</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Model Name</label>
                      <input
                        type="text"
                        value={configForm.modelName}
                        onChange={(e) => setConfigForm({ ...configForm, modelName: e.target.value })}
                        placeholder="e.g., gpt-4, gpt-3.5-turbo"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">OpenAI API Key *</label>
                    <input
                      type="password"
                      value={configForm.apiKey}
                      onChange={(e) => setConfigForm({ ...configForm, apiKey: e.target.value })}
                      placeholder="sk-..."
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Your API key will be validated with OpenAI before saving
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Temperature (0-2)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="2"
                        value={configForm.temperature}
                        onChange={(e) =>
                          setConfigForm({ ...configForm, temperature: parseFloat(e.target.value) })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Max Tokens</label>
                      <input
                        type="number"
                        value={configForm.maxTokens}
                        onChange={(e) =>
                          setConfigForm({ ...configForm, maxTokens: parseInt(e.target.value, 10) })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isActive"
                      checked={configForm.isActive}
                      onChange={(e) => setConfigForm({ ...configForm, isActive: e.target.checked })}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
                      Set as active configuration
                    </label>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-blue-800">
                        <p className="font-semibold mb-1">API Key Validation</p>
                        <p>
                          When you click "Save Configuration", a small request is made to validate your API
                          key before storing it securely.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={handleSaveConfig}
                      disabled={saveLoading}
                      className="inline-flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {saveLoading ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Validating API Key...
                        </>
                      ) : (
                        'Save Configuration'
                      )}
                    </button>
                    <button
                      onClick={() => setShowConfigForm(false)}
                      disabled={saveLoading}
                      className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {configurations.map((config) => (
                  <div
                    key={config._id}
                    className="bg-white border border-gray-200 rounded-lg p-6"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {config.provider.toUpperCase()}
                          </h3>
                          {config.isActive && (
                            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                              Active
                            </span>
                          )}
                        </div>
                        <div className="space-y-1 text-sm text-gray-600">
                          <p>Model Name: {config.modelName}</p>
                          <p>Temperature: {config.temperature}</p>
                          <p>Max Tokens: {config.maxTokens}</p>
                          <p className="text-xs text-gray-400">
                            Created: {new Date(config.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleToggleActive(config._id, config.isActive)}
                          className={`p-2 rounded-lg transition-colors ${
                            config.isActive
                              ? 'text-green-600 hover:bg-green-50'
                              : 'text-gray-400 hover:bg-gray-50'
                          }`}
                        >
                          {config.isActive ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : (
                            <XCircle className="w-5 h-5" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteConfig(config._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {configurations.length === 0 && !showConfigForm && (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <Database className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">No AI configurations yet</p>
                  <p className="text-sm text-gray-500 mb-4">
                    Configure your OpenAI API key to enable AI-powered competency generation
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Fine-Tuning Documents</h3>
                  <p className="text-sm text-gray-600">
                    Upload <strong>JSON or CSV</strong> files to train a custom AI model
                  </p>
                </div>
                <button
                  onClick={handleFineTune}
                  disabled={fineTuneLoading || uploadedDocumentsCount === 0}
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {fineTuneLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Zap className="w-5 h-5 mr-2 group-hover:animate-zap" />
                      {uploadedDocumentsCount === 0
                        ? 'No Ready Documents'
                        : `Fine-Tune (${uploadedDocumentsCount})`}
                    </>
                  )}
                </button>
              </div>

              {/* Status Legend */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex flex-wrap gap-4 text-xs">
                  <div className="status-badge uploaded flex items-center gap-1">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    Uploaded (Ready)
                  </div>
                  <div className="status-badge analyzing_dataset flex items-center gap-1">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                    Analyzing
                  </div>
                  <div className="status-badge fine_tuning_ready flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Fine-Tuning Ready
                  </div>
                  <div className="status-badge processing_failed flex items-center gap-1">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    Failed
                  </div>
                </div>
              </div>

              {/* Upload Section */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Upload Training Dataset</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      <strong>JSON or CSV files only</strong> (max 10MB per file)
                    </p>
                  </div>
                  <label className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg disabled:opacity-50">
                    <Upload className="w-5 h-5 mr-2" />
                    <span className="font-medium">Upload Dataset</span>
                    <input
                      type="file"
                      accept=".json,.csv"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'fine-tuning')}
                      disabled={uploadLoading}
                      multiple
                    />
                  </label>
                </div>
              </div>

              {uploadLoading && (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600 mr-2" />
                  <span className="text-gray-600">Processing dataset...</span>
                </div>
              )}

              {/* Documents List */}
              <div className="space-y-3">
                {documents.map((doc: any) => (
                  <div
                    key={doc._id || doc.id}
                    className={`border rounded-lg p-4 transition-all ${
                      doc.status === 'fine_tuning_ready'
                        ? 'border-green-200 bg-green-50/50'
                        : doc.status === 'analyzing_dataset'
                        ? 'border-yellow-200 bg-yellow-50/50 animate-pulse'
                        : doc.status === 'processing_failed'
                        ? 'border-red-200 bg-red-50/50'
                        : 'border-gray-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
                          <div>
                            <h4 className="font-medium text-gray-900 truncate max-w-md">
                              {doc.filename}
                            </h4>
                            <span
                              className={`status-badge ${doc.status} px-3 py-1 text-xs font-medium rounded-full`}
                            >
                              {doc.status
                                .replace(/_/g, ' ')
                                .replace(/\b\w/g, (l: string) => l.toUpperCase())}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                          <span>
                            <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                              {doc.fileType?.toUpperCase()}
                            </span>
                          </span>
                          <span>Size: {formatFileSize(doc.fileSize)}</span>

                          {doc.datasetAnalysis?.rowCount && (
                            <span>
                              Records:{' '}
                              {Number(doc.datasetAnalysis.rowCount).toLocaleString()}
                            </span>
                          )}

                          {doc.datasetAnalysis?.sampleRecords && (
                            <span className="text-green-600 font-medium">
                              Valid: {doc.datasetAnalysis.sampleRecords}
                            </span>
                          )}

                          <span className="text-xs text-gray-400">
                            {doc.createdAt
                              ? new Date(doc.createdAt).toLocaleDateString()
                              : ''}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteDocument(doc._id || doc.id || '')}
                        disabled={doc.status === 'analyzing_dataset'}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title={
                          doc.status === 'analyzing_dataset'
                            ? 'Cannot delete during processing'
                            : 'Delete'
                        }
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Summary Cards */}
              {documents.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {uploadedDocumentsCount}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Ready to Process</div>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {documents.filter((d: any) => d.status === 'fine_tuning_ready').length}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Fine-Tuning Ready</div>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
                    <div className="text-2xl font-bold text-gray-600">{documents.length}</div>
                    <div className="text-sm text-gray-600 mt-1">Total Datasets</div>
                  </div>
                </div>
              )}

              {documents.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-xl font-semibold text-gray-900 mb-2">
                    No datasets uploaded yet
                  </p>
                  <p className="text-gray-600 mb-6">
                    Upload <strong>JSON or CSV</strong> files to start fine-tuning
                  </p>
                </div>
              ) : null}
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="space-y-3">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="bg-white border border-gray-200 rounded-lg p-4"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="inline-block px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded">
                        {log.requestType}
                      </span>
                      {/* <span className="ml-2 text-sm text-gray-600">
                        {log.modelUsed}
                      </span> */}
                    </div>
                    <div className="text-right text-sm text-gray-500">
                      <p>{new Date(log.createdAt).toLocaleString()}</p>
                      <p>
                        {log.tokensUsed} tokens • {log.responseTime}ms
                      </p>
                    </div>
                  </div>
                  <details className="text-sm">
                    <summary className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium">
                      View Details
                    </summary>
                    <div className="mt-3 space-y-2">
                      <div className="bg-gray-50 p-3 rounded">
                        <p className="font-medium text-gray-700 mb-1">Input:</p>
                        <pre className="text-xs text-gray-600 whitespace-pre-wrap">
                          {JSON.stringify(log.inputData, null, 2)}
                        </pre>
                      </div>
                      <div className="bg-gray-50 p-3 rounded">
                        <p className="font-medium text-gray-700 mb-1">Output:</p>
                        <pre className="text-xs text-gray-600 whitespace-pre-wrap">
                          {JSON.stringify(log.outputData, null, 2)}
                        </pre>
                      </div>
                    </div>
                  </details>
                </div>
              ))}

              {logs.length === 0 && (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <Database className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No generation logs yet</p>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
