import { useState } from 'react';
import { Settings, Sparkles, Database, FileText, Key, LogOut, Loader2, Play, Users, User } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import AdminSettings from './components/AdminSettings';
import APIKeyManagement from './components/APIKeyManagement';
import AIPlayground from './components/AIPlayground';
import UserManagement from './components/UserManagement';
import ProfileSettings from './components/ProfileSettings';

type View = 'playground' | 'config' | 'documents' | 'logs' | 'api-keys' | 'api-docs' | 'users' | 'account';

function AppContent() {
  const { user, logout, loading, isAuthenticated, isAdmin, isTechUser } = useAuth();

  // Temporarily bypass authentication for bolt.new testing
  // TO RE-ENABLE LOGIN: Change bypassAuth to false
  const bypassAuth = false;
  const mockUser = {
    name: 'Demo User',
    email: 'demo@lfc.com',
    role: 'admin'
  };

  const displayUser = bypassAuth ? mockUser : user;
  const displayIsAdmin = bypassAuth ? true : isAdmin;
  const displayIsTechUser = bypassAuth ? true : isTechUser;

  // Set default view based on user role
  const defaultView: View = (displayIsAdmin || displayIsTechUser) ? 'playground' : 'documents';
  const [currentView, setCurrentView] = useState<View>(defaultView);

  if (loading && !bypassAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated && !bypassAuth) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">LFC AI Engine</h1>
                <p className="text-xs text-gray-500">Leadership Systems Integration</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{displayUser?.name || displayUser?.email}</p>
                <p className="text-xs text-gray-500 capitalize">{displayUser?.role?.replace('_', ' ')}</p>
              </div>
              {!bypassAuth && (
                <button
                  onClick={logout}
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm font-medium">Logout</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="border-b border-gray-200 bg-gray-50">
            <nav className="flex">
              {(displayIsAdmin || displayIsTechUser) && (
                <>
                  <button
                    onClick={() => setCurrentView('playground')}
                    className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors border-b-2 ${currentView === 'playground'
                      ? 'border-blue-600 text-blue-600 bg-white'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                  >
                    <Play className="w-5 h-5" />
                    AI Playground
                  </button>

                  <button
                    onClick={() => setCurrentView('documents')}
                    className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors border-b-2 ${currentView === 'documents'
                      ? 'border-blue-600 text-blue-600 bg-white'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                  >
                    <FileText className="w-5 h-5" />
                    Training Documents
                  </button>
                  <button
                    onClick={() => setCurrentView('logs')}
                    className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors border-b-2 ${currentView === 'logs'
                      ? 'border-blue-600 text-blue-600 bg-white'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                  >
                    <Database className="w-5 h-5" />
                    API Logs
                  </button>
                </>
              )}

              <button
                onClick={() => setCurrentView('api-docs')}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors border-b-2 ${currentView === 'api-docs'
                  ? 'border-blue-600 text-blue-600 bg-white'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
              >
                <Sparkles className="w-5 h-5" />
                API Docs
              </button>
              <button
                onClick={() => setCurrentView('api-keys')}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors border-b-2 ${currentView === 'api-keys'
                  ? 'border-blue-600 text-blue-600 bg-white'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
              >
                <Key className="w-5 h-5" />
                API Keys
              </button>

              {displayIsAdmin && (<>
                <button
                  onClick={() => setCurrentView('config')}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors border-b-2 ${currentView === 'config'
                    ? 'border-blue-600 text-blue-600 bg-white'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                >
                  <Settings className="w-5 h-5" />
                  AI Configuration
                </button>
                <button
                  onClick={() => setCurrentView('users')}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors border-b-2 ${currentView === 'users'
                    ? 'border-blue-600 text-blue-600 bg-white'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                >
                  <Users className="w-5 h-5" />
                  Users
                </button>
                <button
                  onClick={() => setCurrentView('account')}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors border-b-2 ${currentView === 'account'
                    ? 'border-blue-600 text-blue-600 bg-white'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                >
                  <User className="w-5 h-5" />
                  Account Settings
                </button>
              </>
              )}
            </nav>
          </div>

          <div className="p-6">
            {currentView === 'playground' ? (
              <AIPlayground />
            ) : currentView === 'users' ? (
              <UserManagement />
            ) : currentView === 'api-keys' ? (
              <APIKeyManagement />
            ) : currentView === 'account' ? (
              <ProfileSettings />
            ) : currentView === 'api-docs' ? (
              <div className="prose max-w-none">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  AI Backend API Documentation
                </h2>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">
                    Integration Overview
                  </h3>
                  <p className="text-blue-800 mb-4">
                    This AI backend provides endpoints for generating competency definitions and IDP recommendations
                    for your existing Leadership Systems platform at <code className="bg-blue-100 px-2 py-1 rounded">my.leadership.systems</code>
                  </p>
                </div>

                <div className="space-y-6">
                  {/* ORIGINAL Competency Generation Endpoint - NOW WITH SCROLLBAR */}
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900">
                        POST /api/playground/competency
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Generate AI-powered competency definitions
                      </p>
                    </div>
                    <div className="p-6 space-y-4">
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Endpoint URL</h4>
                        <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
                          {`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/playground/competency`}
                        </pre>
                      </div>

                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Headers (Bearer Token)</h4>
                        <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
                          {`Authorization: Bearer YOUR_API_KEY
Content-Type: application/json`}
                        </pre>
                      </div>

                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Request Body</h4>
                        <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
                          {`{
 "inputText": "I am a teacher. please give me your advice",
}`}
                        </pre>
                      </div>

                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Response</h4>
                        {/* ✅ ADDED SCROLLBAR: max-h-96 overflow-y-auto */}
                        <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm max-h-96 overflow-y-auto">
                          {`{
    "success": true,
    "data": {
        "competencies": [
            {
                "Name": "Classroom Management",
                "Description": "Maintaining order and discipline in the classroom.",
                "Effectively Used": "Creates a focused, respectful learning environment.",
                "Under Used": "Leads to disruptive classes and reduced learning.",
                "Over Used": "May cause student resentment and stifled creativity.",
                "Development Actions": "Attend workshops on positive discipline techniques."
            },
            {
                "Name": "Subject Knowledge",
                "Description": "Deep understanding of the subject taught.",
                "Effectively Used": "Explains concepts clearly and answers questions confidently.",
                "Under Used": "Students receive inaccurate or incomplete information.",
                "Over Used": "May overwhelm students with excessive detail.",
                "Development Actions": "Engage in continuous professional development courses."
            },
            {
                "Name": "Communication Skills",
                "Description": "Effectively conveying information to students and parents.",
                "Effectively Used": "Ensures clear understanding and active engagement.",
                "Under Used": "Causes confusion and misinterpretation of instructions.",
                "Over Used": "Can lead to over-explaining and student disengagement.",
                "Development Actions": "Practice active listening and clear messaging techniques."
            },
            {
                "Name": "Empathy",
                "Description": "Understanding and sharing students' feelings and perspectives.",
                "Effectively Used": "Builds trust and supports student emotional needs.",
                "Under Used": "Students feel neglected or misunderstood.",
                "Over Used": "May reduce objectivity and classroom discipline.",
                "Development Actions": "Participate in emotional intelligence training sessions."
            },
            {
                "Name": "Assessment Design",
                "Description": "Creating fair and effective evaluations of student learning.",
                "Effectively Used": "Measures student progress accurately and fairly.",
                "Under Used": "Fails to identify learning gaps and strengths.",
                "Over Used": "Over-testing causes student stress and fatigue.",
                "Development Actions": "Learn best practices in formative and summative assessments."
            },
            {
                "Name": "Adaptability",
                "Description": "Adjusting teaching methods to diverse student needs.",
                "Effectively Used": "Engages all learners through varied instructional strategies.",
                "Under Used": "Leaves some students behind or disengaged.",
                "Over Used": "Causes inconsistency and confusion in lesson delivery.",
                "Development Actions": "Experiment with differentiated instruction techniques."
            },
            {
                "Name": "Time Management",
                "Description": "Efficiently organizing lesson plans and classroom activities.",
                "Effectively Used": "Maximizes instructional time and meets curriculum goals.",
                "Under Used": "Results in rushed or incomplete lessons.",
                "Over Used": "May pressure students and reduce learning depth.",
                "Development Actions": "Use planning tools to schedule lessons effectively."
            },
            {
                "Name": "Motivational Skills",
                "Description": "Encouraging and inspiring students to learn actively.",
                "Effectively Used": "Boosts student engagement and enthusiasm.",
                "Under Used": "Leads to passive or disinterested learners.",
                "Over Used": "Can create dependency on external rewards.",
                "Development Actions": "Incorporate intrinsic motivation strategies in teaching."
            },
            {
                "Name": "Collaboration",
                "Description": "Working effectively with colleagues and parents.",
                "Effectively Used": "Enhances student support through teamwork.",
                "Under Used": "Misses opportunities for shared resources and ideas.",
                "Over Used": "May delay decision-making and reduce autonomy.",
                "Development Actions": "Join professional learning communities and parent meetings."
            },
            {
                "Name": "Technology Integration",
                "Description": "Using digital tools to enhance learning experiences.",
                "Effectively Used": "Engages students with interactive and modern resources.",
                "Under Used": "Limits access to diverse learning modalities.",
                "Over Used": "Distracts students and reduces focus on fundamentals.",
                "Development Actions": "Attend training on educational technology applications."
            }
        ]
    },  
}`}
                        </pre>
                      </div>
                    </div>
                  </div>

                  {/* NEW Competency Detail Endpoint */}
                  <div className="border border-indigo-200 bg-indigo-50/50 rounded-lg overflow-hidden">
                    <div className="bg-indigo-100 px-6 py-4 border-b border-indigo-200">
                      <h3 className="text-lg font-semibold text-indigo-900">
                        🆕 POST /api/playground/competency/detail
                      </h3>
                      <p className="text-sm text-indigo-800 mt-1 font-medium">
                        Generate comprehensive competency analysis with proficiency levels
                      </p>
                    </div>
                    <div className="p-6 space-y-4">
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Endpoint URL</h4>
                        <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
                          {`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/playground/competency/detail`}
                        </pre>
                      </div>

                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Headers (Bearer Token)</h4>
                        <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
                          {`Authorization: Bearer YOUR_API_KEY
Content-Type: application/json`}
                        </pre>
                      </div>

                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Request Body</h4>
                        <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
                          {`{
    "industry": "Software industry",
    "jobRole": "Full Stack developer",
    "competencyName": "Frontend development"
}`}
                        </pre>
                      </div>

                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Response</h4>
                        <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm max-h-96 overflow-y-auto">
                          {`{
    "success": true,
    "data": {
        "summary": "Frontend development for a Full Stack developer involves designing and implementing the user interface and user experience of web applications, ensuring responsiveness, accessibility, and seamless interaction.",
        "behaviorIndicators": [
            "Writes clean, maintainable, and efficient HTML, CSS, and JavaScript code.",
            "Implements responsive design to ensure compatibility across devices.",
            "Collaborates with UX/UI designers to translate designs into functional interfaces.",
            "Optimizes frontend performance and load times.",
            "Uses frontend frameworks and libraries effectively (e.g., React, Angular, Vue).",
            "Ensures cross-browser compatibility and accessibility standards are met.",
            "Debugs and resolves frontend issues promptly."
        ],
        "proficiencyLevels": {
            "Beginner": "Understands basic HTML, CSS, and JavaScript; can build simple static web pages.",
            "Intermediate": "Can develop dynamic interfaces using frontend frameworks; understands responsive design and basic optimization.",
            "Advanced": "Expert in multiple frontend technologies; optimizes performance; ensures accessibility and cross-browser compatibility; mentors others.",
            "Expert": "Leads frontend architecture decisions; innovates with new technologies; drives best practices and frontend strategy."
        },
        "developmentActions": [
            "Attend workshops and courses on modern frontend frameworks and tools.",
            "Practice building projects focusing on responsive and accessible design.",
            "Participate in code reviews to learn and share frontend best practices.",
            "Stay updated with the latest frontend trends and browser updates.",
            "Collaborate closely with designers and backend developers to improve integration."
        ],
        "risksIfMissing": [
            "Poor user experience due to unresponsive or inaccessible interfaces.",
            "Increased bugs and maintenance issues in the frontend code.",
            "Slower application performance leading to user dissatisfaction.",
            "Difficulty in integrating frontend with backend services.",
            "Reduced competitiveness of the software product."
        ],
        "risksIfOverused": [
            "Over-engineering frontend solutions leading to unnecessary complexity.",
            "Excessive use of heavy libraries causing performance degradation.",
            "Neglecting backend integration by focusing too much on frontend aesthetics.",
            "Ignoring user feedback by prioritizing frontend trends over usability.",
            "Creating inconsistent user interfaces due to frequent changes."
        ],
        "measurementMethods": [
            "Code quality assessments and peer reviews.",
            "User feedback and usability testing results.",
            "Performance metrics such as load time and responsiveness.",
            "Compliance with accessibility standards (e.g., WCAG).",
            "Successful implementation of design specifications."
        ],
        "commonMisconceptions": [
            "Frontend development is only about making things look good.",
            "Knowledge of HTML and CSS is sufficient without understanding JavaScript frameworks.",
            "Performance optimization is solely a backend concern.",
            "Accessibility is optional and only relevant for a small user base.",
            "Frontend and backend development are completely separate with no overlap."
        ]
    },
}`}
                        </pre>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border border-green-200 bg-green-50 rounded-lg p-6 mt-8">
                  <h3 className="text-lg font-semibold text-green-900 mb-2">
                    Benefits of AI Integration
                  </h3>
                  <ul className="space-y-2 text-sm text-green-800">
                    <li className="flex items-start gap-2">
                      <span className="text-green-600">✓</span>
                      <span>60-70% reduction in time spent creating competency definitions</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-600">✓</span>
                      <span>Consistent, professional language across all competencies</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-600">✓</span>
                      <span>Context-aware descriptions tailored to industry and role</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-600">✓</span>
                      <span>Comprehensive coverage of effectively used, underused, and overused scenarios</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-600">✓</span>
                      <span>Audit trail and usage analytics for compliance and optimization</span>
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              <AdminSettings activeTab={currentView as 'config' | 'documents' | 'logs'} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
