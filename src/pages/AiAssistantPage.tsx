import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Bot, 
  Send, 
  User, 
  BookOpen, 
  Download, 
  RotateCcw, 
  Lightbulb,
  Sparkles,
  Key,
  ShieldCheck,
  ChevronRight,
  Code2,
  Copy,
  CheckCheck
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
  modelUsed?: string;
}

export const AiAssistantPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { approvedResources, downloadResourceFile } = useResources();

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeEngine, setActiveEngine] = useState<string>('CampusHub Academic Grounding Engine');
  const [isLiveConfigured, setIsLiveConfigured] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [configSuccessMsg, setConfigSuccessMsg] = useState('');
  const [configErrorMsg, setConfigErrorMsg] = useState('');
  const [isSavingKey, setIsSavingKey] = useState(false);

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

  // Fetch AI Backend status on load
  useEffect(() => {
    fetch('/api/ai/status')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setIsLiveConfigured(data.isConfigured);
          setActiveEngine(data.activeEngine);
        }
      })
      .catch(() => {
        // Fallback status
        setActiveEngine('CampusHub Academic Grounding Engine (Local Mode)');
      });
  }, []);

  // Handle incoming prompt from URL param (e.g. from Dashboard quick cards)
  useEffect(() => {
    const promptFromUrl = searchParams.get('prompt');
    if (promptFromUrl && messages.length === 1) {
      handleSendPrompt(promptFromUrl);
    }
  }, [searchParams]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendPrompt = async (promptText: string) => {
    if (!promptText.trim() || isLoading) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: promptText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Call backend AI service
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: promptText.trim(),
          studentProfile: user,
          libraryResources: approvedResources,
          history: messages.map(m => ({ role: m.sender, content: m.text })),
        }),
      });

      if (!res.ok) {
        throw new Error(`AI service responded with HTTP ${res.status}`);
      }

      const data = await res.json();

      // Match recommended resources from library
      let matchedList: AcademicResource[] = [];
      if (Array.isArray(data.matchedResourceIds) && data.matchedResourceIds.length > 0) {
        matchedList = approvedResources.filter(r => data.matchedResourceIds.includes(r.id));
      }

      // If no explicit ID was returned, search by query relevance
      if (matchedList.length === 0) {
        const q = promptText.toLowerCase();
        matchedList = approvedResources
          .filter(r => 
            r.subject.toLowerCase().includes(q) ||
            r.tags.some(t => q.includes(t.toLowerCase())) ||
            (q.includes('dsa') && r.subjectCode === 'CS201') ||
            (q.includes('python') && r.subjectCode === 'CS101') ||
            (q.includes('exam') && r.category === 'Previous Question Papers')
          )
          .slice(0, 2);
      }

      const aiMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: data.reply || 'Here are the recommended academic materials for your studies.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        attachedResources: matchedList,
        modelUsed: data.modelUsed,
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      console.error('AI chat error:', err);
      // Fallback message
      const fallbackMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: `I encountered an issue connecting to the AI backend service. Please ensure the dev server is active, or check your network connection. In the meantime, you can explore verified notes in the **Academic Library**.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        attachedResources: approvedResources.slice(0, 2),
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([initialGreeting]);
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
        setConfigSuccessMsg('Google Gemini API key securely configured on backend!');
        setTimeout(() => {
          setShowConfigModal(false);
          setApiKeyInput('');
          setConfigSuccessMsg('');
        }, 1200);
      } else {
        setConfigErrorMsg(data.error || 'Failed to save API key');
      }
    } catch (err: any) {
      setConfigErrorMsg(err.message || 'Error configuring key');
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
      setActiveEngine('CampusHub Academic Intelligence Engine (Local Grounded)');
      setShowConfigModal(false);
    } catch (e) {
      console.warn('Error clearing key', e);
    }
  };

  return (
    <div className="h-[calc(100vh-6.5rem)] flex flex-col space-y-3 animate-in fade-in duration-200">
      
      {/* Top Banner / Engine Status & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white px-5 py-3 rounded-2xl border border-slate-200 shadow-subtle shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shadow-md shadow-violet-500/20 shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-navy-900 leading-tight">
                AI Academic Advisor
              </h1>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${
                isLiveConfigured 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : 'bg-violet-50 text-violet-700 border-violet-200'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isLiveConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-violet-500'}`} />
                {isLiveConfigured ? 'Gemini 1.5 Flash' : 'CampusHub Grounded Engine'}
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              Grounded in {user.branch} ({user.year}) curriculum & {approvedResources.length} verified notes
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowConfigModal(true)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-navy-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition-colors"
            title="Configure Google Gemini API Key"
          >
            <Key className="w-3.5 h-3.5 text-violet-600" />
            <span className="hidden sm:inline">{isLiveConfigured ? 'API Configured' : 'Configure API Key'}</span>
            <span className="sm:hidden">Key</span>
          </button>

          <button
            onClick={handleClearChat}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-navy-900 hover:bg-slate-100 px-2.5 py-1.5 rounded-xl transition-colors"
            title="Reset conversation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear Chat</span>
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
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
                <div className="w-8 h-8 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[85%] sm:max-w-2xl space-y-2.5 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                
                {/* Message Bubble */}
                <div
                  className={`p-4 sm:p-5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-xs ${
                    msg.sender === 'user'
                      ? 'bg-violet-600 text-white rounded-tr-xs'
                      : 'bg-slate-50 border border-slate-200/90 text-navy-950 rounded-tl-xs'
                  }`}
                >
                  <FormattedMessage text={msg.text} isUser={msg.sender === 'user'} />
                </div>

                {/* Attached Recommended Resources Cards */}
                {msg.attachedResources && msg.attachedResources.length > 0 && (
                  <div className="pt-1 space-y-2">
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-violet-600" />
                      <span>Verified Campus Resources Cited</span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {msg.attachedResources.map((res) => (
                        <div
                          key={res.id}
                          className="p-3 rounded-xl border border-violet-200 bg-violet-50/60 hover:bg-violet-50 hover:border-violet-300 transition-all flex flex-col justify-between space-y-2"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-bold bg-white text-violet-700 px-2 py-0.5 rounded-md border border-violet-200">
                                {res.subjectCode}
                              </span>
                              <span className="text-[10px] text-slate-500 font-medium">
                                {res.fileSize}
                              </span>
                            </div>
                            <h4 className="text-xs font-bold text-navy-900 mt-1.5 line-clamp-2">
                              {res.title}
                            </h4>
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <Link
                              to={`/library/${res.id}`}
                              className="flex-1 py-1.5 px-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-[11px] font-bold text-center border border-slate-200 transition-colors flex items-center justify-center gap-1"
                            >
                              <span>Read Note</span>
                              <ChevronRight className="w-3 h-3" />
                            </Link>
                            <button
                              onClick={() => downloadResourceFile(res)}
                              className="p-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-[11px] font-bold transition-colors"
                              title="Download PDF"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Timestamp and engine tag */}
                <div className={`flex items-center gap-2 text-[10px] text-slate-400 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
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
                <div className="w-8 h-8 rounded-xl bg-navy-800 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex gap-3 items-center text-xs text-slate-500 animate-pulse">
              <div className="w-8 h-8 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-violet-600 animate-spin" />
                <span className="font-medium text-slate-700">Synthesizing academic guidance & citing library notes...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Starter Prompt Chips (shown above input) */}
        {messages.length <= 2 && (
          <div className="px-4 sm:px-6 py-2 border-t border-slate-100 bg-slate-50/50">
            <p className="text-[11px] font-bold text-slate-400 mb-2 flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              <span>Recommended Academic Prompts:</span>
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {AI_STARTER_PROMPTS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendPrompt(p.title)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-violet-300 hover:bg-violet-50/50 text-slate-700 text-xs font-semibold whitespace-nowrap transition-all shadow-2xs text-left"
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message Input Box */}
        <div className="p-3 sm:p-4 border-t border-slate-200 bg-white">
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
              placeholder={`Ask about ${user.branch} subjects, DSA roadmaps, exam prep, or library materials...`}
              disabled={isLoading}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100 transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="px-5 py-3 bg-violet-600 hover:bg-violet-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-2xl font-bold text-xs sm:text-sm transition-all shadow-md shadow-violet-600/20 flex items-center gap-1.5 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
          <div className="flex items-center justify-between mt-2 px-1 text-[11px] text-slate-400">
            <span>Powered by CampusHub Grounded Academic RAG</span>
            <span className="hidden sm:inline">Never hallucinates external URLs • Cites verified library files</span>
          </div>
        </div>

      </div>

      {/* AI Key & Model Configuration Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-navy-900">AI Model Configuration</h3>
                  <p className="text-xs text-slate-500">Google Gemini API Backend Integration</p>
                </div>
              </div>
              <button
                onClick={() => setShowConfigModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <div className="p-3 bg-violet-50/80 rounded-xl border border-violet-100 space-y-1">
                <p className="font-bold text-violet-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-violet-600" />
                  <span>Secure Backend Architecture</span>
                </p>
                <p className="text-slate-600 text-[11px]">
                  Keys are stored strictly on the server backend (`/api/ai/*`) and never leaked to frontend browser JavaScript bundles.
                </p>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-navy-900 block">Current Active Engine:</label>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 font-mono text-[11px] text-slate-700 flex items-center justify-between">
                  <span>{activeEngine}</span>
                  <span className={`w-2 h-2 rounded-full ${isLiveConfigured ? 'bg-emerald-500' : 'bg-violet-500'}`} />
                </div>
              </div>

              <form onSubmit={handleSaveApiKey} className="space-y-3 pt-2">
                <div>
                  <label className="font-bold text-navy-900 block mb-1">
                    Enter Google Gemini API Key
                  </label>
                  <input
                    type="password"
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs text-slate-800 focus:outline-none focus:border-violet-500 focus:bg-white"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Get a free API key at <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-violet-600 underline">aistudio.google.com</a>
                  </p>
                </div>

                {configSuccessMsg && (
                  <p className="text-emerald-700 bg-emerald-50 p-2 rounded-lg font-bold text-[11px] border border-emerald-200">
                    ✓ {configSuccessMsg}
                  </p>
                )}

                {configErrorMsg && (
                  <p className="text-rose-700 bg-rose-50 p-2 rounded-lg font-bold text-[11px] border border-rose-200">
                    ✕ {configErrorMsg}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={!apiKeyInput.trim() || isSavingKey}
                    className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold transition-colors disabled:bg-slate-200"
                  >
                    {isSavingKey ? 'Saving...' : 'Connect Gemini API'}
                  </button>
                  {isLiveConfigured && (
                    <button
                      type="button"
                      onClick={handleClearApiKey}
                      className="px-3 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold transition-colors"
                    >
                      Clear Key
                    </button>
                  )}
                </div>
              </form>
            </div>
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
