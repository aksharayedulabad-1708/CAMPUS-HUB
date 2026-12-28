import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  UploadCloud, 
  CheckCircle2, 
  Info, 
  FileText, 
  X, 
  Eye, 
  ArrowRight, 
  Clock, 
  AlertCircle, 
  Download, 
  ListOrdered 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useResources } from '../context/ResourceContext';
import { 
  BRANCHES, 
  ACADEMIC_YEARS, 
  RESOURCE_CATEGORIES 
} from '../data/mockData';
import type { AcademicYear, Branch, ResourceCategory } from '../types';

export const SubmitResourcePage: React.FC = () => {
  const { user } = useAuth();
  const { submitResource, resources, downloadResourceFile } = useResources();

  const [activeTab, setActiveTab] = useState<'upload' | 'history'>('upload');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [year, setYear] = useState<AcademicYear>(user.year || '2nd Year');
  const [branch, setBranch] = useState<Branch>(user.branch || 'CSE');
  const [semester, setSemester] = useState<number>(user.semester || 3);
  const [category, setCategory] = useState<ResourceCategory>('Lecture Notes');
  const [tagsInput, setTagsInput] = useState('');
  
  // Real File upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const [fileSizeStr, setFileSizeStr] = useState('3.2 MB');
  const [isDragOver, setIsDragOver] = useState(false);
  
  const [isUploading, setIsUploading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdResourceId, setCreatedResourceId] = useState<string | null>(null);

  // Filter contributor submissions
  const mySubmissions = resources.filter(r => 
    r.uploaderName.toLowerCase().includes(user.name.toLowerCase().split(' ')[0]) || 
    (r.uploaderId && r.uploaderId === user.id) ||
    (user.role === 'senior' && r.uploaderRole === 'senior')
  );

  const handleFileChange = (file: File) => {
    setSelectedFile(file);
    setFileName(file.name);
    const sizeInMb = file.size / (1024 * 1024);
    if (sizeInMb >= 1) {
      setFileSizeStr(`${sizeInMb.toFixed(1)} MB`);
    } else {
      setFileSizeStr(`${Math.round(file.size / 1024)} KB`);
    }
    
    if (!title.trim()) {
      const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setTitle(baseName.charAt(0).toUpperCase() + baseName.slice(1));
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);

    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const newRes = await submitResource(
      {
        title,
        description,
        subject,
        subjectCode: subjectCode.toUpperCase() || 'CORE-GEN',
        year,
        branch,
        semester,
        category,
        fileName: fileName || `${title.replace(/\s+/g, '_')}.pdf`,
        fileSize: fileSizeStr,
        fileType: 'pdf',
        pageCount: 16,
        uploaderName: user.name,
        uploaderRole: user.role,
        uploaderId: user.id,
        tags: tags.length ? tags : ['Study Guide', branch],
        contentSummary: description,
      },
      selectedFile || undefined
    );

    setCreatedResourceId(newRes.id);
    setIsUploading(false);
    setIsSuccess(true);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
              Senior Contributor Portal
            </h1>
            <span className="bg-teal-50 border border-teal-200/60 text-teal-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
              Peer Contributions
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Share verified notes and past questions with juniors. Submissions are queued for administrator review.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200 self-start sm:self-auto">
          <button
            onClick={() => {
              setActiveTab('upload');
              setIsSuccess(false);
            }}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'upload' 
                ? 'bg-white text-navy-950 shadow-subtle' 
                : 'text-slate-600 hover:text-navy-950'
            }`}
          >
            Upload Material
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
              activeTab === 'history' 
                ? 'bg-white text-navy-950 shadow-subtle' 
                : 'text-slate-600 hover:text-navy-950'
            }`}
          >
            <span>My Submissions</span>
            <span className="bg-teal-100 text-teal-800 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
              {mySubmissions.length}
            </span>
          </button>
        </div>
      </div>

      {activeTab === 'history' ? (
        /* Submission History & Status Tracking */
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-card space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-extrabold text-navy-900">Your Submitted Study Materials</h2>
              <p className="text-xs text-slate-500">Track approval status and moderation feedback from faculty</p>
            </div>
            <button
              onClick={() => setActiveTab('upload')}
              className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-subtle"
            >
              + New Upload
            </button>
          </div>

          {mySubmissions.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <UploadCloud className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-navy-900">No submissions found</p>
              <p className="text-[11px] text-slate-400">You haven't uploaded any study materials yet.</p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {mySubmissions.map(res => (
                <div 
                  key={res.id} 
                  className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white transition-all space-y-2.5 shadow-2xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
                        {res.subjectCode}
                      </span>
                      <h3 className="text-xs font-bold text-navy-900">{res.title}</h3>
                    </div>

                    {/* Status Badge */}
                    <div>
                      {res.status === 'approved' ? (
                        <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Approved & Live
                        </span>
                      ) : res.status === 'rejected' ? (
                        <span className="px-2.5 py-0.5 bg-rose-100 text-rose-800 text-[10px] font-bold rounded-full flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> Needs Revision
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold rounded-full flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Pending Review
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2">{res.description}</p>

                  {/* Rejection Reason Feedback Box */}
                  {res.status === 'rejected' && res.rejectionReason && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 space-y-1">
                      <p className="font-bold flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 text-rose-600" /> Moderator Feedback:
                      </p>
                      <p className="text-[11px] leading-relaxed text-rose-800">{res.rejectionReason}</p>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Uploaded: {res.uploadedAt} • {res.fileSize}</span>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/library/${res.id}`}
                        className="font-bold text-teal-700 hover:underline flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Preview
                      </Link>
                      <button
                        onClick={() => downloadResourceFile(res)}
                        className="font-bold text-slate-600 hover:text-navy-900 flex items-center gap-1 ml-2"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : isSuccess ? (
        <div className="bg-white rounded-3xl border border-emerald-200 p-8 sm:p-10 text-center space-y-5 shadow-card animate-in zoom-in-95 duration-200">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          
          <div className="space-y-1.5">
            <h2 className="text-xl font-extrabold text-navy-900">Resource Successfully Uploaded!</h2>
            <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
              Your document <strong className="text-navy-900">"{title}"</strong> ({fileSizeStr}) is now in the academic moderation queue.
            </p>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-600 max-w-md mx-auto space-y-2 text-left">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">Moderation Status:</span>
              <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                Pending Review
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">Course & Year:</span>
              <span>{branch} • {year} (Sem {semester})</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">Uploaded File:</span>
              <span className="font-mono text-[11px] truncate max-w-[200px]">{fileName || `${title}.pdf`}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {createdResourceId && (
              <Link
                to={`/library/${createdResourceId}`}
                className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-subtle transition-colors flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4" />
                <span>Preview Document in PDF Viewer</span>
              </Link>
            )}

            <button
              onClick={() => setActiveTab('history')}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
            >
              <ListOrdered className="w-4 h-4" />
              <span>View My Submissions</span>
            </button>

            <button
              onClick={() => {
                setIsSuccess(false);
                setTitle('');
                setDescription('');
                setSubject('');
                setSubjectCode('');
                setSelectedFile(null);
                setFileName('');
              }}
              className="px-4 py-2.5 text-slate-500 hover:text-slate-800 text-xs font-semibold"
            >
              Upload Another Resource
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-card space-y-6">
          
          {/* 1. File Upload Dropzone */}
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-navy-900">1. Document File Upload</h2>
            
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center cursor-pointer transition-all ${
                isDragOver 
                  ? 'border-teal-600 bg-teal-50/50 scale-[1.01]' 
                  : selectedFile 
                  ? 'border-emerald-300 bg-emerald-50/20' 
                  : 'border-slate-300 hover:border-teal-500 bg-slate-50/50 hover:bg-teal-50/20'
              }`}
            >
              <input
                type="file"
                id="file-upload-input"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileChange(e.target.files[0]);
                  }
                }}
                className="hidden"
              />

              {selectedFile ? (
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-navy-900">{selectedFile.name}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{fileSizeStr} • Ready for upload</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      setFileName('');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:underline pt-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Choose a different file</span>
                  </button>
                </div>
              ) : (
                <label htmlFor="file-upload-input" className="cursor-pointer text-center space-y-2">
                  <UploadCloud className="w-12 h-12 text-teal-600 mx-auto transition-transform group-hover:scale-110" />
                  <div>
                    <p className="text-xs font-bold text-navy-900">
                      Click to choose an academic PDF or drag and drop here
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Supported formats: PDF, DOC, DOCX (Up to 50 MB)
                    </p>
                  </div>
                  <span className="inline-block px-3 py-1 bg-white border border-slate-200 text-teal-700 rounded-lg text-xs font-bold shadow-2xs">
                    Browse Files
                  </span>
                </label>
              )}
            </div>
          </div>

          {/* 2. Metadata Information */}
          <div className="space-y-4 pt-3 border-t border-slate-100">
            <h2 className="text-base font-extrabold text-navy-900">2. Resource Details & Curriculum Scope</h2>
            
            <div>
              <label className="text-xs font-bold text-navy-900 block mb-1">
                Resource Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Complete Dynamic Programming & Tree Traversals Hand-written Notes"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-navy-900 block mb-1">
                Description & Content Summary <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe what formulas, units, solved questions, or lab exercises this PDF covers..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-navy-900 block mb-1">
                  Subject Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Design & Analysis of Algorithms"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-navy-900 block mb-1">
                  Subject Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={subjectCode}
                  onChange={(e) => setSubjectCode(e.target.value)}
                  placeholder="e.g. CS302"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 uppercase"
                />
              </div>
            </div>

            {/* Academic Classification */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-xs font-bold text-navy-900 block mb-1">Academic Year</label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value as AcademicYear)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy-900 font-medium"
                >
                  {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-navy-900 block mb-1">Branch</label>
                <select
                  value={branch}
                  onChange={(e) => setBranch(e.target.value as Branch)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy-900 font-medium"
                >
                  {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-navy-900 block mb-1">Semester</label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy-900 font-medium"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Sem {s}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-navy-900 block mb-1">Resource Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ResourceCategory)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy-900 font-medium"
                >
                  {RESOURCE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-navy-900 block mb-1">
                Topic Tags (comma-separated keywords)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="e.g. Asymptotic Notation, Recursion, Model Papers, Graph Traversals"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200/60 text-teal-900 text-xs flex items-start gap-2.5">
            <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Quality Moderation:</strong> Submissions are stored securely and queued for review. Once verified by an academic administrator, your material will be live in the search library for all students.
            </p>
          </div>

          {/* Action button */}
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isUploading}
              className="px-6 py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-subtle flex items-center gap-2 transition-all hover:scale-[1.01]"
            >
              {isUploading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  <span>Uploading Document to Storage...</span>
                </>
              ) : (
                <>
                  <span>Submit Resource for Review</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </form>
      )}

    </div>
  );
};
export default SubmitResourcePage;
