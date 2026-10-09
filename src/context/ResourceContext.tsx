import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AcademicResource, AcademicYear, Branch, ResourceStatus, InAppNotification } from '../types';
import { INITIAL_RESOURCES, INITIAL_NOTIFICATIONS } from '../data/mockData';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { generateAcademicPdfBlob } from '../utils/pdfGenerator';

interface ResourceContextType {
  resources: AcademicResource[];
  approvedResources: AcademicResource[];
  pendingResources: AcademicResource[];
  rejectedResources: AcademicResource[];
  bookmarkedIds: string[];
  notifications: InAppNotification[];
  unreadNotificationsCount: number;
  toggleBookmark: (id: string) => void;
  getResourceById: (id: string) => AcademicResource | undefined;
  getRecommendedResources: (year: AcademicYear, branch: Branch, semester: number) => AcademicResource[];
  getRecentApprovedResources: (limit?: number) => AcademicResource[];
  submitResource: (
    resourceData: Omit<AcademicResource, 'id' | 'status' | 'downloadsCount' | 'viewsCount' | 'uploadedAt'>,
    file?: File
  ) => Promise<AcademicResource>;
  approveResource: (id: string) => Promise<void>;
  rejectResource: (id: string, reason: string) => Promise<void>;
  updateResourceMetadata: (id: string, updates: Partial<AcademicResource>) => Promise<void>;
  deleteResource: (id: string) => Promise<void>;
  downloadResourceFile: (resource: AcademicResource) => void;
  incrementViews: (id: string) => void;
  rateResource: (id: string, rating: number) => Promise<void>;
  upvoteResource: (id: string) => Promise<void>;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  addNotification: (notif: Omit<InAppNotification, 'id' | 'timestamp' | 'read'>) => void;
  getResourceBlobUrl: (resource: AcademicResource) => string;
}

const STORAGE_RESOURCES_KEY = 'campushub_resources_data';
const STORAGE_BOOKMARKS_KEY = 'campushub_bookmarked_ids';
const STORAGE_NOTIFS_KEY = 'campushub_notifications_data';

const ResourceContext = createContext<ResourceContextType | undefined>(undefined);

// Cache generated blob URLs in memory to avoid repeated reconstructions
const blobUrlCache = new Map<string, string>();

