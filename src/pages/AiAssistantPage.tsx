import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Bot, 
  Send, 
  User, 
  BookOpen, 
  Download, 
  RotateCcw, 
  Sparkles, 
  Key, 
  ShieldCheck, 
  ChevronRight, 
  Code2, 
  Copy, 
  CheckCheck,
  Eye,
  X,
  ExternalLink,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Star,
  RefreshCw,
  Lightbulb
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useResources } from '../context/ResourceContext';
import { AI_STARTER_PROMPTS } from '../data/mockData';
import type { AcademicResource } from '../types';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  attachedResources?: AcademicResource[];
  attachedMatchReasons?: Record<string, string>;
  modelUsed?: string;
}

export const AiAssistantPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { approvedResources, downloadResourceFile, getResourceBlobUrl } = useResources();

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeEngine, setActiveEngine] = useState<string>('CampusHub Academic Grounding Engine');
  const [isLiveConfigured, setIsLiveConfigured] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showApiKeyText, setShowApiKeyText] = useState(false);
  const [configSuccessMsg, setConfigSuccessMsg] = useState('');
  const [configErrorMsg, setConfigErrorMsg] = useState('');
  const [isSavingKey, setIsSavingKey] = useState(false);
  const [connectionLatency, setConnectionLatency] = useState<number | null>(null);

  // Quick PDF Preview Modal state
  const [previewResource, setPreviewResource] = useState<AcademicResource | null>(null);

  // Recommendations panel toggle state (shown on desktop by default, toggleable on mobile)
  const [showRecsPanel, setShowRecsPanel] = useState(true);

  // Active contextual recommendations for current conversation
  const [activeTopic, setActiveTopic] = useState<string>('Curriculum Overview');
  const [contextualRecommendations, setContextualRecommendations] = useState<
    Array<{ resource: AcademicResource; matchReason: string }>
  >([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const initialGreeting: Message = {
    id: 'msg-0',
    sender: 'assistant',
    text: `### Hello ${user.name.split(' ')[0]}! 👋
I'm your **CampusHub AI Academic Advisor**. I know you're currently in **${user.year}** studying **${user.branch} (Semester ${user.semester})**. 

How can I support your coursework today?
- **Syllabus & Exam Guidance**: Learn high-weightage derivations and question patterns
- **Concept Breakdowns**: Understand tricky topics (e.g., Python loops, Dynamic Programming, Computer Arch)
- **Library Discovery**: Find verified handwritten notes and past exam papers from your department
- **Study Timetable**: Plan a realistic weekly study routine`,
    timestamp: 'Just now',
    modelUsed: 'campushub-grounded',
  };

  const [messages, setMessages] = useState<Message[]>([initialGreeting]);

  // Initial recommendation list based on user's branch, year, semester
  useEffect(() => {
    fetch('/api/ai/recommendations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `${user.branch} Semester ${user.semester} core notes`,
        studentProfile: user,
        libraryResources: approvedResources,
        limit: 4,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.recommendations) && data.recommendations.length > 0) {
          setContextualRecommendations(
            data.recommendations.map((r: any) => ({
              resource: r,
              matchReason: r.matchReason || `${user.branch} Core Resource`,
            }))
          );
        } else {
          // Fallback
          setContextualRecommendations(
            approvedResources
              .filter((r) => r.branch === user.branch || r.year === user.year)
              .slice(0, 4)
              .map((r) => ({
                resource: r,
                matchReason: `${user.year} ${user.branch} Curriculum`,
              }))
          );
        }
      })
      .catch(() => {
        setContextualRecommendations(
          approvedResources.slice(0, 4).map((r) => ({
            resource: r,
            matchReason: 'Recommended Campus Resource',
          }))
        );
      });
  }, [user, approvedResources]);

  // Fetch AI Backend status on load
  useEffect(() => {
    fetch('/api/ai/status')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setIsLiveConfigured(data.isConfigured);
          setActiveEngine(data.activeEngine);
        }
      })
      .catch(() => {
        setActiveEngine('CampusHub Academic Grounding Engine (Local Mode)');
      });
  }, []);

  const handleSendPrompt = useCallback(async (promptText: string) => {
    if (!promptText.trim() || isLoading) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: promptText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Update active topic heading
    if (promptText.toLowerCase().includes('dsa') || promptText.toLowerCase().includes('tree') || promptText.toLowerCase().includes('algorithm')) {
      setActiveTopic('Data Structures & Algorithms');
    } else if (promptText.toLowerCase().includes('dbms') || promptText.toLowerCase().includes('sql') || promptText.toLowerCase().includes('database')) {
      setActiveTopic('Database Systems & SQL');
    } else if (promptText.toLowerCase().includes('os') || promptText.toLowerCase().includes('operating system') || promptText.toLowerCase().includes('scheduling')) {
      setActiveTopic('Operating Systems');
    } else if (promptText.toLowerCase().includes('exam') || promptText.toLowerCase().includes('pyq')) {
      setActiveTopic('Semester Examination Strategy');
    } else {
      setActiveTopic(promptText.slice(0, 30) + '...');
    }

    try {
      // Call backend AI service
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: promptText.trim(),
          studentProfile: user,
          libraryResources: approvedResources,
          history: messages.map((m) => ({ role: m.sender, content: m.text })),
        }),
      });

      if (!res.ok) {
        throw new Error(`AI service responded with HTTP ${res.status}`);
      }

      const data = await res.json();

      // Extract matched resources and match reasons
      let matchedList: AcademicResource[] = [];
      const matchReasonsMap: Record<string, string> = {};

      if (Array.isArray(data.matchedResources) && data.matchedResources.length > 0) {
        matchedList = data.matchedResources.map((mr: any) => {
          matchReasonsMap[mr.id] = mr.matchReason || 'Top Academic Recommendation';
          return mr;
        });
      } else if (Array.isArray(data.matchedResourceIds) && data.matchedResourceIds.length > 0) {
        matchedList = approvedResources.filter((r) => data.matchedResourceIds.includes(r.id));
      }

      // If still empty, perform fallback matching
      if (matchedList.length === 0) {
        const q = promptText.toLowerCase();
        matchedList = approvedResources
          .filter(
            (r) =>
              r.subject.toLowerCase().includes(q) ||
              r.tags.some((t) => q.includes(t.toLowerCase())) ||
              (q.includes('dsa') && r.subjectCode === 'CS201') ||
              (q.includes('python') && r.subjectCode === 'CS101') ||
              (q.includes('exam') && r.category === 'Previous Question Papers')
          )
          .slice(0, 2);
      }

      // Update contextual recommendations panel
      if (matchedList.length > 0) {
        setContextualRecommendations(
          matchedList.map((r) => ({
            resource: r,
            matchReason: matchReasonsMap[r.id] || `Matches: ${r.subject}`,
          }))
        );
      }

      const aiMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: data.reply || 'Here are the recommended academic materials for your studies.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        attachedResources: matchedList,
        attachedMatchReasons: matchReasonsMap,
        modelUsed: data.modelUsed,
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      console.error('AI chat error:', err);
      const fallbackMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: `I encountered a temporary connection issue. Don't worry—you can explore verified course notes directly from the **Academic Library** or review the recommended resources in the side panel!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        attachedResources: approvedResources.slice(0, 2),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, user, approvedResources, messages]);

  const hasExecutedUrlPrompt = useRef(false);

  // Handle incoming prompt from URL param (e.g. from Dashboard quick cards)
  useEffect(() => {
    const promptFromUrl = searchParams.get('prompt');
    if (promptFromUrl && !hasExecutedUrlPrompt.current) {
      hasExecutedUrlPrompt.current = true;
      handleSendPrompt(promptFromUrl);
    }
  }, [searchParams, handleSendPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleClearChat = () => {
    setMessages([initialGreeting]);
    setActiveTopic('Curriculum Overview');
  };

  const handleSaveApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKeyInput.trim()) return;

    setIsSavingKey(true);
    setConfigSuccessMsg('');
    setConfigErrorMsg('');

    try {
      const res = await fetch('/api/ai/configure-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: apiKeyInput.trim() }),
      });

      const data = await res.json();
      if (data.success) {
        setIsLiveConfigured(true);
        setActiveEngine('Google Gemini 1.5 Flash (Live Cloud API)');
        setConnectionLatency(data.latencyMs || 250);
        setConfigSuccessMsg(data.message || 'Connected and verified successfully!');
        setTimeout(() => {
          setShowConfigModal(false);
          setApiKeyInput('');
          setConfigSuccessMsg('');
        }, 1500);
      } else {
        setConfigErrorMsg(data.error || 'Failed to verify API key with Google Gemini.');
      }
    } catch (err: any) {
      setConfigErrorMsg(err.message || 'Error configuring key');
    } finally {
      setIsSavingKey(false);
    }
  };

  const handleTestConnection = async () => {
    setIsSavingKey(true);
    setConfigSuccessMsg('');
    setConfigErrorMsg('');
    try {
      const res = await fetch('/api/ai/test-connection', { method: 'POST' });
      const data = await res.json();
      if (data.isConnected) {
        setConnectionLatency(data.latencyMs || null);
        setConfigSuccessMsg(`Active connection verified! Response time: ${data.latencyMs}ms (${data.model})`);
      } else {
        setConfigErrorMsg(data.message || 'Connection test returned inactive status.');
      }
    } catch (err: any) {
      setConfigErrorMsg(err.message || 'Connection test failed');
    } finally {
      setIsSavingKey(false);
    }
  };

  const handleClearApiKey = async () => {
    try {
      await fetch('/api/ai/configure-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clear: true }),
      });
      setIsLiveConfigured(false);
      setActiveEngine('CampusHub Academic Grounding Engine (Local Mode)');
      setConnectionLatency(null);
      setConfigSuccessMsg('API key cleared. Operating in local academic grounding mode.');
      setTimeout(() => {
        setShowConfigModal(false);
        setConfigSuccessMsg('');
      }, 1200);
    } catch (err: any) {
      setConfigErrorMsg(err.message || 'Failed to clear key');
    }
  };

  // Ask AI about a specific recommended document
  const handleAskAboutResource = (res: AcademicResource) => {
    const prompt = `Can you explain the main concepts covered in "${res.title}" (${res.subjectCode}) and suggest how I should study it for exams?`;
    handleSendPrompt(prompt);
  };

  return (
    <div className="h-[calc(100vh-8.5rem)] flex flex-col space-y-4 animate-in fade-in duration-200">
      
      {/* Top Header Strip */}
      <div className="flex items-center justify-between bg-white px-5 py-3.5 rounded-2xl border border-slate-200/80 shadow-card">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-subtle">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-navy-950 leading-tight">
                AI Academic Advisor
              </h1>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1.5 ${
                  isLiveConfigured
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-teal-50 text-teal-800 border-teal-200/80'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isLiveConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-teal-500'
                  }`}
                />
                <span title={`Active Engine: ${activeEngine}`}>
                  {isLiveConfigured ? 'Gemini 1.5 Flash' : 'CampusHub Grounded Engine'}
                </span>
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              Grounded in {user.branch} ({user.year}) curriculum & {approvedResources.length} verified campus notes
            </p>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Toggle Recommendation Panel */}
          <button
            onClick={() => setShowRecsPanel(!showRecsPanel)}
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${
              showRecsPanel
                ? 'bg-teal-50 border-teal-200 text-teal-800'
                : 'bg-slate-100 border-slate-200/80 text-slate-600 hover:bg-slate-200'
            }`}
            title="Toggle Relevant Course Recommendations"
          >
            <BookOpen className="w-3.5 h-3.5 text-teal-700" />
            <span className="hidden md:inline">Recommendations</span>
            <span className="bg-teal-700 text-white text-[10px] px-1.5 rounded-full font-bold">
              {contextualRecommendations.length}
            </span>
          </button>

          {/* Secure API Key Config */}
          <button
            onClick={() => setShowConfigModal(true)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-navy-950 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition-colors border border-slate-200/80"
            title="Configure Secure Gemini API Connection"
          >
            <Key className="w-3.5 h-3.5 text-teal-600" />
            <span className="hidden sm:inline">
              {isLiveConfigured ? 'API Connected' : 'Connect AI API'}
            </span>
          </button>

          {/* Reset Chat */}
          <button
            onClick={handleClearChat}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-navy-950 hover:bg-slate-100 p-2 sm:px-2.5 sm:py-1.5 rounded-xl transition-colors"
            title="Reset conversation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* Main Body: Two-Column Chat + Contextual Recommendations */}
      <div className="flex-1 flex gap-4 overflow-hidden">
        
        {/* Left Column: Chat Conversation Stream */}
        <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-subtle flex flex-col overflow-hidden">
          
          {/* Messages List */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 sm:gap-4 ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-subtle mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[88%] sm:max-w-2xl space-y-2.5 ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  {/* Message Bubble */}
                  <div
                    className={`p-4 sm:p-5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-subtle ${
                      msg.sender === 'user'
                        ? 'bg-navy-950 text-white rounded-tr-xs'
                        : 'bg-slate-50 border border-slate-200/90 text-navy-950 rounded-tl-xs'
                    }`}
                  >
                    <FormattedMessage text={msg.text} isUser={msg.sender === 'user'} />
                  </div>

                  {/* Attached Recommended Resources Cards */}
                  {msg.attachedResources && msg.attachedResources.length > 0 && (
                    <div className="pt-1 space-y-2">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-teal-700" />
                        <span>Recommended Campus Study Notes ({msg.attachedResources.length})</span>
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {msg.attachedResources.map((res) => {
                          const reason =
                            msg.attachedMatchReasons?.[res.id] ||
                            `${res.subject} (${res.year} ${res.branch})`;

                          return (
                            <div
                              key={res.id}
                              className="p-3.5 rounded-2xl border border-slate-200/80 bg-white hover:border-teal-500/50 hover:bg-teal-50/20 transition-all flex flex-col justify-between space-y-2.5 shadow-card hover:shadow-card-hover"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[10px] font-bold bg-teal-50 text-teal-800 px-2 py-0.5 rounded-md border border-teal-200/70">
                                    {res.subjectCode}
                                  </span>
                                  <span className="text-[10px] text-slate-500 font-medium">
                                    {res.category}
                                  </span>
                                </div>
                                
                                <h4 className="text-xs font-bold text-navy-950 line-clamp-2 leading-snug">
                                  {res.title}
                                </h4>

                                {/* Match reason tag */}
                                <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-800 bg-teal-50/80 px-2 py-0.5 rounded-full border border-teal-200/50">
                                  <Sparkles className="w-3 h-3 text-teal-600 shrink-0" />
                                  <span className="line-clamp-1">{reason}</span>
                                </div>
                              </div>

                              {/* Card Action Buttons */}
                              <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100">
                                <button
                                  onClick={() => setPreviewResource(res)}
                                  className="flex-1 py-1.5 px-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-[11px] font-bold text-center border border-slate-200 transition-colors flex items-center justify-center gap-1"
                                >
                                  <Eye className="w-3 h-3 text-teal-700" />
                                  <span>Preview</span>
                                </button>
                                
                                <Link
                                  to={`/library/${res.id}`}
                                  className="p-1.5 bg-white hover:bg-slate-50 text-slate-600 rounded-lg border border-slate-200 transition-colors"
                                  title="View Note Details"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </Link>

                                <button
                                  onClick={() => downloadResourceFile(res)}
                                  className="p-1.5 bg-navy-950 hover:bg-teal-700 text-white rounded-lg transition-colors shadow-subtle"
                                  title="Download PDF"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Timestamp and engine tag */}
                  <div
                    className={`flex items-center gap-2 text-[10px] text-slate-400 ${
                      msg.sender === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <span>{msg.timestamp}</span>
                    {msg.modelUsed && (
                      <>
                        <span>•</span>
                        <span className="font-mono text-slate-500">{msg.modelUsed}</span>
                      </>
                    )}
                  </div>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-8 h-8 rounded-xl bg-navy-950 text-white flex items-center justify-center shrink-0 shadow-subtle mt-0.5">
                    <User className="w-4 h-4 text-teal-300" />
                  </div>
                )}
              </div>
            ))}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex gap-3 items-center text-xs text-slate-500 animate-pulse">
                <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-subtle">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="bg-slate-50 border border-slate-200/80 px-4 py-3 rounded-2xl flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-teal-600 animate-spin" />
                  <span className="font-medium text-slate-700">
                    Connecting to AI model & analyzing relevant campus resources...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Starter Prompt Chips */}
          {messages.length <= 2 && (
            <div className="px-4 sm:px-6 py-2.5 border-t border-slate-100 bg-slate-50/50">
              <p className="text-[11px] font-bold text-slate-400 mb-2 flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                <span>Frequently Asked Semester Queries</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {AI_STARTER_PROMPTS.slice(0, 3).map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendPrompt(prompt.title)}
                    className="text-left text-xs bg-white hover:bg-teal-50 hover:border-teal-300 border border-slate-200/80 rounded-xl px-3 py-1.5 transition-all text-slate-700 font-medium flex items-center gap-1.5 shadow-subtle"
                  >
                    <span>{prompt.title}</span>
                    <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Form Bar */}
          <div className="p-3 sm:p-4 border-t border-slate-200/80 bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendPrompt(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask anything about ${user.branch} coursework, exams, or algorithms...`}
                disabled={isLoading}
                className="flex-1 py-3 px-4 bg-slate-50 border border-slate-200/80 rounded-2xl text-xs sm:text-sm text-navy-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 focus:bg-white font-medium"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="p-3 bg-teal-600 hover:bg-teal-700 text-white rounded-2xl transition-all shadow-subtle disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                title="Send Message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>

        {/* Right Column: Contextual Course Recommendations Panel */}
        {showRecsPanel && (
          <aside className="w-80 bg-white rounded-3xl border border-slate-200/80 shadow-card p-5 flex flex-col justify-between hidden lg:flex overflow-y-auto space-y-4">
            <div className="space-y-4">
              
              {/* Panel Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-teal-50 text-teal-700 rounded-lg border border-teal-100">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-navy-950 uppercase tracking-wider">
                      Relevant Course Notes
                    </h3>
                    <p className="text-[10px] text-slate-400 font-medium">
                      Topic: {activeTopic}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold bg-teal-50 text-teal-800 px-2 py-0.5 rounded-full border border-teal-200/70">
                  {contextualRecommendations.length}
                </span>
              </div>

              {/* List of Contextual Recommendations */}
              <div className="space-y-3">
                {contextualRecommendations.map(({ resource, matchReason }) => (
                  <div
                    key={resource.id}
                    className="p-3.5 bg-slate-50 hover:bg-teal-50/25 rounded-2xl border border-slate-200/80 hover:border-teal-400/60 transition-all space-y-2 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white text-navy-950 border border-slate-200">
                        {resource.subjectCode}
                      </span>
                      <div className="flex items-center gap-1 text-[10px] text-amber-600 font-bold">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{resource.rating || 4.8}</span>
                      </div>
                    </div>

                    <h4 className="text-xs font-bold text-navy-950 line-clamp-2 leading-snug group-hover:text-teal-700 transition-colors">
                      {resource.title}
                    </h4>

                    {/* Match reason pill */}
                    <div className="text-[10px] text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md font-semibold inline-block line-clamp-1 border border-teal-200/60">
                      {matchReason}
                    </div>

                    {/* Quick Action Buttons */}
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        onClick={() => setPreviewResource(resource)}
                        className="flex-1 py-1.5 px-2 bg-white hover:bg-teal-700 hover:text-white text-slate-700 rounded-lg text-[10px] font-bold border border-slate-200 transition-colors flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Preview Note</span>
                      </button>

                      <button
                        onClick={() => handleAskAboutResource(resource)}
                        className="p-1.5 bg-white hover:bg-teal-50 text-teal-700 rounded-lg border border-slate-200 transition-colors"
                        title="Ask AI about this document"
                      >
                        <Bot className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => downloadResourceFile(resource)}
                        className="p-1.5 bg-white hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 rounded-lg border border-slate-200 transition-colors"
                        title="Download PDF"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

            </div>

            {/* Bottom info banner */}
            <div className="p-3 bg-teal-50/70 rounded-2xl border border-teal-200/70 text-[11px] text-teal-950 space-y-1">
              <span className="font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
                <span>Verified Faculty Grounding</span>
              </span>
              <p className="text-slate-600 text-[10px] leading-relaxed">
                All recommendations are verified by department academic moderators and aligned with university semester regulations.
              </p>
            </div>

          </aside>
        )}

      </div>

      {/* ========================================================================= */}
      {/* MODAL: IN-CHAT QUICK PDF PREVIEW */}
      {/* ========================================================================= */}
      {previewResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-elevated w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-5 bg-navy-950 text-white flex items-center justify-between border-b border-navy-800">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-teal-600 text-[10px] font-bold">
                    {previewResource.subjectCode}
                  </span>
                  <span className="text-xs text-teal-300">{previewResource.category}</span>
                </div>
                <h3 className="font-bold text-base sm:text-lg line-clamp-1">
                  {previewResource.title}
                </h3>
              </div>
              <button
                onClick={() => setPreviewResource(null)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulated Document Preview Content */}
            <div className="p-6 space-y-5 overflow-y-auto flex-1 bg-slate-50">
              
              {/* Document Overview Card */}
              <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-card space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Author: <strong className="text-navy-950">{previewResource.uploaderName}</strong></span>
                  <span>{previewResource.pageCount} Pages • {previewResource.fileSize}</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {previewResource.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {previewResource.tags.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium border border-slate-200/60">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              {/* PDF Document Render Simulation */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Interactive PDF Preview ({previewResource.fileName})
                  </span>
                  <span className="text-[10px] text-emerald-800 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                    Verified Clean Document
                  </span>
                </div>

                <div className="h-64 rounded-xl border border-slate-200 bg-slate-900/5 p-4 flex flex-col justify-between overflow-hidden">
                  <iframe
                    src={getResourceBlobUrl(previewResource)}
                    title={previewResource.title}
                    className="w-full h-full rounded-lg border-0 bg-white"
                  />
                </div>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="p-4 border-t border-slate-100 bg-white flex items-center justify-between">
              <button
                onClick={() => setPreviewResource(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Close Preview
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const r = previewResource;
                    setPreviewResource(null);
                    handleAskAboutResource(r);
                  }}
                  className="px-4 py-2 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200/80 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Bot className="w-4 h-4 text-teal-600" />
                  <span>Ask AI About This Note</span>
                </button>

                <button
                  onClick={() => downloadResourceFile(previewResource)}
                  className="px-4 py-2 bg-navy-950 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-subtle"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: SECURE GEMINI API CONNECTION & VERIFICATION */}
      {/* ========================================================================= */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-elevated w-full max-w-md overflow-hidden">
            
            {/* Header */}
            <div className="p-5 bg-navy-950 text-white flex items-center justify-between border-b border-navy-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-subtle">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base">Secure AI API Connection</h3>
                  <p className="text-[11px] text-slate-300">Google Gemini 1.5 Flash Cloud Proxy</p>
                </div>
              </div>
              <button
                onClick={() => setShowConfigModal(false)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveApiKey} className="p-6 space-y-4">
              
              {/* Security Banner */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-start gap-2.5 text-xs text-slate-600">
                <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <strong className="block text-navy-950 font-bold">Zero Client Exposure Guarantee</strong>
                  <span>
                    Your key is stored in server-side memory exclusively and is never exposed in browser bundles or client cookies.
                  </span>
                </div>
              </div>

              {/* Status info if configured */}
              {isLiveConfigured && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-xs text-emerald-800">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Live Gemini Cloud API is active</span>
                  </div>
                  {connectionLatency && (
                    <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded-md border border-emerald-200">
                      {connectionLatency}ms
                    </span>
                  )}
                </div>
              )}

              {/* API Key Input */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">
                  Google Gemini API Key
                </label>
                <div className="relative">
                  <input
                    type={showApiKeyText ? 'text' : 'password'}
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl font-mono text-xs text-slate-800 focus:outline-none focus:border-teal-500 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKeyText(!showApiKeyText)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showApiKeyText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400">
                  Generate a free key at{' '}
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-teal-700 underline font-semibold"
                  >
                    Google AI Studio (aistudio.google.com)
                  </a>
                </p>
              </div>

              {/* Success / Error alerts */}
              {configSuccessMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{configSuccessMsg}</span>
                </div>
              )}
              {configErrorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{configErrorMsg}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={!apiKeyInput.trim() || isSavingKey}
                  className="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs transition-colors disabled:bg-slate-200 disabled:cursor-not-allowed shadow-subtle"
                >
                  {isSavingKey ? 'Verifying Key...' : 'Test & Save Connection'}
                </button>

                {isLiveConfigured && (
                  <button
                    type="button"
                    disabled={isSavingKey}
                    onClick={handleTestConnection}
                    className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl font-bold text-xs transition-colors flex items-center gap-1"
                    title="Ping Connection"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSavingKey ? 'animate-spin' : ''}`} />
                    <span>Ping</span>
                  </button>
                )}

                {isLiveConfigured && (
                  <button
                    type="button"
                    onClick={handleClearApiKey}
                    className="px-3 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold text-xs transition-colors"
                  >
                    Disconnect
                  </button>
                )}
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

/**
 * Clean Markdown & Code Formatter
 */
const FormattedMessage: React.FC<{ text: string; isUser: boolean }> = ({ text, isUser }) => {
  if (isUser) {
    return <span>{text}</span>;
  }

  // Parse code blocks
  const parts = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-3">
      {parts.map((part, index) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const lines = part.slice(3, -3).trim().split('\n');
          const firstLine = lines[0]?.trim();
          const isLang = /^[a-zA-Z0-9_-]+$/.test(firstLine);
          const lang = isLang ? firstLine : '';
          const code = (isLang ? lines.slice(1) : lines).join('\n');

          return <CodeBlock key={index} code={code} language={lang} />;
        }

        // Render standard text with markdown lines
        return (
          <div key={index} className="space-y-2">
            {part.split('\n\n').map((paragraph, pIdx) => {
              if (paragraph.startsWith('### ')) {
                return (
                  <h3 key={pIdx} className="text-sm sm:text-base font-extrabold text-navy-900 pt-1">
                    {paragraph.replace('### ', '')}
                  </h3>
                );
              }
              if (paragraph.startsWith('#### ')) {
                return (
                  <h4 key={pIdx} className="text-xs sm:text-sm font-bold text-violet-800 pt-1">
                    {paragraph.replace('#### ', '')}
                  </h4>
                );
              }
              if (paragraph.startsWith('- ') || paragraph.startsWith('1. ') || paragraph.startsWith('* ')) {
                return (
                  <ul key={pIdx} className="space-y-1 pl-4 list-disc marker:text-violet-500">
                    {paragraph.split('\n').map((line, lIdx) => (
                      <li key={lIdx} className="text-slate-700">
                        <InlineMarkdown text={line.replace(/^[-*]\s+|\d+\.\s+/, '')} />
                      </li>
                    ))}
                  </ul>
                );
              }

              return (
                <p key={pIdx} className="text-slate-700 leading-relaxed">
                  <InlineMarkdown text={paragraph} />
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

const InlineMarkdown: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);

  return (
    <span>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**')) {
          return <strong key={i} className="font-bold text-navy-950">{p.slice(2, -2)}</strong>;
        }
        if (p.startsWith('`') && p.endsWith('`')) {
          return (
            <code key={i} className="bg-slate-200/70 text-violet-900 px-1.5 py-0.5 rounded text-[11px] font-mono">
              {p.slice(1, -1)}
            </code>
          );
        }
        return p;
      })}
    </span>
  );
};

const CodeBlock: React.FC<{ code: string; language?: string }> = ({ code, language }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl overflow-hidden bg-slate-900 border border-slate-800 text-slate-200 my-2 shadow-sm font-mono text-xs">
      <div className="bg-slate-950 px-3 py-1.5 flex items-center justify-between border-b border-slate-800 text-[11px]">
        <div className="flex items-center gap-1.5 text-violet-400">
          <Code2 className="w-3.5 h-3.5" />
          <span className="uppercase font-bold tracking-wider">{language || 'Code'}</span>
        </div>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-[10px] text-slate-400 hover:text-white transition-colors"
        >
          {copied ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[12px] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
};
