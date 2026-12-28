import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Search, 
  RotateCcw, 
  BookOpen, 
  Upload, 
  X,
  LayoutGrid,
  List,
  Download,
  Eye
} from 'lucide-react';
import { useResources } from '../context/ResourceContext';
import { ResourceCard } from '../components/common/ResourceCard';
import { 
  BRANCHES, 
  ACADEMIC_YEARS, 
  RESOURCE_CATEGORIES 
} from '../data/mockData';

export const LibraryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { approvedResources, downloadResourceFile, bookmarkedIds } = useResources();

  const queryParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || 'All';
  const branchParam = searchParams.get('branch') || 'All';
  const yearParam = searchParams.get('year') || 'All';
  const semParam = searchParams.get('semester') || 'All';
  const sortParam = (searchParams.get('sort') as any) || 'recent';

  const [searchQuery, setSearchQuery] = useState(queryParam);
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryParam);
  const [selectedBranch, setSelectedBranch] = useState<string>(branchParam);
  const [selectedYear, setSelectedYear] = useState<string>(yearParam);
  const [selectedSemester, setSelectedSemester] = useState<string>(semParam);
  const [sortBy, setSortBy] = useState<'recent' | 'downloads' | 'views' | 'title' | 'rating' | 'upvotes'>(sortParam);
  const [onlyBookmarked, setOnlyBookmarked] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Synchronize state with URL search params
  useEffect(() => {
    if (searchParams.get('q') !== null) setSearchQuery(searchParams.get('q') || '');
    if (searchParams.get('category')) setSelectedCategory(searchParams.get('category') || 'All');
    if (searchParams.get('branch')) setSelectedBranch(searchParams.get('branch') || 'All');
    if (searchParams.get('year')) setSelectedYear(searchParams.get('year') || 'All');
  }, [searchParams]);

  const filteredResources = useMemo(() => {
    const list = approvedResources.filter(res => {
      // 0. Bookmarks only filter
      if (onlyBookmarked && !bookmarkedIds.includes(res.id)) {
        return false;
      }

      // 1. Text Search matching title, subject, code, description, and tags
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesText = 
          res.title.toLowerCase().includes(q) ||
          res.subject.toLowerCase().includes(q) ||
          res.subjectCode.toLowerCase().includes(q) ||
          res.description.toLowerCase().includes(q) ||
          res.tags.some(t => t.toLowerCase().includes(q));
        if (!matchesText) return false;
      }

      // 2. Category filter
      if (selectedCategory !== 'All' && res.category !== selectedCategory) {
        return false;
      }

      // 3. Branch filter
      if (selectedBranch !== 'All' && res.branch !== selectedBranch) {
        return false;
      }

      // 4. Academic Year filter
      if (selectedYear !== 'All' && res.year !== selectedYear) {
        return false;
      }

      // 5. Semester filter
      if (selectedSemester !== 'All' && res.semester.toString() !== selectedSemester) {
        return false;
      }

      return true;
    });

    // Sorting
    return list.sort((a, b) => {
      if (sortBy === 'rating') {
        return (b.rating || 0) - (a.rating || 0);
      }
      if (sortBy === 'upvotes') {
        return (b.upvotesCount || 0) - (a.upvotesCount || 0);
      }
      if (sortBy === 'downloads') {
        return b.downloadsCount - a.downloadsCount;
      }
      if (sortBy === 'views') {
        return b.viewsCount - a.viewsCount;
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      // 'recent' by default
      return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
    });
  }, [approvedResources, searchQuery, selectedCategory, selectedBranch, selectedYear, selectedSemester, sortBy, onlyBookmarked, bookmarkedIds]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedBranch('All');
    setSelectedYear('All');
    setSelectedSemester('All');
    setSortBy('recent');
    setOnlyBookmarked(false);
    setSearchParams({});
  };

  const hasActiveFilters = 
    searchQuery || 
    selectedCategory !== 'All' || 
    selectedBranch !== 'All' || 
    selectedYear !== 'All' || 
    selectedSemester !== 'All';

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-black text-navy-950 tracking-tight">
              Academic Resource Library
            </h1>
            <span className="bg-teal-50 text-teal-800 border border-teal-200/80 text-xs px-2.5 py-0.5 rounded-full font-bold">
              {approvedResources.length} Verified Materials
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Search, filter, preview, and download official syllabus documents, lecture notes, lab manuals, and previous examination papers.
          </p>
        </div>

        <Link
          to="/submit"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-navy-950 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-subtle transition-all self-start sm:self-auto"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Material</span>
        </Link>
      </div>

      {/* Search and Filters Control Panel */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-card space-y-4">
        
        {/* Search input with view toggle */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by keywords, subject code, or topic (e.g. 'Trees', 'OS Solved', 'CS201', 'Calculus')..."
              className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs sm:text-sm placeholder-slate-400 focus:outline-none focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy-950"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Grid vs List View Mode Toggle */}
          <div className="hidden sm:flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'grid' 
                  ? 'bg-white text-navy-950 shadow-subtle' 
                  : 'text-slate-500 hover:text-navy-950'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'list' 
                  ? 'bg-white text-navy-950 shadow-subtle' 
                  : 'text-slate-500 hover:text-navy-950'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dropdowns row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {/* Branch filter */}
          <div>
            <label className="text-[11px] font-bold text-slate-500 block mb-1">Branch</label>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-violet-500 focus:bg-white"
            >
              <option value="All">All Branches</option>
              {BRANCHES.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          {/* Academic Year filter */}
          <div>
            <label className="text-[11px] font-bold text-slate-500 block mb-1">Academic Year</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-violet-500 focus:bg-white"
            >
              <option value="All">All Years</option>
              {ACADEMIC_YEARS.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* Semester filter */}
          <div>
            <label className="text-[11px] font-bold text-slate-500 block mb-1">Semester</label>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-violet-500 focus:bg-white"
            >
              <option value="All">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                <option key={s} value={s.toString()}>Semester {s}</option>
              ))}
            </select>
          </div>

          {/* Category filter dropdown */}
          <div>
            <label className="text-[11px] font-bold text-slate-500 block mb-1">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-violet-500 focus:bg-white"
            >
              <option value="All">All Categories</option>
              {RESOURCE_CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Sort By dropdown */}
          <div className="col-span-2 sm:col-span-1">
            <label className="text-[11px] font-bold text-slate-500 block mb-1">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-violet-500 focus:bg-white"
            >
              <option value="recent">Most Recent</option>
              <option value="rating">Top Rated (★)</option>
              <option value="upvotes">Most Upvoted (▲)</option>
              <option value="downloads">Most Downloaded</option>
              <option value="views">Most Viewed</option>
              <option value="title">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Category Pills & Bookmark filter (Desktop & Tablet view) */}
        <div className="pt-2 border-t border-slate-100 hidden sm:flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              selectedCategory === 'All' && !onlyBookmarked
                ? 'bg-navy-950 text-white shadow-subtle'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-navy-950'
            }`}
          >
            All Resources
          </button>
          <button
            onClick={() => setOnlyBookmarked(!onlyBookmarked)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1 ${
              onlyBookmarked
                ? 'bg-amber-600 text-white shadow-subtle'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-navy-950'
            }`}
          >
            <span>Saved Bookmarks</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${onlyBookmarked ? 'bg-amber-700 text-white' : 'bg-slate-200 text-slate-700'}`}>
              {bookmarkedIds.length}
            </span>
          </button>
          {RESOURCE_CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat && !onlyBookmarked
                  ? 'bg-teal-700 text-white shadow-subtle'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-navy-950'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Active Filters status row with Removable Badges */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-slate-400 font-semibold mr-1">Active Filters:</span>
              
              {searchQuery && (
                <span className="inline-flex items-center gap-1 bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded-lg text-[11px] font-bold">
                  Query: "{searchQuery}"
                  <button onClick={() => setSearchQuery('')} className="hover:text-teal-950">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedBranch !== 'All' && (
                <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg text-[11px] font-bold">
                  Branch: {selectedBranch}
                  <button onClick={() => setSelectedBranch('All')} className="hover:text-slate-900">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedYear !== 'All' && (
                <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg text-[11px] font-bold">
                  Year: {selectedYear}
                  <button onClick={() => setSelectedYear('All')} className="hover:text-slate-900">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedSemester !== 'All' && (
                <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg text-[11px] font-bold">
                  Semester: {selectedSemester}
                  <button onClick={() => setSelectedSemester('All')} className="hover:text-slate-900">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedCategory !== 'All' && (
                <span className="inline-flex items-center gap-1 bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded-lg text-[11px] font-bold">
                  Category: {selectedCategory}
                  <button onClick={() => setSelectedCategory('All')} className="hover:text-teal-950">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>

            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1 text-teal-700 hover:text-teal-900 font-bold transition-colors ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>
          Showing <strong>{filteredResources.length}</strong> of {approvedResources.length} approved documents
        </span>
        <span className="capitalize font-medium">Sorted by: {sortBy}</span>
      </div>

      {/* Content Rendering: Grid vs List Mode */}
      {filteredResources.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center space-y-3 shadow-card">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-navy-950">No approved resources found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            We couldn't find any study materials matching your selected filters. Try broadening your branch or subject selection.
          </p>
          <button
            onClick={handleResetFilters}
            className="mt-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResources.map(resource => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      ) : (
        /* Table / List View */
        <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Subject & Code</th>
                  <th className="py-3 px-4">Document Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Year / Sem</th>
                  <th className="py-3 px-4">Contributor</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredResources.map(res => (
                  <tr key={res.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-teal-800 whitespace-nowrap">
                      <span className="bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                        {res.subjectCode}
                      </span>
                      <p className="text-[11px] font-sans font-normal text-slate-500 mt-0.5">{res.subject}</p>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-navy-950 max-w-xs">
                      <Link to={`/library/${res.id}`} className="hover:text-teal-700 line-clamp-2">
                        {res.title}
                      </Link>
                      <p className="text-[11px] text-slate-400 font-normal mt-0.5">{res.fileSize} • {res.pageCount} pages</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                        {res.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-medium text-slate-600">
                      {res.branch} • {res.year} (S{res.semester})
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-500 text-[11px]">
                      {res.uploaderName}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/library/${res.id}`}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                          title="Preview document"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => downloadResourceFile(res)}
                          className="p-1.5 rounded-lg bg-navy-950 hover:bg-teal-700 text-white shadow-subtle transition-all"
                          title="Download document"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
