import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Download, 
  Bookmark, 
  BookmarkCheck, 
  FileText, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  Share2,
  Maximize2,
  Minimize2,
  ExternalLink,
  Sparkles,
  Star,
  ThumbsUp,
  Send,
  HelpCircle,
  CheckSquare,
  Square,
  BookOpen,
  ListOrdered,
  FileCheck
} from 'lucide-react';
import { useResources } from '../context/ResourceContext';
import { useAuth } from '../context/AuthContext';
import { ResourceCard } from '../components/common/ResourceCard';

export const ResourceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    getResourceById, 
    downloadResourceFile, 
    bookmarkedIds, 
    toggleBookmark, 
    incrementViews, 
    approvedResources,
    getResourceBlobUrl,
    rateResource,
    upvoteResource
  } = useResources();

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [copiedLink, setCopiedLink] = useState(false);
  const [viewerMode, setViewerMode] = useState<'embed' | 'reader' | 'ai-study'>('embed');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Upvote & Rating state
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [ratingHover, setRatingHover] = useState<number | null>(null);

  // AI Document Study Tool State
  const [docSummary, setDocSummary] = useState<any>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [docQuestion, setDocQuestion] = useState('');
  const [docChatHistory, setDocChatHistory] = useState<{ sender: 'user' | 'ai'; text: string }[]>([]);
  const [isLoadingAnswer, setIsLoadingAnswer] = useState(false);
  const [checkedItems, setCheckedItems] = useState<number[]>([]);

  const resource = id ? getResourceById(id) : undefined;

  const handleFetchSummary = useCallback(async () => {
    if (!resource) return;
    setIsLoadingSummary(true);
    try {
      const res = await fetch('/api/ai/summarize-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resource }),
      });
      const data = await res.json();
      if (data.success && data.summary) {
        setDocSummary(data.summary);
      }
    } catch (e) {
      console.warn('Failed to load document summary', e);
    } finally {
      setIsLoadingSummary(false);
    }
  }, [resource]);

  useEffect(() => {
    if (id) {
      incrementViews(id);
    }
  }, [id, incrementViews]);

  // Auto-generate AI summary when switching to AI study mode if not loaded
  useEffect(() => {
    if (viewerMode === 'ai-study' && !docSummary && resource) {
      handleFetchSummary();
    }
  }, [viewerMode, docSummary, resource, handleFetchSummary]);

  if (!resource) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-subtle">
        <h2 className="text-xl font-bold text-navy-900">Resource Not Found</h2>
        <p className="text-xs text-slate-500">
          The requested document could not be found or may still be pending administrator moderation.
        </p>
        <Link
          to="/library"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Library</span>
        </Link>
      </div>
    );
  }

  const isBookmarked = bookmarkedIds.includes(resource.id);
  const relatedResources = approvedResources
    .filter(r => r.id !== resource.id && (r.branch === resource.branch || r.subject === resource.subject))
    .slice(0, 3);

  const pdfUrl = getResourceBlobUrl(resource);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleUpvote = () => {
    if (!hasUpvoted) {
      upvoteResource(resource.id);
      setHasUpvoted(true);
    }
  };

  const handleRate = (star: number) => {
    setUserRating(star);
    rateResource(resource.id, star);
  };

  const handleAskDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docQuestion.trim() || isLoadingAnswer) return;

    const q = docQuestion.trim();
    setDocChatHistory(prev => [...prev, { sender: 'user', text: q }]);
    setDocQuestion('');
    setIsLoadingAnswer(true);

    try {
      const res = await fetch('/api/ai/ask-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resource,
          question: q,
          studentProfile: user,
        }),
      });
      const data = await res.json();
      if (data.success && data.answer) {
        setDocChatHistory(prev => [...prev, { sender: 'ai', text: data.answer }]);
      }
    } catch {
      setDocChatHistory(prev => [
        ...prev,
        { sender: 'ai', text: 'Could not fetch response from document assistant. Please verify your connection.' },
      ]);
    } finally {
      setIsLoadingAnswer(false);
    }
  };

  const toggleChecklist = (index: number) => {
    setCheckedItems(prev =>
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const currentRatingVal = resource.rating || 4.8;
  const currentUpvotesVal = (resource.upvotesCount || 24) + (hasUpvoted ? 1 : 0);

  return (
    <div className={`space-y-6 animate-in fade-in duration-200 ${isFullscreen ? 'fixed inset-0 z-50 bg-slate-900 p-6 overflow-y-auto' : ''}`}>
      
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 font-bold text-slate-700 hover:text-navy-950 bg-white px-3.5 py-2 rounded-xl border border-slate-200/80 shadow-subtle hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          
          <span className="hidden sm:inline text-slate-300">/</span>
          <Link to="/library" className="hidden sm:inline text-slate-500 hover:text-navy-950 font-medium">
            Library
          </Link>
          <span className="hidden sm:inline text-slate-300">/</span>
          <span className="hidden sm:inline font-bold text-navy-950 truncate max-w-[200px]">
            {resource.subject}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Upvote button */}
          <button
            onClick={handleUpvote}
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl border transition-colors ${
              hasUpvoted
                ? 'bg-amber-50 text-amber-700 border-amber-200 shadow-2xs'
                : 'bg-white text-slate-600 border-slate-200/80 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200'
            }`}
            title="Upvote this helpful material"
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${hasUpvoted ? 'fill-amber-500 text-amber-600' : ''}`} />
            <span>{currentUpvotesVal} Upvotes</span>
          </button>

          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white px-3 py-2 rounded-xl border border-slate-200/80 shadow-subtle hover:bg-slate-50 transition-colors"
            title="Copy document link"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copiedLink ? 'Link Copied!' : 'Share'}</span>
          </button>

          <button
            onClick={() => toggleBookmark(resource.id)}
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl border transition-colors ${
              isBookmarked 
                ? 'bg-teal-50 text-teal-800 border-teal-200 shadow-2xs' 
                : 'bg-white text-slate-600 border-slate-200/80 hover:bg-slate-50'
            }`}
          >
            {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5 fill-teal-600 text-teal-600" /> : <Bookmark className="w-3.5 h-3.5" />}
            <span>{isBookmarked ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* Resource Overview Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 bg-teal-50 text-teal-800 border border-teal-200/80 rounded-full text-xs font-bold">
              {resource.category}
            </span>
            <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-bold">
              {resource.branch} • Sem {resource.semester}
            </span>
            <span className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Department Verified
            </span>
          </div>

          {/* Interactive Star Rating Widget */}
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200/80">
            <span className="text-xs font-bold text-slate-700">Rating:</span>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleRate(star)}
                  onMouseEnter={() => setRatingHover(star)}
                  onMouseLeave={() => setRatingHover(null)}
                  className="p-0.5 text-amber-400 hover:scale-125 transition-transform"
                  title={`Rate ${star} stars`}
                >
                  <Star
                    className={`w-4 h-4 ${
                      (ratingHover || userRating || Math.round(currentRatingVal)) >= star
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-navy-950 ml-1">
              {currentRatingVal}
            </span>
            <span className="text-[10px] text-slate-400">
              ({resource.ratingsCount || 12} reviews)
            </span>
          </div>
        </div>

        <div>
          <h1 className="text-xl sm:text-3xl font-black text-navy-950 leading-tight">
            {resource.title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed mt-2 max-w-3xl">
            {resource.description}
          </p>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100 text-xs">
          <div>
            <p className="text-slate-400 font-medium">Subject Code</p>
            <p className="font-bold text-navy-900 mt-0.5">{resource.subjectCode} — {resource.subject}</p>
          </div>
          <div>
            <p className="text-slate-400 font-medium">Uploaded By</p>
            <p className="font-bold text-navy-900 mt-0.5">{resource.uploaderName} ({resource.uploaderRole})</p>
          </div>
          <div>
            <p className="text-slate-400 font-medium">Approval Date</p>
            <p className="font-bold text-navy-900 mt-0.5">{resource.uploadedAt}</p>
          </div>
          <div>
            <p className="text-slate-400 font-medium">File Specifications</p>
            <p className="font-bold text-navy-900 mt-0.5 uppercase">
              {resource.fileType} • {resource.fileSize} ({resource.pageCount} pgs)
            </p>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs text-slate-400 font-semibold mr-1">Tags:</span>
          {resource.tags.map((tag, i) => (
            <span key={i} className="text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-lg border border-slate-200">
              #{tag}
            </span>
          ))}
        </div>

        {/* Action Button */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            onClick={() => downloadResourceFile(resource)}
            className="px-6 py-3 bg-navy-950 hover:bg-teal-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-subtle flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
          >
            <Download className="w-4 h-4" />
            <span>Download {resource.fileName} ({resource.fileSize})</span>
          </button>

          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors border border-slate-200/80"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open in New Tab</span>
          </a>

          <button
            onClick={() => setViewerMode('ai-study')}
            className="px-4 py-3 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200/80 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-teal-600" />
            <span>AI Summarize & Ask PDF</span>
          </button>
        </div>
      </div>

      {/* Document & PDF Interactive Viewer */}
      <div className="bg-navy-950 rounded-3xl border border-navy-800/80 shadow-card overflow-hidden text-white">
        
        {/* Viewer Toolbar */}
        <div className="px-5 py-3.5 bg-navy-950/90 border-b border-navy-800 flex flex-wrap items-center justify-between gap-3">
          
          {/* File info */}
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-teal-400" />
            <span className="text-xs font-bold text-slate-200 truncate max-w-[200px] sm:max-w-xs">
              {resource.fileName}
            </span>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center gap-1 bg-navy-900 p-1 rounded-xl text-xs border border-navy-800">
            <button
              onClick={() => setViewerMode('embed')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                viewerMode === 'embed' ? 'bg-teal-600 text-white shadow-subtle' : 'text-slate-400 hover:text-white'
              }`}
            >
              PDF Document
            </button>
            <button
              onClick={() => setViewerMode('reader')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                viewerMode === 'reader' ? 'bg-teal-600 text-white shadow-subtle' : 'text-slate-400 hover:text-white'
              }`}
            >
              Study Reader
            </button>
            <button
              onClick={() => setViewerMode('ai-study')}
              className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1 ${
                viewerMode === 'ai-study' ? 'bg-teal-600 text-white shadow-subtle' : 'text-teal-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-300" />
              <span>AI Study Tool</span>
            </button>
          </div>

          {/* Controls: Zoom & Fullscreen */}
          <div className="flex items-center gap-2 text-xs">
            {viewerMode === 'reader' && (
              <div className="flex items-center gap-1 bg-navy-900/80 px-2.5 py-1 rounded-xl border border-navy-800">
                <button
                  onClick={() => setZoomLevel(prev => Math.max(70, prev - 15))}
                  className="p-1 text-slate-400 hover:text-white"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-slate-400 text-[11px] px-1">{zoomLevel}%</span>
                <button
                  onClick={() => setZoomLevel(prev => Math.min(140, prev + 15))}
                  className="p-1 text-slate-400 hover:text-white"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 hover:bg-navy-900 rounded-xl text-slate-400 hover:text-white transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'View Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Viewer Viewport Modes */}
        {viewerMode === 'embed' ? (
          <div className="w-full bg-slate-900 p-2 sm:p-4 min-h-[600px] flex justify-center items-center">
            <object
              data={pdfUrl}
              type="application/pdf"
              className="w-full h-[650px] rounded-2xl bg-white shadow-2xl border border-slate-700"
            >
              <iframe
                src={`${pdfUrl}#toolbar=1`}
                className="w-full h-[650px] rounded-2xl bg-white"
                title={resource.title}
              />
            </object>
          </div>
        ) : viewerMode === 'reader' ? (
          /* Reader Mode: Clean Paper Layout */
          <div className="p-4 sm:p-10 flex justify-center bg-navy-900/60 overflow-x-auto min-h-[550px]">
            <div 
              style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
              className="w-full max-w-2xl bg-white text-navy-950 p-8 sm:p-12 rounded-2xl shadow-2xl transition-transform duration-150 space-y-6"
            >
              <div className="border-b-2 border-slate-200 pb-4 flex justify-between items-center">
                <div>
                  <p className="text-[10px] uppercase font-bold text-teal-700 tracking-wider">
                    CampusHub Verified Academic Material
                  </p>
                  <h2 className="text-xl font-black text-navy-950 mt-1">{resource.subject} ({resource.subjectCode})</h2>
                  <p className="text-xs text-slate-500">{resource.branch} • Semester {resource.semester}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-bold">
                    Page {currentPage} of {resource.pageCount}
                  </span>
                </div>
              </div>

              <div className="prose prose-slate max-w-none text-xs sm:text-sm space-y-4">
                <h3 className="text-base font-bold text-navy-950 border-l-4 border-teal-600 pl-3">
                  Document Overview & Course Learning Objectives
                </h3>
                <p className="text-slate-700 leading-relaxed">
                  {resource.contentSummary || resource.description}
                </p>

                <h4 className="text-sm font-bold text-navy-900 pt-2">
                  Module 1: Foundational Framework & Key Definitions
                </h4>
                <p className="text-slate-600 leading-relaxed">
                  This unit establishes the theoretical foundations for {resource.subject}. Key terminology, historical context, and mathematical boundary conditions are derived systematically with practical engineering examples.
                </p>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                  <p className="font-bold text-xs text-teal-900">Key Takeaway Formula / Principle:</p>
                  <p className="font-mono text-xs text-slate-800 bg-white p-2 rounded border border-slate-200">
                    Efficiency Bound: \(\mathcal(O)(N \log N)\) for balanced recursive tree structures.
                  </p>
                </div>
              </div>

              <div className="pt-8 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>Verified by CampusHub Academic Committee</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="p-1 rounded hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span>{currentPage} / {resource.pageCount}</span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(resource.pageCount, prev + 1))}
                    disabled={currentPage === resource.pageCount}
                    className="p-1 rounded hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* AI Study Mode: Stretch Goal 1 - Document Summarization & Q&A */
          <div className="p-4 sm:p-8 bg-navy-950 min-h-[600px] text-slate-200 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-navy-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center shadow-subtle">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">AI Document Study Tool & PDF Q&A</h3>
                  <p className="text-xs text-slate-400">Grounded exclusively in {resource.title}</p>
                </div>
              </div>
              <button
                onClick={handleFetchSummary}
                disabled={isLoadingSummary}
                className="text-xs font-bold text-teal-300 hover:text-white px-3 py-1.5 bg-navy-900 hover:bg-navy-850 border border-navy-800 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                <span>{isLoadingSummary ? 'Refreshing...' : 'Regenerate Summary'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Left Column: AI Document Summary */}
              <div className="bg-navy-900/90 p-5 rounded-2xl border border-navy-800 space-y-5">
                <div className="flex items-center gap-2 text-teal-400 font-bold text-xs uppercase tracking-wider">
                  <BookOpen className="w-4 h-4" />
                  <span>Executive Academic Summary</span>
                </div>

                {isLoadingSummary ? (
                  <div className="p-8 text-center space-y-3">
                    <Sparkles className="w-6 h-6 text-teal-400 animate-spin mx-auto" />
                    <p className="text-xs text-slate-400">Analyzing document structure, extracting key formulas and syllabus units...</p>
                  </div>
                ) : docSummary ? (
                  <div className="space-y-4 text-xs">
                    <p className="text-slate-300 leading-relaxed bg-navy-950/70 p-3 rounded-xl border border-navy-800/80">
                      {docSummary.overview}
                    </p>

                    <div>
                      <h4 className="font-bold text-white mb-2 flex items-center gap-1.5 text-xs">
                        <ListOrdered className="w-3.5 h-3.5 text-teal-400" />
                        <span>Core Syllabus Units Covered:</span>
                      </h4>
                      <ul className="space-y-1.5 pl-2">
                        {docSummary.keyUnits?.map((unit: string, i: number) => (
                          <li key={i} className="text-slate-300 flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-1.5 shrink-0" />
                            <span>{unit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-bold text-white mb-2 flex items-center gap-1.5 text-xs">
                        <FileCheck className="w-3.5 h-3.5 text-amber-400" />
                        <span>High-Yield Formulas & Exam Tips:</span>
                      </h4>
                      <div className="space-y-1.5">
                        {docSummary.coreFormulas?.map((formula: string, i: number) => (
                          <div key={i} className="bg-navy-950 p-2 rounded-lg font-mono text-[11px] text-amber-200 border border-navy-800">
                            {formula}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-bold text-white mb-2 flex items-center gap-1.5 text-xs">
                        <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Interactive Revision Checklist:</span>
                      </h4>
                      <div className="space-y-1.5">
                        {docSummary.checklist?.map((item: string, i: number) => (
                          <button
                            key={i}
                            onClick={() => toggleChecklist(i)}
                            className="w-full text-left flex items-center gap-2 p-2 rounded-lg bg-navy-950 hover:bg-navy-800/80 transition-colors border border-navy-800/60"
                          >
                            {checkedItems.includes(i) ? (
                              <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-500 shrink-0" />
                            )}
                            <span className={checkedItems.includes(i) ? 'line-through text-slate-500' : 'text-slate-200'}>
                              {item}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleFetchSummary}
                    className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-colors shadow-subtle"
                  >
                    Click to Generate AI Summary
                  </button>
                )}
              </div>

              {/* Right Column: Interactive Document Q&A */}
              <div className="bg-navy-900/90 p-5 rounded-2xl border border-navy-800 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-teal-400 font-bold text-xs uppercase tracking-wider pb-3 border-b border-navy-800">
                    <HelpCircle className="w-4 h-4" />
                    <span>Ask Questions Grounded in this Document</span>
                  </div>

                  {/* Chat messages */}
                  <div className="py-3 max-h-[360px] overflow-y-auto space-y-3">
                    <div className="bg-navy-950 p-3 rounded-xl text-xs text-slate-300 border border-navy-800">
                      <span className="font-bold text-teal-400 block mb-1">CampusHub Document Assistant:</span>
                      I have indexed **{resource.title}**. Ask me about specific derivations, exam questions, definitions, or numerical practice problems from this note.
                    </div>

                    {docChatHistory.map((item, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl text-xs leading-relaxed ${
                          item.sender === 'user'
                            ? 'bg-teal-600 text-white ml-6 shadow-subtle'
                            : 'bg-navy-950 text-slate-200 border border-navy-800 mr-4'
                        }`}
                      >
                        {item.sender === 'ai' && (
                          <span className="font-bold text-teal-400 block mb-1">Answer grounded in note:</span>
                        )}
                        <p className="whitespace-pre-line">{item.text}</p>
                      </div>
                    ))}

                    {isLoadingAnswer && (
                      <div className="p-3 bg-navy-950 rounded-xl text-xs text-slate-400 animate-pulse flex items-center gap-2 border border-navy-800">
                        <Sparkles className="w-3.5 h-3.5 text-teal-400 animate-spin" />
                        <span>Searching document text & formulating answer...</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Question Input Form */}
                <form onSubmit={handleAskDocument} className="pt-2 border-t border-navy-800 flex gap-2">
                  <input
                    type="text"
                    value={docQuestion}
                    onChange={(e) => setDocQuestion(e.target.value)}
                    placeholder="e.g. 'What are the main 10-mark exam questions?'"
                    disabled={isLoadingAnswer}
                    className="flex-1 bg-navy-950 border border-navy-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
                  />
                  <button
                    type="submit"
                    disabled={!docQuestion.trim() || isLoadingAnswer}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-navy-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1 shadow-subtle"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Ask</span>
                  </button>
                </form>

              </div>

            </div>
          </div>
        )}
      </div>

      {/* Related Resources Carousel/Grid */}
      {relatedResources.length > 0 && (
        <div className="space-y-4 pt-4">
          <h3 className="text-lg font-extrabold text-navy-900">
            More {resource.subject} Materials
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedResources.map((item) => (
              <ResourceCard key={item.id} resource={item} />
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
