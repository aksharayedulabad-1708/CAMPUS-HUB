import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Download, 
  Eye, 
  Bookmark, 
  BookmarkCheck, 
  User,
  Star,
  ThumbsUp
} from 'lucide-react';
import type { AcademicResource } from '../../types';
import { useResources } from '../../context/ResourceContext';

interface ResourceCardProps {
  resource: AcademicResource;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({ resource }) => {
  const { downloadResourceFile, bookmarkedIds, toggleBookmark, upvoteResource } = useResources();
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const isBookmarked = bookmarkedIds.includes(resource.id);

  const handleUpvote = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!hasUpvoted) {
      upvoteResource(resource.id);
      setHasUpvoted(true);
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Lecture Notes':
        return 'bg-teal-50 text-teal-800 border-teal-200/70';
      case 'Previous Question Papers':
        return 'bg-amber-50 text-amber-800 border-amber-200/70';
      case 'Syllabus':
        return 'bg-slate-100 text-slate-800 border-slate-200/70';
      case 'Timetable':
        return 'bg-sky-50 text-sky-800 border-sky-200/70';
      case 'Lab Manual':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200/70';
      case 'Exam Prep Guide':
        return 'bg-indigo-50 text-indigo-800 border-indigo-200/70';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const currentUpvotes = (resource.upvotesCount || 0) + (hasUpvoted ? 1 : 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 hover:border-teal-500/50 p-5 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col justify-between group">
      
      {/* Top row: Category tag & Actions (Bookmark & Upvote) */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getCategoryColor(resource.category)}`}>
              {resource.category}
            </span>
            <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
              {resource.branch} • Sem {resource.semester}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {/* Upvote button */}
            <button
              onClick={handleUpvote}
              className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg border transition-all ${
                hasUpvoted 
                  ? 'bg-amber-50 text-amber-700 border-amber-200 shadow-2xs' 
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200'
              }`}
              title="Upvote this helpful resource"
            >
              <ThumbsUp className={`w-3 h-3 ${hasUpvoted ? 'fill-amber-500 text-amber-600' : ''}`} />
              <span>{currentUpvotes}</span>
            </button>

            {/* Bookmark button */}
            <button
              onClick={() => toggleBookmark(resource.id)}
              className={`p-1.5 rounded-lg transition-colors ${
                isBookmarked 
                  ? 'text-teal-700 bg-teal-50 hover:bg-teal-100' 
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
              }`}
              title={isBookmarked ? 'Remove bookmark' : 'Save resource'}
              aria-label="Toggle bookmark"
            >
              {isBookmarked ? <BookmarkCheck className="w-4 h-4 fill-teal-600" /> : <Bookmark className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Title */}
        <Link 
          to={`/library/${resource.id}`}
          className="block group-hover:text-teal-700 transition-colors"
        >
          <h3 className="text-base font-bold text-navy-950 leading-snug line-clamp-2">
            {resource.title}
          </h3>
        </Link>

        {/* Subject code, Name & Star Rating */}
        <div className="flex items-center justify-between mt-1.5 text-xs">
          <div className="flex items-center gap-1.5 text-slate-500 font-medium truncate max-w-[190px]">
            <span className="font-bold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded text-[11px] shrink-0 border border-teal-100">
              {resource.subjectCode}
            </span>
            <span className="truncate">{resource.subject}</span>
          </div>

          <div className="flex items-center gap-1 text-amber-500 text-xs font-bold shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-slate-700">{resource.rating || 4.8}</span>
            <span className="text-[10px] text-slate-400 font-normal">({resource.ratingsCount || 12})</span>
          </div>
        </div>

        {/* Description snippet */}
        <p className="mt-2.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
          {resource.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mt-3">
          {resource.tags.slice(0, 3).map((tag, i) => (
            <span key={i} className="text-[10px] bg-slate-50 text-slate-500 px-2 py-0.5 rounded border border-slate-100">
              #{tag}
            </span>
          ))}
          {resource.tags.length > 3 && (
            <span className="text-[10px] text-slate-400 self-center">
              +{resource.tags.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Bottom meta & Actions */}
      <div className="pt-4 mt-4 border-t border-slate-100 space-y-3">
        {/* Contributor and specs */}
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5 truncate max-w-[170px]" title={resource.uploaderName}>
            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{resource.uploaderName}</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-400 shrink-0">
            <span>{resource.fileSize}</span>
            <span>•</span>
            <span>{resource.pageCount} pgs</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <Link
            to={`/library/${resource.id}`}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-slate-700 bg-slate-100/90 hover:bg-slate-200 hover:text-navy-950 border border-slate-200/60 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </Link>
          <button
            onClick={() => downloadResourceFile(resource)}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-white bg-navy-950 hover:bg-teal-700 transition-colors shadow-subtle"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

    </div>
  );
};
