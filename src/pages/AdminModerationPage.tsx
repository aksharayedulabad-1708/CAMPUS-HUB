import React, { useState } from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  Download, 
  AlertTriangle, 
  Check, 
  X, 
  Eye, 
  Trash2, 
  Edit3, 
  RotateCcw
} from 'lucide-react';
import { useResources } from '../context/ResourceContext';
import { Link } from 'react-router-dom';
import { BRANCHES, ACADEMIC_YEARS, RESOURCE_CATEGORIES } from '../data/mockData';
import type { AcademicResource, AcademicYear, Branch, ResourceCategory } from '../types';

export const AdminModerationPage: React.FC = () => {
  const { 
    pendingResources, 
    approvedResources, 
    rejectedResources, 
    approveResource, 
    rejectResource, 
    updateResourceMetadata,
    deleteResource, 
    downloadResourceFile,
    getResourceBlobUrl 
  } = useResources();

  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [inspectingResource, setInspectingResource] = useState<AcademicResource | null>(null);
  const [rejectingResource, setRejectingResource] = useState<AcademicResource | null>(null);
  const [editingResource, setEditingResource] = useState<AcademicResource | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  // Edit form state
  const [editTitle, setEditTitle] = useState('');
  const [editSubject, setEditSubject] = useState('');
  const [editSubjectCode, setEditSubjectCode] = useState('');
  const [editYear, setEditYear] = useState<AcademicYear>('2nd Year');
  const [editBranch, setEditBranch] = useState<Branch>('CSE');
  const [editSemester, setEditSemester] = useState<number>(3);
  const [editCategory, setEditCategory] = useState<ResourceCategory>('Lecture Notes');
  const [editDescription, setEditDescription] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleApprove = async (res: AcademicResource) => {
    await approveResource(res.id);
    showToast(`Approved "${res.title}". It is now live in the student library.`);
  };

  const handleOpenRejectModal = (res: AcademicResource) => {
    setRejectingResource(res);
    setRejectionReason('Scan quality is low or handwritten notes are illegible.');
  };

  const handleConfirmReject = async () => {
    if (!rejectingResource || !rejectionReason.trim()) return;
    await rejectResource(rejectingResource.id, rejectionReason.trim());
    showToast(`Rejected "${rejectingResource.title}". Feedback logged for contributor.`);
    setRejectingResource(null);
    setRejectionReason('');
  };

  const handleOpenEditModal = (res: AcademicResource) => {
    setEditingResource(res);
    setEditTitle(res.title);
    setEditSubject(res.subject);
    setEditSubjectCode(res.subjectCode);
    setEditYear(res.year);
    setEditBranch(res.branch);
    setEditSemester(res.semester);
    setEditCategory(res.category);
    setEditDescription(res.description);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingResource) return;

    await updateResourceMetadata(editingResource.id, {
      title: editTitle,
      subject: editSubject,
      subjectCode: editSubjectCode.toUpperCase(),
      year: editYear,
      branch: editBranch,
      semester: editSemester,
      category: editCategory,
      description: editDescription,
    });

    showToast(`Updated metadata for "${editTitle}".`);
    setEditingResource(null);
  };

  const handleDelete = async (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to permanently delete "${title}"?`)) {
      await deleteResource(id);
      showToast(`Deleted resource "${title}".`);
    }
  };

  const totalDecisions = approvedResources.length + rejectedResources.length;
  const approvalRate = totalDecisions > 0 
    ? Math.round((approvedResources.length / totalDecisions) * 100) 
    : 100;

  const quickRejectionTemplates = [
    'Scan quality is low or handwritten notes are illegible.',
    'Duplicate submission: Similar notes already approved for this course code.',
    'Missing core units or incomplete derivations for semester syllabus.',
    'Contains unverified questions or solution discrepancies.',
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-600 text-white p-4 rounded-2xl shadow-elevated flex items-center justify-between text-xs font-bold animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage('')} className="text-white/80 hover:text-white ml-3">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
              Academic Moderation Dashboard
            </h1>
            <span className="bg-rose-100 text-rose-800 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Access</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Review, verify, edit, and approve incoming study materials from students and seniors before publication.
          </p>
        </div>
      </div>

      {/* KPI Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-3xl bg-white border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Pending Review</span>
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          </div>
          <p className="text-2xl font-black text-amber-600">{pendingResources.length}</p>
          <p className="text-[10px] text-slate-400">Awaiting moderator decision</p>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Approved Live</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-navy-900">{approvedResources.length}</p>
          <p className="text-[10px] text-slate-400">Live in digital library</p>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Rejected</span>
            <X className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-black text-rose-600">{rejectedResources.length}</p>
          <p className="text-[10px] text-slate-400">Returned with feedback</p>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Approval Rate</span>
            <span className="text-[11px] font-bold text-teal-600">{approvalRate}%</span>
          </div>
          <p className="text-2xl font-black text-teal-700">{approvalRate}%</p>
          <p className="text-[10px] text-slate-400">Quality pass threshold</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'pending'
              ? 'bg-amber-500 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span>Pending Decisions</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
            activeTab === 'pending' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
          }`}>
            {pendingResources.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('approved')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'approved'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span>Approved Materials</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
            activeTab === 'approved' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
          }`}>
            {approvedResources.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('rejected')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'rejected'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <span>Rejected Archive</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
            activeTab === 'rejected' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
          }`}>
            {rejectedResources.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Pending Queue */}
      {activeTab === 'pending' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-card space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" />
              <h2 className="text-base font-extrabold text-navy-900">Incoming Materials Queue</h2>
            </div>
            <span className="text-xs text-slate-500 font-medium">
              {pendingResources.length} submissions pending review
            </span>
          </div>

          {pendingResources.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <CheckCircle2 className="w-12 h-12 text-teal-600 mx-auto" />
              <h3 className="text-base font-extrabold text-navy-900">All submissions moderated!</h3>
              <p className="text-xs text-slate-500">There are no pending documents waiting for administrator review.</p>
              <Link
                to="/submit"
                className="mt-3 inline-block px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Submit another test resource
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingResources.map((res: AcademicResource) => (
                <div 
                  key={res.id} 
                  className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-teal-300 transition-all shadow-2xs space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                          Pending Moderation
                        </span>
                        <span className="text-[10px] font-bold bg-teal-50 border border-teal-200/60 text-teal-800 px-2.5 py-0.5 rounded-full">
                          {res.category}
                        </span>
                        <span className="text-[10px] font-medium text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                          {res.branch} • {res.year} (Sem {res.semester})
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-navy-900 mt-1">{res.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{res.description}</p>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-2">
                        <span><strong>Subject:</strong> {res.subject} ({res.subjectCode})</span>
                        <span>•</span>
                        <span><strong>Contributor:</strong> {res.uploaderName} ({res.uploaderRole})</span>
                        <span>•</span>
                        <span><strong>Submitted:</strong> {res.uploadedAt}</span>
                        <span>•</span>
                        <span><strong>File:</strong> {res.fileName} ({res.fileSize})</span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-row md:flex-col items-center gap-2 shrink-0 self-end md:self-start">
                      <button
                        onClick={() => setInspectingResource(res)}
                        className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                        title="Inspect full document"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>

                      <button
                        onClick={() => handleOpenEditModal(res)}
                        className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                        title="Edit metadata"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        onClick={() => handleApprove(res)}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>

                      <button
                        onClick={() => handleOpenRejectModal(res)}
                        className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Approved Live Materials */}
      {activeTab === 'approved' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <h2 className="text-base font-bold text-navy-900">Approved Live Library Materials</h2>
            </div>
            <span className="text-xs text-slate-500">
              {approvedResources.length} published documents
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {approvedResources.map(res => (
              <div key={res.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold bg-teal-50 border border-teal-200/60 text-teal-800 px-2 py-0.5 rounded-md">
                      {res.subjectCode}
                    </span>
                    <Link to={`/library/${res.id}`} className="text-xs font-extrabold text-navy-900 hover:text-teal-700">
                      {res.title}
                    </Link>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {res.subject} • Contributed by {res.uploaderName} • {res.downloadsCount} downloads • {res.viewsCount} views
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/library/${res.id}`}
                    className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
                  >
                    View
                  </Link>
                  <button
                    onClick={() => handleOpenEditModal(res)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                    title="Edit metadata"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleOpenRejectModal(res)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                    title="Revoke approval"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Rejected Archive */}
      {activeTab === 'rejected' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <X className="w-4 h-4 text-rose-600" />
              <h2 className="text-base font-bold text-navy-900">Rejected Submissions Archive</h2>
            </div>
            <span className="text-xs text-slate-500">
              {rejectedResources.length} rejected materials
            </span>
          </div>

          {rejectedResources.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              No rejected documents in the archive.
            </p>
          ) : (
            <div className="space-y-3">
              {rejectedResources.map(res => (
                <div key={res.id} className="p-4 rounded-2xl bg-rose-50/40 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-navy-900">{res.title}</p>
                    <p className="text-[11px] text-slate-500">{res.subject} ({res.subjectCode}) • Contributor: {res.uploaderName}</p>
                    {res.rejectionReason && (
                      <p className="text-[11px] text-rose-700 bg-rose-100/70 p-1.5 rounded-lg border border-rose-200 font-medium">
                        <strong>Feedback:</strong> {res.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleApprove(res)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                      title="Re-approve"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => handleDelete(res.id, res.title)}
                      className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg"
                      title="Permanently Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Rejection Modal with Structured Templates */}
      {rejectingResource && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <h3 className="text-base font-bold text-navy-900">Reject Submission</h3>
              </div>
              <button onClick={() => setRejectingResource(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Rejecting <strong className="text-navy-900">"{rejectingResource.title}"</strong>. Please select or write a reason so contributor <strong>{rejectingResource.uploaderName}</strong> knows how to improve it.
            </p>

            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-500 uppercase">Quick Reason Presets</label>
              <div className="space-y-1.5">
                {quickRejectionTemplates.map((template, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setRejectionReason(template)}
                    className={`w-full text-left p-2 rounded-xl text-xs border transition-colors ${
                      rejectionReason === template 
                        ? 'bg-rose-50 border-rose-300 text-rose-900 font-bold' 
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {template}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase block mb-1">
                Custom Feedback Reason:
              </label>
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain what needs fixing (e.g. upload sharper scans or include Unit 4)..."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setRejectingResource(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                disabled={!rejectionReason.trim()}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold shadow-sm"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Metadata Modal */}
      {editingResource && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-teal-600" />
                <h3 className="text-base font-extrabold text-navy-900">Edit Resource Metadata</h3>
              </div>
              <button onClick={() => setEditingResource(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-navy-900 block mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-navy-900 block mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={editSubject}
                    onChange={(e) => setEditSubject(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-navy-900 block mb-1">Subject Code</label>
                  <input
                    type="text"
                    required
                    value={editSubjectCode}
                    onChange={(e) => setEditSubjectCode(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy-900 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-navy-900 block mb-1">Year</label>
                  <select
                    value={editYear}
                    onChange={(e) => setEditYear(e.target.value as AcademicYear)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy-900 font-medium"
                  >
                    {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-navy-900 block mb-1">Branch</label>
                  <select
                    value={editBranch}
                    onChange={(e) => setEditBranch(e.target.value as Branch)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy-900 font-medium"
                  >
                    {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-navy-900 block mb-1">Semester</label>
                  <select
                    value={editSemester}
                    onChange={(e) => setEditSemester(parseInt(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy-900 font-medium"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Sem {s}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-navy-900 block mb-1">Category</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as ResourceCategory)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy-900 font-medium"
                >
                  {RESOURCE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingResource(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-subtle"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspect Document Modal */}
      {inspectingResource && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-navy-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-6 bg-gradient-to-r from-navy-950 via-navy-900 to-slate-900 text-white flex items-center justify-between border-b border-navy-800">
              <div>
                <span className="text-[10px] uppercase font-bold text-teal-300">Document Inspection</span>
                <h3 className="text-base font-extrabold text-white mt-0.5">{inspectingResource.title}</h3>
              </div>
              <button onClick={() => setInspectingResource(null)} className="text-white/80 hover:text-white p-2">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
                <div>
                  <span className="text-slate-400 font-semibold">Subject:</span>
                  <p className="font-bold text-navy-900">{inspectingResource.subject} ({inspectingResource.subjectCode})</p>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold">Academic Scope:</span>
                  <p className="font-bold text-navy-900">{inspectingResource.branch} • {inspectingResource.year} (Sem {inspectingResource.semester})</p>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold">Uploader:</span>
                  <p className="font-bold text-navy-900">{inspectingResource.uploaderName}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold">File Info:</span>
                  <p className="font-bold text-navy-900">{inspectingResource.fileName} ({inspectingResource.fileSize})</p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase mb-1">Description:</h4>
                <p className="p-3 bg-slate-50 rounded-xl text-slate-700 leading-relaxed">
                  {inspectingResource.description}
                </p>
              </div>

              {/* Quick Preview Embed */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <div className="bg-slate-100 p-2 text-[11px] font-bold text-slate-600 flex justify-between items-center">
                  <span>Attached File Preview</span>
                  <button
                    onClick={() => downloadResourceFile(inspectingResource)}
                    className="text-teal-700 hover:underline flex items-center gap-1 font-bold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Original</span>
                  </button>
                </div>
                <iframe
                  src={`${getResourceBlobUrl(inspectingResource)}#toolbar=0`}
                  className="w-full h-64 bg-white"
                  title="PDF Inspection"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => setInspectingResource(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-xl"
              >
                Close Inspector
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleOpenRejectModal(inspectingResource);
                    setInspectingResource(null);
                  }}
                  className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold"
                >
                  Reject with Reason
                </button>
                <button
                  onClick={() => {
                    handleApprove(inspectingResource);
                    setInspectingResource(null);
                  }}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm"
                >
                  Approve Publication
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