export const ResourceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [resources, setResources] = useState<AcademicResource[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_RESOURCES_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // fallback
    }
    return INITIAL_RESOURCES;
  });

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BOOKMARKS_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // fallback
    }
    return ['res-001', 'res-002'];
  });

  const [notifications, setNotifications] = useState<InAppNotification[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_NOTIFS_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // fallback
    }
    return INITIAL_NOTIFICATIONS;
  });

  // Fetch approved resources from Supabase if configured
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const fetchSupabaseResources = async () => {
      try {
        const { data, error } = await supabase
          .from('resources')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          const mapped: AcademicResource[] = data.map((r: any) => ({
            id: r.id,
            title: r.title,
            description: r.description,
            subject: r.subject,
            subjectCode: r.subject_code,
            year: r.year,
            branch: r.branch,
            semester: r.semester,
            category: r.category,
            fileName: r.file_name,
            fileSize: r.file_size,
            fileType: r.file_type || 'pdf',
            pageCount: r.page_count || 12,
            uploaderName: r.uploader_name,
            uploaderRole: r.uploader_role,
            uploaderId: r.uploader_id,
            uploadedAt: r.created_at ? r.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
            status: r.status,
            rejectionReason: r.rejection_reason,
            downloadsCount: r.downloads_count || 0,
            viewsCount: r.views_count || 0,
            tags: r.tags || [],
            contentSummary: r.content_summary,
            fileUrl: r.file_url,
            rating: r.rating || 4.8,
            ratingsCount: r.ratings_count || 12,
            upvotesCount: r.upvotes_count || 24,
          }));

          setResources(mapped);
        }
      } catch (err) {
        console.warn('Could not query resources from Supabase:', err);
      }
    };

    fetchSupabaseResources();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RESOURCES_KEY, JSON.stringify(resources));
    } catch (e) {
      console.error('Failed to save resources', e);
    }
  }, [resources]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(bookmarkedIds));
    } catch (e) {
      console.error('Failed to save bookmarks', e);
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTIFS_KEY, JSON.stringify(notifications));
    } catch (e) {
      console.error('Failed to save notifications', e);
    }
  }, [notifications]);

  const approvedResources = resources.filter(r => r.status === 'approved');
  const pendingResources = resources.filter(r => r.status === 'pending');
  const rejectedResources = resources.filter(r => r.status === 'rejected');

  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  const toggleBookmark = (id: string) => {
    setBookmarkedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const getResourceById = (id: string) => {
    return resources.find(r => r.id === id);
  };

  const incrementViews = (id: string) => {
    setResources(prev =>
      prev.map(r => r.id === id ? { ...r, viewsCount: r.viewsCount + 1 } : r)
    );

    if (isSupabaseConfigured) {
      Promise.resolve(supabase.rpc('increment_resource_views', { res_id: id })).catch(() => {});
    }
  };

  const rateResource = async (id: string, newRating: number) => {
    setResources(prev =>
      prev.map(r => {
        if (r.id !== id) return r;
        const currentRating = r.rating || 4.8;
        const count = r.ratingsCount || 10;
        const updatedRating = Number(((currentRating * count + newRating) / (count + 1)).toFixed(1));
        return {
          ...r,
          rating: updatedRating,
          ratingsCount: count + 1,
        };
      })
    );
  };

  const upvoteResource = async (id: string) => {
    setResources(prev =>
      prev.map(r => {
        if (r.id !== id) return r;
        return {
          ...r,
          upvotesCount: (r.upvotesCount || 0) + 1,
        };
      })
    );
  };

  const addNotification = (notif: Omit<InAppNotification, 'id' | 'timestamp' | 'read'>) => {
    const newEntry: InAppNotification = {
      ...notif,
      id: `notif-${Date.now()}`,
      timestamp: 'Just now',
      read: false,
    };
    setNotifications(prev => [newEntry, ...prev]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const getRecommendedResources = useCallback((year: AcademicYear, branch: Branch, semester: number) => {
    const matched = approvedResources.filter(r => 
      (r.year === year && r.branch === branch && (r.semester === semester || Math.abs(r.semester - semester) <= 1))
    );

    if (matched.length < 3) {
      const branchMatches = approvedResources.filter(r => 
        r.branch === branch && !matched.some(m => m.id === r.id)
      );
      const yearMatches = approvedResources.filter(r =>
        r.year === year && !matched.some(m => m.id === r.id) && !branchMatches.some(b => b.id === r.id)
      );
      return [...matched, ...branchMatches, ...yearMatches].slice(0, 6);
    }

    return matched.slice(0, 6);
  }, [approvedResources]);

  const getRecentApprovedResources = useCallback((limit = 4) => {
    return [...approvedResources]
      .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
      .slice(0, limit);
  }, [approvedResources]);

  const getResourceBlobUrl = (resource: AcademicResource): string => {
    if (resource.fileUrl && resource.fileUrl.startsWith('http')) {
      return resource.fileUrl;
    }

    if (blobUrlCache.has(resource.id)) {
      return blobUrlCache.get(resource.id)!;
    }

    // Generate real PDF blob
    const pdfBlob = generateAcademicPdfBlob(resource);
    const blobUrl = URL.createObjectURL(pdfBlob);
    blobUrlCache.set(resource.id, blobUrl);
    return blobUrl;
  };

  const submitResource = async (
    data: Omit<AcademicResource, 'id' | 'status' | 'downloadsCount' | 'viewsCount' | 'uploadedAt'>,
    file?: File
  ): Promise<AcademicResource> => {
    let finalFileUrl = data.fileUrl;

    // 1. If real File is provided and Supabase is configured, upload to Supabase Storage
    if (file && isSupabaseConfigured) {
      try {
        const fileExt = file.name.split('.').pop() || 'pdf';
        const storagePath = `uploads/${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('academic-documents')
          .upload(storagePath, file, {
            contentType: file.type || 'application/pdf',
            upsert: true,
          });

        if (!uploadError) {
          const { data: urlData } = supabase.storage
            .from('academic-documents')
            .getPublicUrl(storagePath);

          if (urlData?.publicUrl) {
            finalFileUrl = urlData.publicUrl;
          }
        } else {
          console.warn('Supabase storage upload notice:', uploadError.message);
        }
      } catch (err) {
        console.warn('Failed to upload file to Supabase storage, using blob URL fallback', err);
      }
    }

    const newResource: AcademicResource = {
      ...data,
      id: `res-${Date.now()}`,
      status: 'pending',
      downloadsCount: 0,
      viewsCount: 1,
      rating: 5.0,
      ratingsCount: 1,
      upvotesCount: 1,
      uploadedAt: new Date().toISOString().split('T')[0],
      fileUrl: finalFileUrl,
    };

    // Cache the file object URL locally so user can immediately view their uploaded file
    if (file) {
      const localFileBlobUrl = URL.createObjectURL(file);
      blobUrlCache.set(newResource.id, localFileBlobUrl);
      if (!newResource.fileUrl) {
        newResource.fileUrl = localFileBlobUrl;
      }
    } else {
      const generatedBlobUrl = getResourceBlobUrl(newResource);
      newResource.fileUrl = generatedBlobUrl;
    }

    // Save to Supabase Postgres if configured
    if (isSupabaseConfigured) {
      try {
        await supabase.from('resources').insert({
          id: newResource.id,
          title: newResource.title,
          description: newResource.description,
          subject: newResource.subject,
          subject_code: newResource.subjectCode,
          year: newResource.year,
          branch: newResource.branch,
          semester: newResource.semester,
          category: newResource.category,
          file_name: newResource.fileName,
          file_size: newResource.fileSize,
          file_type: newResource.fileType,
          page_count: newResource.pageCount,
          uploader_name: newResource.uploaderName,
          uploader_role: newResource.uploaderRole,
          uploader_id: newResource.uploaderId,
          status: 'pending',
          tags: newResource.tags,
          content_summary: newResource.contentSummary,
          file_url: newResource.fileUrl,
        });
      } catch (e) {
        console.warn('Could not insert resource to Supabase DB:', e);
      }
    }

    setResources(prev => [newResource, ...prev]);
    return newResource;
  };

  const approveResource = async (id: string) => {
    const target = resources.find(r => r.id === id);

    setResources(prev =>
      prev.map(r => r.id === id ? { ...r, status: 'approved' as ResourceStatus, rejectionReason: undefined } : r)
    );

    if (target) {
      addNotification({
        title: `Resource Approved: ${target.subjectCode}`,
        message: `"${target.title}" was verified and published to the academic library!`,
        type: 'approval',
        linkUrl: `/library/${target.id}`,
      });
    }

    if (isSupabaseConfigured) {
      try {
        await supabase.from('resources').update({ status: 'approved', rejection_reason: null }).eq('id', id);
      } catch (e) {
        console.warn('Supabase approve error', e);
      }
    }
  };

  const rejectResource = async (id: string, reason: string) => {
    const target = resources.find(r => r.id === id);

    setResources(prev =>
      prev.map(r => r.id === id ? { ...r, status: 'rejected' as ResourceStatus, rejectionReason: reason } : r)
    );

    if (target) {
      addNotification({
        title: `Submission Feedback: ${target.subjectCode}`,
        message: `"${target.title}" was rejected: ${reason}`,
        type: 'rejection',
      });
    }

    if (isSupabaseConfigured) {
      try {
        await supabase.from('resources').update({ status: 'rejected', rejection_reason: reason }).eq('id', id);
      } catch (e) {
        console.warn('Supabase reject error', e);
      }
    }
  };

  const updateResourceMetadata = async (id: string, updates: Partial<AcademicResource>) => {
    setResources(prev =>
      prev.map(r => r.id === id ? { ...r, ...updates } : r)
    );

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('resources')
          .update({
            title: updates.title,
            subject: updates.subject,
            subject_code: updates.subjectCode,
            category: updates.category,
            year: updates.year,
            branch: updates.branch,
            semester: updates.semester,
            description: updates.description,
            updated_at: new Date().toISOString(),
          })
          .eq('id', id);
      } catch (e) {
        console.warn('Supabase update metadata error', e);
      }
    }
  };

  const deleteResource = async (id: string) => {
    setResources(prev => prev.filter(r => r.id !== id));

    if (isSupabaseConfigured) {
      try {
        await supabase.from('resources').delete().eq('id', id);
      } catch (e) {
        console.warn('Supabase delete error', e);
      }
    }
  };

  const downloadResourceFile = (resource: AcademicResource) => {
    const blobUrl = getResourceBlobUrl(resource);

    // Trigger genuine browser file download
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = resource.fileName.endsWith('.pdf') ? resource.fileName : `${resource.fileName}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Increment download counter
    setResources(prev =>
      prev.map(r => r.id === resource.id ? { ...r, downloadsCount: r.downloadsCount + 1 } : r)
    );

    if (isSupabaseConfigured) {
      Promise.resolve(supabase.rpc('increment_resource_downloads', { res_id: resource.id })).catch(() => {});
    }
  };

  return (
    <ResourceContext.Provider
      value={{
        resources,
        approvedResources,
        pendingResources,
        rejectedResources,
        bookmarkedIds,
        notifications,
        unreadNotificationsCount,
        toggleBookmark,
        getResourceById,
        getRecommendedResources,
        getRecentApprovedResources,
        submitResource,
        approveResource,
        rejectResource,
        updateResourceMetadata,
        deleteResource,
        downloadResourceFile,
        incrementViews,
        rateResource,
        upvoteResource,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        addNotification,
        getResourceBlobUrl,
      }}
    >
      {children}
    </ResourceContext.Provider>
  );
};

export const useResources = (): ResourceContextType => {
  const context = useContext(ResourceContext);
  if (!context) {
    throw new Error('useResources must be used within a ResourceProvider');
  }
  return context;
};
