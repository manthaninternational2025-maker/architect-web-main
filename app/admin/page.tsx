"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { useJournalData } from "@/context/JournalDataContext";
import { openArticlePdf, openSubmissionDocument, downloadSubmissionDocument } from "@/utils/pdfHelper";
import { saveArticlePdfToIdb, getAllArticlePdfsFromIdb, deleteArticlePdfFromIdb } from "@/utils/pdfStorage";
import { companyInfo } from "@/data/companyInfo";
import { resources } from "@/data/resources";
import {
  LayoutDashboard,
  Settings,
  Home,
  FileText,
  Layers,
  Users,
  BookOpen,
  Shield,
  Phone,
  Mail,
  Menu,
  Megaphone,
  User,
  LogOut,
  Eye,
  Download,
  Plus,
  Search,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  GripVertical,
  Move,
  Edit3,
  Trash2,
  Save,
  Lock,
  KeyRound,
  FileCheck,
  CheckSquare,
  Globe,
  MapPin,
  Clock,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Send,
  ExternalLink,
  UploadCloud,
  Paperclip,
  X,
  FileUp,
  Camera,
  Image as ImageIcon,
} from "lucide-react";

type NavTab =
  | "dashboard"
  | "settings"
  | "homepage"
  | "articles"
  | "archives"
  | "editorial"
  | "instructions"
  | "ethics"
  | "contact"
  | "messages"
  | "sidebar-menu"
  | "announcement"
  | "profile";

export default function AdminPage() {
  const router = useRouter();
  const {
    isAuthenticated,
    adminUser,
    openAuthModal,
    logout,
    updateAdminProfile,
    updateAdminPassword,
  } = useAdminAuth();

  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // -------------------------------------------------------------
  // PERSISTENT LIVE JOURNAL DATA CONTEXT
  // -------------------------------------------------------------
  const {
    settings,
    updateSettings,
    announcement,
    updateAnnouncement,
    homepage,
    updateHomepage,
    articles: articlesList,
    addArticle,
    updateArticle,
    deleteArticle,
    reorderArticles,
    issues: issuesList,
    addIssue,
    updateIssue,
    deleteIssue,
    members: editorialMembers,
    addMember,
    updateMember,
    deleteMember,
    reorderMembers,
    instructions,
    updateInstructions,
    ethics,
    updateEthics,
    contact,
    updateContact,
    sidebarConfig,
    updateSidebarConfig,
    messages: messagesList,
    addMessage,
    toggleMessageRead,
    deleteMessage,
    resetToDefaults,
    saveAllLive,
    persistentCloud,
  } = useJournalData();

  // Local form states synced with persistent JournalDataContext
  const userHasEdited = useRef<Record<string, boolean>>({});

  const [settingsForm, _setSettingsForm] = useState(settings);
  const setSettingsForm = (updater: any) => {
    userHasEdited.current.settings = true;
    _setSettingsForm(updater);
  };

  const [homepageState, _setHomepageState] = useState(homepage);
  const setHomepageState = (updater: any) => {
    userHasEdited.current.homepage = true;
    _setHomepageState(updater);
  };

  const [announcementState, _setAnnouncementState] = useState(announcement);
  const setAnnouncementState = (updater: any) => {
    userHasEdited.current.announcement = true;
    _setAnnouncementState(updater);
  };

  const [instructionsState, _setInstructionsState] = useState(instructions);
  const setInstructionsState = (updater: any) => {
    userHasEdited.current.instructions = true;
    _setInstructionsState(updater);
  };

  const [ethicsState, _setEthicsState] = useState(ethics);
  const setEthicsState = (updater: any) => {
    userHasEdited.current.ethics = true;
    _setEthicsState(updater);
  };

  const [contactState, _setContactState] = useState(contact);
  const setContactState = (updater: any) => {
    userHasEdited.current.contact = true;
    _setContactState(updater);
  };

  const [sidebarMenuState, _setSidebarMenuState] = useState(sidebarConfig);
  const setSidebarMenuState = (updater: any) => {
    userHasEdited.current.sidebar = true;
    _setSidebarMenuState(updater);
  };

  useEffect(() => {
    if (!userHasEdited.current.settings) _setSettingsForm(settings);
  }, [settings]);

  useEffect(() => {
    if (!userHasEdited.current.homepage) _setHomepageState(homepage);
  }, [homepage]);

  useEffect(() => {
    if (!userHasEdited.current.announcement) _setAnnouncementState(announcement);
  }, [announcement]);

  useEffect(() => {
    if (!userHasEdited.current.instructions) _setInstructionsState(instructions);
  }, [instructions]);

  useEffect(() => {
    if (!userHasEdited.current.ethics) _setEthicsState(ethics);
  }, [ethics]);

  useEffect(() => {
    if (!userHasEdited.current.contact) _setContactState(contact);
  }, [contact]);

  useEffect(() => {
    if (!userHasEdited.current.sidebar) _setSidebarMenuState(sidebarConfig);
  }, [sidebarConfig]);

  const [newArticleModal, setNewArticleModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState<any | null>(null);
  const [newArticleForm, setNewArticleForm] = useState({
    title: "",
    authors: "",
    volume: "Volume 1",
    issue: "Issue 1",
    doi: `10.5281/imjsi.2026.01.${articlesList.length + 1}`,
    abstract: "",
    status: "Published",
    pages: "pp. 1-12",
    keywords: "",
    category: "Social Sciences",
    date: "November 2026",
    fileName: "",
    fileSize: "",
    fileData: "",
    pdfUrl: "",
  });

  const [newIssueModal, setNewIssueModal] = useState(false);
  const [editingIssue, setEditingIssue] = useState<any | null>(null);
  const [newIssueForm, setNewIssueForm] = useState({
    volume: "Volume 1",
    issue: "Issue 2",
    period: "September 2026",
    publicationDate: "2026-09-15",
    theme: "General Research Papers",
    status: "Open for Submissions",
  });

  const [editingMember, setEditingMember] = useState<any | null>(null);
  const [newMemberModal, setNewMemberModal] = useState(false);
  const [newMemberForm, setNewMemberForm] = useState({
    name: "",
    role: "Editorial Board Member",
    designation: "Assistant Professor",
    affiliation: "",
    email: "",
    specialization: "",
    photoUrl: "",
    photoData: "",
    bio: "",
    orcid: "",
    phone: "",
    websiteUrl: "",
  });

  const [showDriveModal, setShowDriveModal] = useState(false);

  // -------------------------------------------------------------
  // 12. PROFILE & PASSWORD FORM STATE
  // -------------------------------------------------------------
  const [profileForm, setProfileForm] = useState({
    name: adminUser?.name || "Impulse Editorial Board",
    username: adminUser?.username || "impulse_admin",
    email: adminUser?.email || "editor@impulseresearchwork.com",
    role: adminUser?.role || "Chief Managing Editor & Publisher",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Keep profile form in sync when auth loads
  useEffect(() => {
    if (adminUser) {
      setProfileForm({
        name: adminUser.name || "Impulse Editorial Board",
        username: adminUser.username || "impulse_admin",
        email: adminUser.email || "editor@impulseresearchwork.com",
        role: adminUser.role || "Chief Managing Editor & Publisher",
      });
    }
  }, [adminUser]);

  // Auth gate
  useEffect(() => {
    if (!isAuthenticated) {
      openAuthModal("login");
    }
  }, [isAuthenticated, openAuthModal]);

  // Handlers
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = updateAdminProfile(profileForm);
    if (ok) {
      showToast("Administrator profile updated successfully!");
    } else {
      showToast("Profile update saved.");
    }
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast("Error: New passwords do not match!");
      return;
    }
    if (passwordForm.newPassword.length < 5) {
      showToast("Error: Password must be at least 5 characters.");
      return;
    }
    const ok = updateAdminPassword(passwordForm.newPassword);
    if (ok) {
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      showToast("Admin password updated successfully!");
    } else {
      showToast("Failed to update password.");
    }
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    isEdit: boolean = false
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit: 15MB
    if (file.size > 15 * 1024 * 1024) {
      showToast("File is too large! Maximum allowed size is 15MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64Data = reader.result as string;
      const formattedSize =
        file.size > 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
          : `${Math.round(file.size / 1024)} KB`;

      if (isEdit) {
        setEditingArticle((prev: any) =>
          prev
            ? {
                ...prev,
                fileName: file.name,
                fileSize: formattedSize,
                fileData: base64Data,
              }
            : prev
        );
      } else {
        setNewArticleForm((prev) => ({
          ...prev,
          fileName: file.name,
          fileSize: formattedSize,
          fileData: base64Data,
        }));
      }
      showToast(`Document "${file.name}" attached successfully!`);
    };
    reader.onerror = () => {
      showToast("Failed to read document file.");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = (isEdit: boolean = false) => {
    if (isEdit) {
      setEditingArticle((prev: any) =>
        prev
          ? {
              ...prev,
              fileName: "",
              fileSize: "",
              fileData: "",
              pdfUrl: "",
            }
          : prev
      );
    } else {
      setNewArticleForm((prev) => ({
        ...prev,
        fileName: "",
        fileSize: "",
        fileData: "",
        pdfUrl: "",
      }));
    }
    showToast("Attached document removed.");
  };

  const uploadSingleArticlePdf = async (
    articleId: number,
    fileName: string,
    fileData: string
  ): Promise<string | undefined> => {
    if (!fileData || !fileData.startsWith("data:")) return undefined;
    await saveArticlePdfToIdb(articleId, fileData);
    try {
      const res = await fetch("/api/article-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleId,
          fileName: fileName || `article-${articleId}.pdf`,
          dataUrl: fileData,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.pdfUrl) return json.pdfUrl;
      }
    } catch {}
    return undefined;
  };

  const handleAddArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArticleForm.title || !newArticleForm.authors) return;
    const nextId = articlesList.length ? Math.max(...articlesList.map((p: any) => p.id || 0)) + 1 : 1;
    let uploadedPdfUrl = newArticleForm.pdfUrl;
    if (newArticleForm.fileData && newArticleForm.fileData.startsWith("data:")) {
      showToast("Uploading article manuscript...");
      const url = await uploadSingleArticlePdf(
        nextId,
        newArticleForm.fileName,
        newArticleForm.fileData
      );
      if (url) uploadedPdfUrl = url;
    }

    const newArt = {
      title: newArticleForm.title,
      authors: newArticleForm.authors,
      volume: newArticleForm.volume || "Volume 1",
      issue: newArticleForm.issue || "Issue 1",
      date: newArticleForm.date || "November 2026",
      status: newArticleForm.status || "Published",
      doi: newArticleForm.doi || `10.5281/imjsi.2026.01.${nextId < 10 ? `0${nextId}` : nextId}`,
      abstract: newArticleForm.abstract || "Abstract submitted.",
      pages: newArticleForm.pages,
      keywords: newArticleForm.keywords,
      category: newArticleForm.category,
      fileName: newArticleForm.fileName,
      fileSize: newArticleForm.fileSize,
      fileData: newArticleForm.fileData,
      pdfUrl: uploadedPdfUrl,
      id: nextId,
      views: 0,
      downloads: 0,
    };
    const updated = [newArt, ...articlesList];
    const ok = await saveAllLive({ articles: updated });
    setNewArticleModal(false);
    setNewArticleForm({
      title: "",
      authors: "",
      volume: "Volume 1",
      issue: "Issue 1",
      doi: `10.5281/imjsi.2026.01.${articlesList.length + 2}`,
      abstract: "",
      status: "Published",
      pages: "pp. 1-12",
      keywords: "",
      category: "Social Sciences",
      date: "November 2026",
      fileName: "",
      fileSize: "",
      fileData: "",
      pdfUrl: "",
    });
    if (ok) {
      showToast("✅ Article published and live on website across all devices!");
    } else {
      showToast("⚠️ Saved in browser storage, but server sync failed. Please verify connection/backup.");
    }
  };

  const handleSaveEditedArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) return;
    let articleToSave = { ...editingArticle };
    if (articleToSave.fileData && articleToSave.fileData.startsWith("data:")) {
      const url = await uploadSingleArticlePdf(
        articleToSave.id,
        articleToSave.fileName || `article-${articleToSave.id}.pdf`,
        articleToSave.fileData
      );
      if (url) articleToSave.pdfUrl = url;
    }
    const updated = articlesList.map((a: any) => a.id === articleToSave.id ? articleToSave : a);
    const ok = await saveAllLive({ articles: updated });
    setEditingArticle(null);
    if (ok) {
      showToast(`✅ Article #${articleToSave.id} updated and saved live!`);
    } else {
      showToast(`⚠️ Article #${articleToSave.id} updated locally (server sync failed).`);
    }
  };

  const moveArticle = async (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= articlesList.length) return;
    const updated = [...articlesList];
    const [movedItem] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, movedItem);
    await saveAllLive({ articles: updated });
    showToast(`Position updated (#${toIndex + 1}) live on website!`);
  };

  const moveArticleUp = (index: number) => {
    if (index > 0) moveArticle(index, index - 1);
  };

  const moveArticleDown = (index: number) => {
    if (index < articlesList.length - 1) moveArticle(index, index + 1);
  };

  const handleAddIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextId = issuesList.length ? Math.max(...issuesList.map((p: any) => p.id)) + 1 : 1;
    const newIss = {
      volume: newIssueForm.volume,
      issue: newIssueForm.issue,
      period: newIssueForm.period,
      publicationDate: newIssueForm.publicationDate,
      status: newIssueForm.status,
      theme: newIssueForm.theme,
      id: nextId,
      articlesCount: 0,
      pdfUrl: "",
    };
    addIssue(newIss);
    const updated = [...issuesList, newIss];
    await saveAllLive({ issues: updated });
    setNewIssueModal(false);
    showToast("✅ New issue created in archive index and live on website!");
  };

  const handleSaveEditedIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingIssue) return;
    updateIssue(editingIssue);
    const updated = issuesList.map((iss: any) => iss.id === editingIssue.id ? editingIssue : iss);
    await saveAllLive({ issues: updated });
    setEditingIssue(null);
    showToast(`✅ Issue "${editingIssue.volume}, ${editingIssue.issue}" updated live!`);
  };

  const handleMemberPhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    isEdit: boolean = false
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input value so selecting the same file triggers onChange
    e.target.value = "";

    if (file.size > 20 * 1024 * 1024) {
      showToast("Photo is too large! Maximum allowed size is 20MB.");
      return;
    }

    showToast("Uploading member photo in full original quality...");

    // 1. Instant local preview
    const previewUrl = URL.createObjectURL(file);
    if (isEdit) {
      setEditingMember((prev: any) =>
        prev ? { ...prev, photoUrl: previewUrl } : prev
      );
    } else {
      setNewMemberForm((prev) => ({
        ...prev,
        photoUrl: previewUrl,
      }));
    }

    // 2. Upload original uncompressed file to server for permanent storage
    try {
      const formData = new FormData();
      formData.append("file", file);
      const targetId = isEdit && editingMember?.id ? editingMember.id : undefined;
      if (targetId) {
        formData.append("memberId", String(targetId));
      }

      const res = await fetch("/api/upload-member-photo", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        if (isEdit) {
          setEditingMember((prev: any) =>
            prev ? { ...prev, photoUrl: data.url, photoData: "" } : prev
          );
        } else {
          setNewMemberForm((prev) => ({
            ...prev,
            photoUrl: data.url,
            photoData: "",
          }));
        }
        showToast("✅ Real photo saved permanently in original resolution!");
      } else {
        // Fallback to base64
        const reader = new FileReader();
        reader.onload = () => {
          const base64Data = reader.result as string;
          if (isEdit) {
            setEditingMember((prev: any) =>
              prev ? { ...prev, photoData: base64Data } : prev
            );
          } else {
            setNewMemberForm((prev) => ({
              ...prev,
              photoData: base64Data,
            }));
          }
        };
        reader.readAsDataURL(file);
      }
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        const base64Data = reader.result as string;
        if (isEdit) {
          setEditingMember((prev: any) =>
            prev ? { ...prev, photoData: base64Data } : prev
          );
        } else {
          setNewMemberForm((prev) => ({
            ...prev,
            photoData: base64Data,
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveMemberPhoto = (isEdit: boolean = false) => {
    if (isEdit) {
      setEditingMember((prev: any) =>
        prev ? { ...prev, photoData: "", photoUrl: "" } : prev
      );
    } else {
      setNewMemberForm((prev) => ({
        ...prev,
        photoData: "",
        photoUrl: "",
      }));
    }
    showToast("Profile photo removed.");
  };

  // Helper for fast, client-side canvas optimization (< 90KB) to prevent storage quota issues
  const compressImageToDataUrl = (file: File, maxWidth = 1600, quality = 0.95): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(e.target?.result as string);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", quality));
        };
        img.onerror = () => resolve(e.target?.result as string);
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });
  };

  const handleCoverPageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input value so selecting the same file again triggers onChange
    e.target.value = "";

    if (file.size > 30 * 1024 * 1024) {
      showToast("Cover image is too large! Maximum allowed size is 30MB.");
      return;
    }

    showToast("Uploading cover page in full original quality...");

    // 1. Instant local preview
    const previewUrl = URL.createObjectURL(file);
    const instantState = {
      ...sidebarMenuState,
      coverImageUrl: previewUrl,
    };
    setSidebarMenuState(instantState);

    // 2. Direct server upload of original uncompressed file (NO blur, NO downsampling!)
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload-cover", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        const serverUpdated = {
          ...sidebarMenuState,
          coverImageUrl: data.url,
        };
        setSidebarMenuState(serverUpdated);
        updateSidebarConfig(serverUpdated);
        await saveAllLive({ sidebarConfig: serverUpdated });
        showToast("✅ Real cover page saved permanently in crystal-clear resolution!");
      } else {
        const fallbackData = await compressImageToDataUrl(file, 1600, 0.95);
        const fallbackState = {
          ...sidebarMenuState,
          coverImageUrl: fallbackData,
        };
        setSidebarMenuState(fallbackState);
        updateSidebarConfig(fallbackState);
        await saveAllLive({ sidebarConfig: fallbackState });
      }
    } catch (err) {
      console.error("Cover upload error:", err);
      showToast("Error updating cover page. Please try another image.");
    }
  };

  const handleResetCoverPage = async () => {
    showToast("Resetting cover page to official default...");
    try {
      await fetch("/api/upload-cover", { method: "DELETE" }).catch(() => {});
    } catch {}

    const defaultUrl = `/images/manthan-cover-page.png?v=${Date.now()}`;
    const updated = {
      ...sidebarMenuState,
      coverImageUrl: defaultUrl,
      coverPageHeading: "Cover Page",
    };
    setSidebarMenuState(updated);
    updateSidebarConfig(updated);
    saveAllLive({ sidebarConfig: updated });
    showToast("Cover page reset to official Manthan Nov 2026 cover!");
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberForm.name) return;
    const nextId = editorialMembers.length ? Math.max(...editorialMembers.map((p: any) => p.id)) + 1 : 1;
    const newM = {
      name: newMemberForm.name,
      role: newMemberForm.role,
      designation: newMemberForm.designation,
      affiliation: newMemberForm.affiliation,
      email: newMemberForm.email,
      specialization: newMemberForm.specialization,
      photoUrl: newMemberForm.photoUrl,
      photoData: newMemberForm.photoData,
      bio: newMemberForm.bio,
      orcid: newMemberForm.orcid,
      phone: newMemberForm.phone,
      websiteUrl: newMemberForm.websiteUrl,
      id: nextId,
    };
    addMember(newM);
    const updated = [...editorialMembers, newM];
    await saveAllLive({ members: updated });
    setNewMemberModal(false);
    setNewMemberForm({
      name: "",
      role: "Editorial Board Member",
      designation: "Assistant Professor",
      affiliation: "",
      email: "",
      specialization: "",
      photoUrl: "",
      photoData: "",
      bio: "",
      orcid: "",
      phone: "",
      websiteUrl: "",
    });
    showToast("✅ New editorial member added and live on board!");
  };

  const handleSaveEditedMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    updateMember(editingMember);
    const updated = editorialMembers.map((m: any) => m.id === editingMember.id ? editingMember : m);
    await saveAllLive({ members: updated });
    setEditingMember(null);
    showToast("✅ Editorial member updated and saved live!");
  };

  // -------------------------------------------------------------
  // EDITORIAL BOARD DRAG & DROP & DIRECTIONAL ARRANGE HELPERS
  // -------------------------------------------------------------
  const [draggedMemberIndex, setDraggedMemberIndex] = useState<number | null>(null);
  const [dragOverMemberIndex, setDragOverMemberIndex] = useState<number | null>(null);

  const moveMember = async (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= editorialMembers.length) return;
    const updated = [...editorialMembers];
    const [movedItem] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, movedItem);
    reorderMembers(updated);
    await saveAllLive({ members: updated });
    showToast(`"${movedItem.name}" position updated (#${toIndex + 1}) live on website!`);
  };

  const moveMemberLeft = (index: number) => {
    if (index > 0) moveMember(index, index - 1);
  };

  const moveMemberRight = (index: number) => {
    if (index < editorialMembers.length - 1) moveMember(index, index + 1);
  };

  const moveMemberUp = (index: number) => {
    const target = index >= 2 ? index - 2 : Math.max(0, index - 1);
    moveMember(index, target);
  };

  const moveMemberDown = (index: number) => {
    const target = index + 2 < editorialMembers.length ? index + 2 : Math.min(editorialMembers.length - 1, index + 1);
    moveMember(index, target);
  };

  const handleMemberDragStart = (e: React.DragEvent, index: number) => {
    setDraggedMemberIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleMemberDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverMemberIndex !== index) {
      setDragOverMemberIndex(index);
    }
  };

  const handleMemberDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedMemberIndex !== null && draggedMemberIndex !== targetIndex) {
      moveMember(draggedMemberIndex, targetIndex);
    }
    setDraggedMemberIndex(null);
    setDragOverMemberIndex(null);
  };

  const handleMemberDragEnd = () => {
    setDraggedMemberIndex(null);
    setDragOverMemberIndex(null);
  };

  // Sidebar navigation configuration
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "settings", label: "Journal Settings", icon: Settings },
    { id: "homepage", label: "Homepage", icon: Home },
    { id: "articles", label: "Articles", icon: FileText, badge: articlesList.length },
    { id: "archives", label: "Archives", icon: Layers, badge: `${issuesList.length} Issues` },
    { id: "editorial", label: "Editorial Board", icon: Users, badge: editorialMembers.length },
    { id: "instructions", label: "Author Instructions", icon: BookOpen },
    { id: "ethics", label: "Publication Ethics", icon: Shield },
    { id: "contact", label: "Contact", icon: Phone },
    { id: "messages", label: "Inbox / Submissions", icon: Mail, badge: messagesList.filter((m) => !m.isRead).length },
    { id: "sidebar-menu", label: "Sidebar Menu", icon: Menu },
    { id: "announcement", label: "Announcement Bar", icon: Megaphone },
  ];

  return (
    <div className="flex h-screen bg-[#f8fafc] text-slate-800 overflow-hidden font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#700070] text-white px-4 py-3 rounded shadow-2xl flex items-center gap-2 text-xs font-semibold border border-[#FFD700]/40 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-[#FFD700]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Mobile Drawer Overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden animate-in fade-in duration-200"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* -------------------------------------------------------------------
          LEFT SIDEBAR: Exact layout from screenshot with Royal Navy/Purple theme
         ------------------------------------------------------------------- */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-[#1e3a5f] bg-gradient-to-b from-[#1b2a47] to-[#152238] text-white flex flex-col shrink-0 border-r border-[#152238] shadow-2xl md:shadow-lg select-none transform transition-transform duration-200 ease-in-out ${
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Brand / Heading */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
          <h1 className="font-editorial italic font-bold text-2xl tracking-wide text-white">
            Admin Panel
          </h1>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono uppercase bg-white/15 px-2 py-0.5 rounded text-[#FFD700] tracking-wider">
              v1.0
            </span>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="md:hidden p-1 text-slate-300 hover:text-white"
              aria-label="Close sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Items (All 12 items) */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5 text-sm custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id as NavTab);
                  setMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#2563eb] text-white shadow-xs font-semibold"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isActive ? "bg-white/20 text-white" : "bg-white/10 text-slate-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer: Signed in info, Profile, Logout */}
        <div className="p-4 border-t border-white/10 bg-black/20 text-xs">
          <div className="text-[11px] text-slate-400 mb-2">
            Signed in as
            <div className="font-bold text-white text-xs tracking-wide truncate">
              {adminUser?.username || "impulse_admin"}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-slate-300">
            <button
              type="button"
              onClick={() => {
                setActiveTab("profile");
                setMobileSidebarOpen(false);
              }}
              className={`flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer ${
                activeTab === "profile" ? "text-[#FFD700] font-bold" : ""
              }`}
            >
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>Profile</span>
            </button>
            <span className="text-white/20">|</span>
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-1.5 text-rose-300 hover:text-rose-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* -------------------------------------------------------------------
          MAIN CONTENT AREA
         ------------------------------------------------------------------- */}
      <main className="flex-1 flex flex-col overflow-y-auto bg-[#f8fafc]">
        {/* Top Operational Header */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between shadow-xs gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-1.5 rounded text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
              aria-label="Open navigation sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-[11px] sm:text-xs font-semibold text-[#700070] bg-purple-50 border border-purple-200 px-2 sm:px-2.5 py-1 rounded truncate">
              {settings.journalTitle || companyInfo.journalTitle} (ISSN: {settings.issn || companyInfo.issn})
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={async () => {
                showToast("Saving all data live to server...");
                const ok = await saveAllLive({
                  settings: settingsForm,
                  homepage: homepageState,
                  announcement: announcementState,
                  instructions: instructionsState,
                  ethics: ethicsState,
                  contact: contactState,
                  sidebarConfig: sidebarMenuState,
                  articles: articlesList,
                  issues: issuesList,
                  members: editorialMembers,
                });
                if (ok) {
                  userHasEdited.current = {};
                  showToast("✅ All journal data successfully saved live across PC, Laptop, Mobile & Tablet!");
                } else {
                  showToast("Data updated locally.");
                }
              }}
              className="flex items-center gap-1.5 text-xs font-bold text-white bg-[#700070] hover:bg-[#550055] px-2.5 sm:px-3 py-1.5 rounded transition-colors shadow-xs cursor-pointer"
              title="Save all journal settings, pages, members and articles live to server for mobile, laptop, and PC"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Save All Live</span>
              <span className="sm:hidden">Save All</span>
            </button>

            <Link
              href="/"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-[#700070] hover:text-white px-2.5 sm:px-3 py-1.5 rounded transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#700070] group-hover:text-white" />
              <span className="hidden sm:inline">Back to</span> HOME
            </Link>
          </div>
        </header>

        {/* Content Container */}
        <div className="p-4 sm:p-6 md:p-8 max-w-6xl w-full">
          {/* =============================================================
              VIEW 1: DASHBOARD (EXACT SCREENSHOT LAYOUT & VALUES)
             ============================================================= */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial italic font-bold text-3xl text-slate-900 tracking-tight">
                  Dashboard
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Overview of your journal&apos;s statistics
                </p>
              </div>

              {/* 7 Stat Cards from Screenshot */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600 mb-3">
                    <FileText className="w-4 h-4 text-blue-500" />
                    <span>Total Articles</span>
                  </div>
                  <div className="text-3xl font-bold text-slate-900">{articlesList.length}</div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600 mb-3">
                    <Eye className="w-4 h-4 text-emerald-500" />
                    <span>Published Articles</span>
                  </div>
                  <div className="text-3xl font-bold text-slate-900">
                    {articlesList.filter((a) => a.status === "Published").length}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600 mb-3">
                    <BookOpen className="w-4 h-4 text-purple-600" />
                    <span>Total Issues</span>
                  </div>
                  <div className="text-3xl font-bold text-slate-900">{issuesList.length}</div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600 mb-3">
                    <Layers className="w-4 h-4 text-amber-500" />
                    <span>Total Volumes</span>
                  </div>
                  <div className="text-3xl font-bold text-slate-900">1</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl">
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600 mb-3">
                    <Users className="w-4 h-4 text-pink-500" />
                    <span>Editorial Members</span>
                  </div>
                  <div className="text-3xl font-bold text-slate-900">{editorialMembers.length}</div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600 mb-3">
                    <Download className="w-4 h-4 text-teal-600" />
                    <span>Downloads</span>
                  </div>
                  <div className="text-3xl font-bold text-slate-900">5</div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600 mb-3">
                    <Mail className="w-4 h-4 text-rose-500" />
                    <span>Unread Messages</span>
                  </div>
                  <div className="text-3xl font-bold text-slate-900">
                    {messagesList.filter((m) => !m.isRead).length}
                  </div>
                </div>
              </div>

              {/* Recent Activity Card */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs mt-6">
                <h3 className="font-editorial italic font-bold text-xl text-slate-900 mb-2">
                  Recent Activity
                </h3>
                <p className="text-xs text-slate-500">
                  Activity feed coming soon. Use the sidebar to manage articles, issues, and other content.
                </p>

                <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("articles")}
                    className="p-3 bg-slate-50 hover:bg-purple-50 hover:border-purple-200 border border-slate-200 rounded text-left transition-colors cursor-pointer"
                  >
                    <div className="font-semibold text-xs text-slate-800">
                      Manage Articles ({articlesList.length})
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Edit metadata, DOIs &amp; abstracts
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("settings")}
                    className="p-3 bg-slate-50 hover:bg-purple-50 hover:border-purple-200 border border-slate-200 rounded text-left transition-colors cursor-pointer"
                  >
                    <div className="font-semibold text-xs text-slate-800">
                      Journal Settings
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Update ISSN, publisher &amp; editor
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("profile")}
                    className="p-3 bg-slate-50 hover:bg-purple-50 hover:border-purple-200 border border-slate-200 rounded text-left transition-colors cursor-pointer"
                  >
                    <div className="font-semibold text-xs text-slate-800">
                      Admin Security &amp; Profile
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Change password &amp; admin ID
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================
              VIEW 2: JOURNAL SETTINGS (FULLY EDITABLE)
             ============================================================= */}
          {activeTab === "settings" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
              <div>
                <h2 className="font-editorial italic font-bold text-2xl text-slate-900">
                  Journal Settings
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Configure journal title, ISSN status, publisher credentials, and academic particulars.
                </p>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const rawImpact = settingsForm.impactFactor || "";
                  const formattedImpact = rawImpact
                    ? (rawImpact.toLowerCase().startsWith("impact factor") ? rawImpact : `Impact Factor: ${rawImpact}`)
                    : (sidebarMenuState.impactFactorValue || "Impact Factor: xxxx*");

                  const updatedSidebar = {
                    ...sidebarMenuState,
                    impactFactorValue: formattedImpact,
                    coverBoxTitle: settingsForm.journalTitle || sidebarMenuState.coverBoxTitle,
                    coverBoxIssn: settingsForm.issn || sidebarMenuState.coverBoxIssn,
                    coverBoxUrl: settingsForm.website || sidebarMenuState.coverBoxUrl,
                  };

                  _setSidebarMenuState(updatedSidebar);
                  updateSidebarConfig(updatedSidebar);
                  updateSettings(settingsForm);

                  const ok = await saveAllLive({ 
                    settings: settingsForm, 
                    sidebarConfig: updatedSidebar 
                  });

                  if (ok) {
                    userHasEdited.current.settings = false;
                    userHasEdited.current.sidebar = false;
                    showToast("✅ Journal settings & cover page saved live to server across all devices!");
                  } else {
                    showToast("Journal settings updated locally.");
                  }
                }}
                className="space-y-4 text-xs"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Journal Full Title
                    </label>
                    <input
                      type="text"
                      value={settingsForm.journalTitle}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, journalTitle: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Journal Acronym / Short Title
                    </label>
                    <input
                      type="text"
                      value={settingsForm.shortTitle}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, shortTitle: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      ISSN Status
                    </label>
                    <input
                      type="text"
                      value={settingsForm.issn}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, issn: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Publisher
                    </label>
                    <input
                      type="text"
                      value={settingsForm.publisher}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, publisher: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Chief Editor
                    </label>
                    <input
                      type="text"
                      value={settingsForm.editorInChief}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, editorInChief: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Publication Frequency
                    </label>
                    <input
                      type="text"
                      value={settingsForm.frequency}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, frequency: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Editorial Contact Email
                    </label>
                    <input
                      type="email"
                      value={settingsForm.email}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, email: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Impact Factor (Widget Value)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.impactFactor}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, impactFactor: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Official Website URL
                    </label>
                    <input
                      type="text"
                      value={settingsForm.website}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, website: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Plagiarism Tool
                    </label>
                    <input
                      type="text"
                      value={settingsForm.plagiarismTool}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, plagiarismTool: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Starting Year
                    </label>
                    <input
                      type="text"
                      value={settingsForm.startingYear}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, startingYear: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Language
                    </label>
                    <input
                      type="text"
                      value={settingsForm.language}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, language: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Publication Format
                    </label>
                    <input
                      type="text"
                      value={settingsForm.publicationFormat || "Online"}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, publicationFormat: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Phone No.
                    </label>
                    <input
                      type="text"
                      value={settingsForm.phoneNo || ""}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, phoneNo: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Mobile No.
                    </label>
                    <input
                      type="text"
                      value={settingsForm.mobileNo || ""}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, mobileNo: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Subject / Research Disciplines
                  </label>
                  <input
                    type="text"
                    value={settingsForm.subject}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, subject: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Registered Editorial Address
                  </label>
                  <textarea
                    rows={2}
                    value={settingsForm.address}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, address: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                  />
                </div>

                {/* Cover Page Management inside Journal Settings */}
                <div className="border border-slate-200 p-4 rounded-lg bg-slate-50/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">
                        Journal Issue Cover Page
                      </h4>
                      <p className="text-slate-500 text-xs">
                        Upload custom cover image (PNG, JPG, WebP), paste direct image URL, or reset to official default.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-white border border-slate-200 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={sidebarMenuState.coverImageUrl || "/images/manthan-cover-page.png"}
                        alt="Current Cover"
                        className="w-14 h-20 object-contain border border-slate-300 rounded shadow-xs bg-slate-50 shrink-0"
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (!target.src.includes("manthan-cover-page.png")) {
                            target.src = "/images/manthan-cover-page.png";
                          }
                        }}
                      />
                      <div className="text-xs">
                        <p className="font-bold text-slate-800">
                          {sidebarMenuState.coverPageHeading || "Cover Page"}
                        </p>
                        <p className="text-slate-500 text-[11px] mt-0.5">
                          Rendered on sidebar for all visitors across Mobile, Tablet, and PC.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <label
                        htmlFor="settingsCoverUploadInput"
                        className="flex-1 sm:flex-none px-3.5 py-2 bg-[#700070] hover:bg-[#550055] text-white rounded font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                      >
                        <FileUp className="w-3.5 h-3.5" />
                        <span>Upload Cover Image</span>
                      </label>
                      <input
                        id="settingsCoverUploadInput"
                        type="file"
                        accept="image/*"
                        onChange={handleCoverPageUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={handleResetCoverPage}
                        className="px-3 py-2 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded text-xs font-semibold cursor-pointer transition-colors"
                        title="Reset to official Nov 2026 Manthan cover"
                      >
                        Reset Default
                      </button>
                    </div>
                  </div>

                  {/* Direct Title and URL Inputs for total control */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1 text-[11px]">
                        Cover Box Title / Heading
                      </label>
                      <input
                        type="text"
                        value={sidebarMenuState.coverPageHeading || "Cover Page"}
                        onChange={(e) => {
                          const updated = { ...sidebarMenuState, coverPageHeading: e.target.value };
                          setSidebarMenuState(updated);
                          updateSidebarConfig(updated);
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                        placeholder="Cover Page"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1 text-[11px]">
                        Cover Image URL / Path (or auto-filled on upload)
                      </label>
                      <input
                        type="text"
                        value={sidebarMenuState.coverImageUrl || ""}
                        onChange={(e) => {
                          const updated = { ...sidebarMenuState, coverImageUrl: e.target.value };
                          setSidebarMenuState(updated);
                          updateSidebarConfig(updated);
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs font-mono bg-white"
                        placeholder="/images/manthan-cover-page.png or https://..."
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#700070] hover:bg-[#550055] text-white font-bold rounded flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Journal Settings</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("Reset all journal data, articles, and settings to original defaults?")) {
                        userHasEdited.current = {};
                        resetToDefaults();
                        showToast("Journal data restored to default system state.");
                      }
                    }}
                    className="px-4 py-2.5 border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold rounded text-xs transition-colors cursor-pointer"
                  >
                    Reset All to System Defaults
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* =============================================================
              VIEW 3: HOMEPAGE (FULLY DETAILED & EDITABLE)
             ============================================================= */}
          {activeTab === "homepage" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
              <div>
                <h2 className="font-editorial italic font-bold text-2xl text-slate-900">
                  Homepage Content Manager
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Edit the public homepage Call for Papers banner, introduction paragraphs, and About sections.
                </p>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  updateHomepage(homepageState);
                  const ok = await saveAllLive({ homepage: homepageState });
                  if (ok) {
                    userHasEdited.current.homepage = false;
                    showToast("✅ Homepage content saved and synced across all devices!");
                  } else {
                    showToast("Homepage content saved.");
                  }
                }}
                className="space-y-4 text-xs"
              >
                {/* Call for papers box */}
                <div className="border border-purple-200 bg-purple-50/50 p-4 rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-purple-900 text-sm">
                      Call for Papers Alert Box
                    </span>
                    <label className="flex items-center gap-1.5 cursor-pointer text-slate-700">
                      <input
                        type="checkbox"
                        checked={homepageState.callForPapersActive}
                        onChange={(e) =>
                          setHomepageState({
                            ...homepageState,
                            callForPapersActive: e.target.checked,
                          })
                        }
                        className="rounded text-[#700070]"
                      />
                      <span>Active on Homepage</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Banner Headline
                      </label>
                      <input
                        type="text"
                        value={homepageState.callForPapersHeadline}
                        onChange={(e) =>
                          setHomepageState({
                            ...homepageState,
                            callForPapersHeadline: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Deadline Date
                      </label>
                      <input
                        type="text"
                        value={homepageState.callForPapersDeadline}
                        onChange={(e) =>
                          setHomepageState({
                            ...homepageState,
                            callForPapersDeadline: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Intro Paragraphs */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Introduction Paragraph 1 (Aims)
                  </label>
                  <textarea
                    rows={2}
                    value={homepageState.introP1}
                    onChange={(e) =>
                      setHomepageState({ ...homepageState, introP1: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Introduction Paragraph 2 (Knowledge Platform)
                  </label>
                  <textarea
                    rows={3}
                    value={homepageState.introP2}
                    onChange={(e) =>
                      setHomepageState({ ...homepageState, introP2: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    About the Journal (Full Scope &amp; Multidisciplinary Coverage)
                  </label>
                  <textarea
                    rows={4}
                    value={homepageState.aboutText}
                    onChange={(e) =>
                      setHomepageState({ ...homepageState, aboutText: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Publication Policy Summary
                  </label>
                  <textarea
                    rows={3}
                    value={homepageState.policyText}
                    onChange={(e) =>
                      setHomepageState({ ...homepageState, policyText: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#700070] hover:bg-[#550055] text-white font-bold rounded flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Homepage Content</span>
                </button>
              </form>
            </div>
          )}

          {/* =============================================================
              VIEW 4: ARTICLES (FULL MANAGEMENT & EDIT MODAL)
             ============================================================= */}
          {activeTab === "articles" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-editorial italic font-bold text-2xl text-slate-900">
                    Journal Articles ({articlesList.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Manage research manuscripts, authors, publication status, abstracts, and DOIs.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      showToast("Saving articles live to server...");
                      const ok = await saveAllLive({ articles: articlesList });
                      if (ok) {
                        showToast("✅ Articles changes saved live across all devices!");
                      } else {
                        showToast("Articles saved locally.");
                      }
                    }}
                    className="px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    title="Save current articles and edits live"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Articles Live</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const nextNum = articlesList.length ? Math.max(...articlesList.map((p: any) => p.id || 0)) + 1 : 1;
                      setNewArticleForm({
                        title: "",
                        authors: "",
                        volume: "Volume 1",
                        issue: "Issue 1",
                        doi: `10.5281/imjsi.2026.01.${nextNum < 10 ? `0${nextNum}` : nextNum}`,
                        abstract: "",
                        status: "Published",
                        pages: "pp. 1-12",
                        keywords: "",
                        category: "Social Sciences",
                        date: "November 2026",
                        fileName: "",
                        fileSize: "",
                        fileData: "",
                        pdfUrl: "",
                      });
                      setNewArticleModal(true);
                    }}
                    className="px-3.5 py-2 bg-[#700070] hover:bg-[#550055] text-white text-xs font-bold rounded flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Article</span>
                  </button>
                </div>
              </div>

              {/* Storage Status & Backup Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-lg border text-xs bg-slate-50 border-slate-200">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      persistentCloud ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  <span className="text-slate-700 font-medium">
                    {persistentCloud
                      ? "Cloud Storage Connected: Published articles & PDFs persist permanently across all deployments."
                      : "Local + IndexedDB Safe Mode: Add GITHUB_TOKEN in Vercel Environment Variables for permanent cross-deploy cloud storage, or keep a JSON backup."}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      const pdfMap = await getAllArticlePdfsFromIdb();
                      const hydrated = articlesList.map((art: any) =>
                        !art.fileData && pdfMap[String(art.id)]
                          ? { ...art, fileData: pdfMap[String(art.id)] }
                          : art
                      );
                      const backup = {
                        exportedAt: new Date().toISOString(),
                        articles: hydrated,
                        issues: issuesList,
                        members: editorialMembers,
                        settings: settingsForm,
                        contact: contactState,
                      };
                      const blob = new Blob([JSON.stringify(backup, null, 2)], {
                        type: "application/json",
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `manthan-articles-backup-${new Date().toISOString().slice(0, 10)}.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                      showToast("✅ Full articles backup downloaded!");
                    }}
                    className="px-2.5 py-1.5 bg-white border border-slate-300 hover:border-[#700070] text-slate-700 hover:text-[#700070] font-semibold rounded cursor-pointer transition-colors"
                  >
                    Export Backup (.json)
                  </button>
                  <label className="px-2.5 py-1.5 bg-white border border-purple-300 hover:bg-purple-50 text-[#700070] font-semibold rounded cursor-pointer transition-colors">
                    <span>Restore Backup</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        e.target.value = "";
                        if (!f) return;
                        try {
                          const parsed = JSON.parse(await f.text());
                          if (!Array.isArray(parsed.articles)) {
                            showToast("Invalid backup file (missing articles).");
                            return;
                          }
                          showToast("Restoring articles and PDFs...");
                          const restoredArticles = [];
                          for (const art of parsed.articles) {
                            let nextArt = { ...art };
                            if (nextArt.fileData && nextArt.fileData.startsWith("data:")) {
                              const url = await uploadSingleArticlePdf(
                                nextArt.id,
                                nextArt.fileName || `article-${nextArt.id}.pdf`,
                                nextArt.fileData
                              );
                              if (url) nextArt.pdfUrl = url;
                            }
                            restoredArticles.push(nextArt);
                          }
                          const ok = await saveAllLive({
                            articles: restoredArticles,
                            ...(Array.isArray(parsed.issues) ? { issues: parsed.issues } : {}),
                            ...(Array.isArray(parsed.members) ? { members: parsed.members } : {}),
                          });
                          showToast(
                            ok
                              ? `✅ Restored ${restoredArticles.length} articles live!`
                              : `⚠️ Restored ${restoredArticles.length} articles locally.`
                          );
                        } catch {
                          showToast("Failed to read backup JSON file.");
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search articles by title, author, or DOI..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded focus:border-[#700070]"
                />
              </div>

              {/* Mobile Card Layout (< md) */}
              <div className="space-y-3 md:hidden">
                {articlesList.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-lg text-slate-500 text-xs">
                    <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-slate-700">No articles in repository</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Click &quot;Add New Article&quot; to publish a manuscript.</p>
                  </div>
                ) : (
                  articlesList
                    .filter(
                      (a) =>
                        a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        a.authors.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((art, idx) => (
                      <div
                        key={art.id}
                        className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[11px] text-[#700070] font-bold bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                              #{idx + 1}
                            </span>
                            <div className="inline-flex items-center gap-0.5 bg-white border border-slate-200 rounded p-0.5">
                              <button
                                type="button"
                                onClick={() => moveArticleUp(idx)}
                                disabled={idx === 0}
                                className="p-1 text-slate-600 hover:text-[#700070] rounded disabled:opacity-20 cursor-pointer transition-colors"
                                title="Upar karein (Move Up)"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveArticleDown(idx)}
                                disabled={idx === articlesList.length - 1}
                                className="p-1 text-slate-600 hover:text-[#700070] rounded disabled:opacity-20 cursor-pointer transition-colors"
                                title="Niche karein (Move Down)"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              art.status === "Published"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {art.status}
                          </span>
                        </div>

                        <h4 className="font-bold text-slate-900 leading-snug">
                          {art.title}
                        </h4>

                        <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-1.5">
                          <User className="w-3 h-3 text-slate-400" />
                          <span className="font-semibold text-slate-800">{art.authors}</span>
                          <span className="text-slate-300">•</span>
                          <span>{art.volume}, {art.issue}</span>
                        </div>

                        <div className="text-[10px] font-mono text-slate-500">
                          DOI: {art.doi} {art.pages ? `• ${art.pages}` : ""}
                        </div>

                        <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => openArticlePdf(art, settings)}
                            className="inline-flex items-center gap-1.5 text-[#700070] bg-purple-50 hover:bg-[#700070] hover:text-white border border-purple-200 px-2.5 py-1.5 rounded font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            <Paperclip className="w-3 h-3" />
                            <span>{art.fileName || "View PDF"}</span>
                          </button>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingArticle({ ...art })}
                              className="px-2.5 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white border border-blue-200 rounded font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (window.confirm(`Are you sure you want to delete article #${art.id}: "${art.title}"?`)) {
                                  await deleteArticlePdfFromIdb(art.id);
                                  const updated = articlesList.filter((a: any) => a.id !== art.id);
                                  await saveAllLive({ articles: updated });
                                  showToast(`✅ Article #${art.id} deleted and saved live.`);
                                }
                              }}
                              className="px-2.5 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white border border-rose-200 rounded font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                )}
              </div>

              {/* Desktop Table Layout (hidden md:block) */}
              <div className="hidden md:block overflow-x-auto border border-slate-200 rounded">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-2.5 px-3 w-12 text-center">#</th>
                      <th className="py-2.5 px-2 w-20 text-center">Arrange</th>
                      <th className="py-2.5 px-3">Article Title</th>
                      <th className="py-2.5 px-3">Authors</th>
                      <th className="py-2.5 px-3">Issue</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {articlesList.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                          <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                          <p className="font-semibold text-slate-700 text-sm">No articles published yet</p>
                          <p className="text-[11px] text-slate-400 mt-1">Click &quot;+ Add New Article&quot; above to publish your research papers.</p>
                        </td>
                      </tr>
                    ) : (
                      articlesList
                        .filter(
                          (a) =>
                            a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            a.authors.toLowerCase().includes(searchTerm.toLowerCase())
                        )
                        .map((art, idx) => (
                          <tr key={art.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-2.5 px-3 font-mono text-slate-700 font-bold text-center text-xs">
                              {idx + 1}
                            </td>
                            <td className="py-2.5 px-2 text-center whitespace-nowrap">
                              <div className="inline-flex items-center gap-0.5 bg-slate-50 border border-slate-200 rounded p-0.5">
                                <button
                                  type="button"
                                  onClick={() => moveArticleUp(idx)}
                                  disabled={idx === 0}
                                  className="p-1 text-slate-700 hover:text-[#700070] hover:bg-white rounded disabled:opacity-20 disabled:hover:bg-transparent transition-colors cursor-pointer"
                                  title="Upar karein (Move Up)"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveArticleDown(idx)}
                                  disabled={idx === articlesList.length - 1}
                                  className="p-1 text-slate-700 hover:text-[#700070] hover:bg-white rounded disabled:opacity-20 disabled:hover:bg-transparent transition-colors cursor-pointer"
                                  title="Niche karein (Move Down)"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-medium text-slate-800 max-w-sm">
                              <div className="line-clamp-2 leading-snug font-semibold">{art.title}</div>
                              <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 font-mono mt-1">
                                <span>DOI: {art.doi}</span>
                                {art.pages && <span>• {art.pages}</span>}
                                {art.category && (
                                  <span className="bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded font-sans font-medium">
                                    {art.category}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => openArticlePdf(art, settings)}
                                  className="inline-flex items-center gap-1 text-[#700070] bg-purple-50 border border-purple-200 px-1.5 py-0.5 rounded font-sans font-bold hover:bg-[#700070] hover:text-white transition-colors cursor-pointer"
                                  title="Open & View PDF Document"
                                >
                                  <Paperclip className="w-2.5 h-2.5" />
                                  <span>{art.fileName || "View PDF"}</span>
                                  {art.fileSize && <span className="text-[9px] opacity-75">({art.fileSize})</span>}
                                </button>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 font-medium">
                              {art.authors}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                              {art.volume}, {art.issue}
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  art.status === "Published"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : "bg-amber-50 text-amber-700 border-amber-200"
                                }`}
                              >
                                {art.status}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setEditingArticle({ ...art })}
                                className="text-blue-600 hover:text-blue-800 p-1 mr-1 cursor-pointer"
                                title="Edit Article"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  if (window.confirm(`Are you sure you want to delete article #${art.id}: "${art.title}"?`)) {
                                    await deleteArticlePdfFromIdb(art.id);
                                    const updated = articlesList.filter((a: any) => a.id !== art.id);
                                    await saveAllLive({ articles: updated });
                                    showToast(`✅ Article #${art.id} deleted and saved live.`);
                                  }
                                }}
                                className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                                title="Delete Article"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =============================================================
              VIEW 5: ARCHIVES & ISSUES (FULLY EDITABLE)
             ============================================================= */}
          {activeTab === "archives" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-editorial italic font-bold text-2xl text-slate-900">
                    Archives &amp; Issues Manager
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Manage published volumes, create upcoming issues, and track article distribution.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNewIssueModal(true)}
                  className="px-3.5 py-2 bg-[#700070] hover:bg-[#550055] text-white text-xs font-bold rounded flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create New Issue</span>
                </button>
              </div>

              <div className="space-y-3">
                {issuesList.map((issue) => (
                  <div
                    key={issue.id}
                    className="border border-slate-200 rounded-lg p-4 bg-slate-50/70 hover:border-purple-300 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#700070]">
                          {issue.volume}, {issue.issue} ({issue.period})
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            issue.status === "Published"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {issue.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs text-slate-500 font-medium">
                          {issue.articlesCount} Articles Indexed
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            if (confirm(`Are you sure you want to delete ${issue.volume}, ${issue.issue} (${issue.period})? This cannot be undone.`)) {
                              const updated = issuesList.filter((iss: any) => iss.id !== issue.id);
                              deleteIssue(issue.id);
                              await saveAllLive({ issues: updated });
                              showToast(`Issue "${issue.volume}, ${issue.issue}" deleted successfully.`);
                            }
                          }}
                          className="px-2.5 py-1 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-600 hover:text-white border border-rose-300 rounded flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                          title="Delete this Issue from Archive"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 mb-2">
                      Theme: <strong>{issue.theme}</strong> • Publication Date: {issue.publicationDate}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-200 text-xs">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            const newStatus =
                              issue.status === "Published" ? "Open for Submissions" : "Published";
                            updateIssue({ ...issue, status: newStatus });
                            showToast(`Issue status changed to "${newStatus}"`);
                          }}
                          className="text-[#700070] hover:underline font-semibold cursor-pointer"
                        >
                          Toggle Status
                        </button>
                        <span className="text-slate-300">|</span>
                        <Link
                          href="/archives"
                          target="_blank"
                          className="text-slate-600 hover:text-slate-900 flex items-center gap-1 hover:underline"
                        >
                          <span>View Public Archive</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingIssue({ ...issue })}
                          className="px-2.5 py-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 border border-blue-200 rounded font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                          title="Edit Issue Details"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (confirm(`Are you sure you want to delete ${issue.volume}, ${issue.issue} (${issue.period})? This cannot be undone.`)) {
                              const updated = issuesList.filter((iss: any) => iss.id !== issue.id);
                              deleteIssue(issue.id);
                              await saveAllLive({ issues: updated });
                              showToast(`Issue "${issue.volume}, ${issue.issue}" deleted successfully.`);
                            }
                          }}
                          className="px-2.5 py-1 text-rose-600 hover:text-rose-800 hover:bg-rose-50 border border-rose-200 rounded font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                          title="Delete this Issue from Archive"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================
              VIEW 6: EDITORIAL BOARD (MANAGE & EDIT MEMBERS)
             ============================================================= */}
          {activeTab === "editorial" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-editorial italic font-bold text-2xl text-slate-900">
                    Editorial Board Members ({editorialMembers.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add, edit, or remove Chief Editor, Associate Editors, and Advisory Board members.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNewMemberModal(true)}
                  className="px-3.5 py-2 bg-[#700070] hover:bg-[#550055] text-white text-xs font-bold rounded flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Editorial Member</span>
                </button>
              </div>


              {/* Grid of Draggable Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {editorialMembers.map((m, index) => (
                  <div
                    key={m.id}
                    draggable={true}
                    onDragStart={(e) => handleMemberDragStart(e, index)}
                    onDragOver={(e) => handleMemberDragOver(e, index)}
                    onDrop={(e) => handleMemberDrop(e, index)}
                    onDragEnd={handleMemberDragEnd}
                    className={`rounded-lg p-3.5 transition-all bg-white flex flex-col justify-between select-none relative group ${
                      draggedMemberIndex === index
                        ? "opacity-30 border-2 border-dashed border-[#700070] scale-95 shadow-xl bg-purple-100/50"
                        : dragOverMemberIndex === index
                        ? "border-2 border-[#700070] ring-2 ring-purple-300 bg-purple-50/60 shadow-lg scale-[1.01]"
                        : "border border-slate-200 hover:border-purple-300 hover:shadow-xs"
                    }`}
                  >
                    <div>
                      {/* Top Reordering Bar: Drag Handle + Directional Arrows */}
                      <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-100">
                        <div
                          className="flex items-center gap-1.5 cursor-grab active:cursor-grabbing text-slate-400 hover:text-[#700070] transition-colors"
                          title="Click & Drag karke upar, niche, daye, baye drop karein"
                        >
                          <GripVertical className="w-4 h-4 text-slate-400 group-hover:text-[#700070]" />
                          <span className="font-mono text-[10px] font-bold bg-purple-50 text-[#700070] border border-purple-200 px-1.5 py-0.5 rounded">
                            #{index + 1}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium hidden sm:inline">
                            Hold to Drag
                          </span>
                        </div>

                        {/* Directional Controls: Left (Baye), Up (Upar), Down (Niche), Right (Daye) */}
                        <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 p-0.5 rounded">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              moveMemberLeft(index);
                            }}
                            className="p-1 text-slate-600 hover:text-[#700070] hover:bg-white rounded disabled:opacity-25 disabled:hover:bg-transparent transition-colors cursor-pointer"
                            title="Baye karein (Move Left)"
                          >
                            <ArrowLeft className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              moveMemberUp(index);
                            }}
                            className="p-1 text-slate-600 hover:text-[#700070] hover:bg-white rounded disabled:opacity-25 disabled:hover:bg-transparent transition-colors cursor-pointer"
                            title="Upar karein (Move Up)"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={index === editorialMembers.length - 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              moveMemberDown(index);
                            }}
                            className="p-1 text-slate-600 hover:text-[#700070] hover:bg-white rounded disabled:opacity-25 disabled:hover:bg-transparent transition-colors cursor-pointer"
                            title="Niche karein (Move Down)"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={index === editorialMembers.length - 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              moveMemberRight(index);
                            }}
                            className="p-1 text-slate-600 hover:text-[#700070] hover:bg-white rounded disabled:opacity-25 disabled:hover:bg-transparent transition-colors cursor-pointer"
                            title="Daye karein (Move Right)"
                          >
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Member Info */}
                      <div className="flex items-start gap-3">
                        {m.photoData || m.photoUrl ? (
                          <img
                            src={m.photoData || m.photoUrl}
                            alt={m.name}
                            className="w-12 h-12 rounded-full object-cover object-[50%_20%] border-2 border-purple-200 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-purple-100 text-[#700070] flex items-center justify-center font-bold text-sm shrink-0 border border-purple-200">
                            {m.name
                              .replace(/^Dr\.\s*|^Prof\.\s*/i, "")
                              .split(" ")
                              .map((n: string) => n[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="font-bold text-sm text-slate-900 truncate">{m.name}</span>
                            <div className="flex flex-wrap items-center gap-1 shrink-0">
                              {(m.name.toLowerCase().includes("deepak setia") ||
                                m.role.toLowerCase().includes("editor") ||
                                m.role.toLowerCase().includes("board") ||
                                m.role.toLowerCase().includes("advisor")) && (
                                <span className="text-[10px] font-bold text-white bg-[#700070] px-2 py-0.5 rounded shadow-2xs">
                                  {m.name.toLowerCase().includes("deepak setia")
                                    ? "Editor-in-Chief"
                                    : m.role}
                                </span>
                              )}
                              <span className="text-[10px] text-purple-900 bg-purple-100 border border-purple-200 font-semibold px-2 py-0.5 rounded">
                                {m.designation ||
                                  (m.role.toLowerCase().includes("assistant") ||
                                  m.role.toLowerCase().includes("professor")
                                    ? m.role
                                    : "Assistant Professor")}
                              </span>
                            </div>
                          </div>
                          <div className="text-slate-600 text-xs mt-0.5 font-medium">{m.affiliation}</div>
                          {m.specialization && (
                            <div className="text-slate-500 text-[11px] mt-0.5">
                              Area: <em>{m.specialization}</em>
                            </div>
                          )}
                          {m.email && (
                            <div className="text-slate-400 font-mono text-[11px] mt-0.5">
                              {m.email}
                            </div>
                          )}

                          {/* Contact Number */}
                          {m.phone ? (
                            <div className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 w-fit">
                              <Phone className="w-3 h-3 text-emerald-600" />
                              <span>Contact: {m.phone}</span>
                            </div>
                          ) : (
                            <div className="mt-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingMember({ ...m });
                                }}
                                className="inline-flex items-center gap-1 text-[10px] text-slate-400 hover:text-[#700070] border border-dashed border-slate-300 hover:border-[#700070] px-1.5 py-0.5 rounded transition-colors cursor-pointer"
                              >
                                <Phone className="w-2.5 h-2.5" />
                                <span>+ Add Contact Number</span>
                              </button>
                            </div>
                          )}

                          {m.orcid && (
                            <div className="text-purple-700 text-[10px] font-mono mt-0.5 truncate">
                              ORCID: {m.orcid}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action Buttons */}
                    <div className="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-end gap-3 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setEditingMember({ ...m })}
                        className="text-blue-600 hover:underline font-semibold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const updated = editorialMembers.filter((item: any) => item.id !== m.id);
                          deleteMember(m.id);
                          await saveAllLive({ members: updated });
                          showToast(`Removed ${m.name}`);
                        }}
                        className="text-rose-500 hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================
              VIEW 7: AUTHOR INSTRUCTIONS (FULLY EDITABLE)
             ============================================================= */}
          {activeTab === "instructions" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
              <div>
                <h2 className="font-editorial italic font-bold text-2xl text-slate-900">
                  Author Instructions &amp; Submission Guidelines
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Configure submission checklist, manuscript structure, citation style, and plagiarism limits.
                </p>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  updateInstructions(instructionsState);
                  const ok = await saveAllLive({ instructions: instructionsState });
                  if (ok) {
                    userHasEdited.current.instructions = false;
                    showToast("✅ Author instructions updated and synced across all devices!");
                  } else {
                    showToast("Author instructions saved.");
                  }
                }}
                className="space-y-4 text-xs"
              >
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Manuscript Scope &amp; Topics
                  </label>
                  <textarea
                    rows={2}
                    value={instructionsState.manuscriptScope}
                    onChange={(e) =>
                      setInstructionsState({ ...instructionsState, manuscriptScope: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Abstract Word Count Limit
                    </label>
                    <input
                      type="text"
                      value={instructionsState.abstractWordLimit}
                      onChange={(e) =>
                        setInstructionsState({ ...instructionsState, abstractWordLimit: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Keywords Requirement
                    </label>
                    <input
                      type="text"
                      value={instructionsState.keywordsLimit}
                      onChange={(e) =>
                        setInstructionsState({ ...instructionsState, keywordsLimit: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Formatting &amp; Typography Standards
                    </label>
                    <input
                      type="text"
                      value={instructionsState.formattingFont}
                      onChange={(e) =>
                        setInstructionsState({ ...instructionsState, formattingFont: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Referencing &amp; Citation Style
                    </label>
                    <input
                      type="text"
                      value={instructionsState.citationStyle}
                      onChange={(e) =>
                        setInstructionsState({ ...instructionsState, citationStyle: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Anti-Plagiarism Similarity Limit
                    </label>
                    <input
                      type="text"
                      value={instructionsState.plagiarismThreshold}
                      onChange={(e) =>
                        setInstructionsState({ ...instructionsState, plagiarismThreshold: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Article Processing Charge (APC) Policy
                    </label>
                    <input
                      type="text"
                      value={instructionsState.apcPolicy}
                      onChange={(e) =>
                        setInstructionsState({ ...instructionsState, apcPolicy: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Submission Checklist Rules (One per line)
                  </label>
                  <textarea
                    rows={4}
                    value={instructionsState.checklistItems.join("\n")}
                    onChange={(e) =>
                      setInstructionsState({
                        ...instructionsState,
                        checklistItems: e.target.value.split("\n"),
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded font-mono text-[11px]"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#700070] hover:bg-[#550055] text-white font-bold rounded flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Author Instructions</span>
                </button>
              </form>
            </div>
          )}

          {/* =============================================================
              VIEW 8: PUBLICATION ETHICS (FULLY EDITABLE)
             ============================================================= */}
          {activeTab === "ethics" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
              <div>
                <h2 className="font-editorial italic font-bold text-2xl text-slate-900">
                  Publication Ethics &amp; Malpractice Statement
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Define peer review standards, anti-plagiarism screening, conflicts of interest, and retractions.
                </p>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  updateEthics(ethicsState);
                  const ok = await saveAllLive({ ethics: ethicsState });
                  if (ok) {
                    userHasEdited.current.ethics = false;
                    showToast("✅ Publication ethics policies saved and synced across all devices!");
                  } else {
                    showToast("Publication ethics saved.");
                  }
                }}
                className="space-y-4 text-xs"
              >
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Authorship &amp; Contributorship Criteria
                  </label>
                  <textarea
                    rows={2}
                    value={ethicsState.authorshipCriteria}
                    onChange={(e) =>
                      setEthicsState({ ...ethicsState, authorshipCriteria: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Peer Review Policy &amp; Confidentiality
                  </label>
                  <textarea
                    rows={2}
                    value={ethicsState.peerReviewPolicy}
                    onChange={(e) =>
                      setEthicsState({ ...ethicsState, peerReviewPolicy: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Anti-Plagiarism &amp; Research Integrity Protocol
                  </label>
                  <textarea
                    rows={2}
                    value={ethicsState.plagiarismProtocol}
                    onChange={(e) =>
                      setEthicsState({ ...ethicsState, plagiarismProtocol: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Conflict of Interest Disclosure
                  </label>
                  <textarea
                    rows={2}
                    value={ethicsState.conflictOfInterest}
                    onChange={(e) =>
                      setEthicsState({ ...ethicsState, conflictOfInterest: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Retraction, Correction &amp; Errata Policy
                  </label>
                  <textarea
                    rows={2}
                    value={ethicsState.retractionPolicy}
                    onChange={(e) =>
                      setEthicsState({ ...ethicsState, retractionPolicy: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#700070] hover:bg-[#550055] text-white font-bold rounded flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Publication Ethics</span>
                </button>
              </form>
            </div>
          )}

          {/* =============================================================
              VIEW 9: CONTACT DETAILS (FULLY EDITABLE)
             ============================================================= */}
          {activeTab === "contact" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
              <div>
                <h2 className="font-editorial italic font-bold text-2xl text-slate-900">
                  Editorial Contact Information
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Manage official contact channels, editorial office address, and support lines.
                </p>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  updateContact(contactState);
                  const ok = await saveAllLive({ contact: contactState });
                  if (ok) {
                    userHasEdited.current.contact = false;
                    showToast("✅ Contact information saved and synced across all devices!");
                  } else {
                    showToast("Contact information saved.");
                  }
                }}
                className="space-y-4 text-xs"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Editorial Office Email
                    </label>
                    <input
                      type="email"
                      value={contactState.editorialEmail}
                      onChange={(e) =>
                        setContactState({ ...contactState, editorialEmail: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Publisher Desk Email
                    </label>
                    <input
                      type="email"
                      value={contactState.publisherEmail}
                      onChange={(e) =>
                        setContactState({ ...contactState, publisherEmail: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Helpline / WhatsApp Number
                    </label>
                    <input
                      type="text"
                      value={contactState.helplinePhone}
                      onChange={(e) =>
                        setContactState({ ...contactState, helplinePhone: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Office Working Hours
                    </label>
                    <input
                      type="text"
                      value={contactState.officeHours}
                      onChange={(e) =>
                        setContactState({ ...contactState, officeHours: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Editorial Office Physical Address
                  </label>
                  <textarea
                    rows={2}
                    value={contactState.officeAddress}
                    onChange={(e) =>
                      setContactState({ ...contactState, officeAddress: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Response Timeline Notice
                  </label>
                  <input
                    type="text"
                    value={contactState.responseTime}
                    onChange={(e) =>
                      setContactState({ ...contactState, responseTime: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#700070] hover:bg-[#550055] text-white font-bold rounded flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Contact Details</span>
                </button>
              </form>
            </div>
          )}

          {/* =============================================================
              VIEW 10: MESSAGES INBOX (INTERACTIVE)
             ============================================================= */}
          {activeTab === "messages" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-editorial italic font-bold text-2xl text-slate-900">
                    Inbox / Submissions & Scholar Inquiries ({messagesList.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Submissions, manuscript uploads, and inquiries received from authors and scholars.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href="https://drive.google.com/drive/u/0/my-drive"
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-semibold text-xs rounded flex items-center gap-1.5 transition-colors"
                  >
                    <UploadCloud className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Open Drive: manthaninternational2025@gmail.com</span>
                    <ExternalLink className="w-3 h-3 text-indigo-400" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      const sample = {
                        sender: "Dr. Ankit Srivastava",
                        email: "ankit.s@university.ac.in",
                        subject: "Submission Confirmation for Review Issue",
                        content: "Inquiry regarding publication timelines for multidisciplinary manuscripts.",
                      };
                      addMessage(sample);
                      showToast("New inquiry logged.");
                    }}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded transition-colors"
                  >
                    Simulate Message
                  </button>
                </div>
              </div>

              {/* Google Drive Vault Banner for manthaninternational2025@gmail.com */}
              <div className="bg-linear-to-r from-purple-900 via-indigo-900 to-[#700070] rounded-xl p-4 text-white shadow-xs flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0 border border-white/20">
                    <UploadCloud className="w-5 h-5 text-purple-200" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white">Google Drive Vault Integration</span>
                      <span className="bg-emerald-400/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-400/30">
                        Target Email: manthaninternational2025@gmail.com
                      </span>
                    </div>
                    <p className="text-xs text-purple-200 mt-0.5">
                      Authors' submitted articles and PDFs are archived directly for the official journal Google Drive account.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href="https://drive.google.com/drive/u/0/my-drive"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-purple-950 hover:bg-purple-50 text-xs font-bold rounded-lg shadow-xs transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#700070]" />
                    <span>Open Drive Folder</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setShowDriveModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg border border-white/20 transition-colors cursor-pointer"
                  >
                    <span>Google Drive Sync Guide</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {messagesList.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                    <Mail className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold text-sm">No submissions or inquiries in Inbox</p>
                    <p className="text-xs text-slate-400 mt-1">Form submissions from authors will automatically appear here.</p>
                  </div>
                ) : (
                  messagesList.map((msg) => {
                    // Smart parsing from either structured props or fallback to text regex
                    const cleanPhone = (
                      msg.whatsapp ||
                      msg.phone ||
                      msg.content.match(/WhatsApp:\s*([0-9+ -]+)/i)?.[1] ||
                      ""
                    ).replace(/[^0-9]/g, "");
                    const waUrl = cleanPhone ? `https://wa.me/${cleanPhone}` : "";
                    const parsedTracking =
                      msg.trackingId ||
                      msg.content.match(/Tracking ID:\s*([^\n]+)/i)?.[1]?.trim() ||
                      msg.subject.match(/\((IMJSI-[^)]+)\)/)?.[1] ||
                      "";
                    const parsedManuscriptName =
                      msg.manuscriptFileName ||
                      msg.content.match(/Attached Manuscript:\s*([^\n(]+)/i)?.[1]?.trim() ||
                      "";
                    const parsedManuscriptSize =
                      msg.manuscriptFileSize ||
                      msg.content.match(/Attached Manuscript:[^(]*\(([^)]+)\)/i)?.[1]?.trim() ||
                      "";
                    const parsedUndertakingName =
                      msg.undertakingFileName ||
                      msg.content.match(/Attached Undertaking:\s*([^\n(]+)/i)?.[1]?.trim() ||
                      "";
                    const fileDataUrl = msg.manuscriptFileData || msg.manuscriptFileUrl;
                    const undertakingDataUrl = msg.undertakingFileData || msg.undertakingFileUrl;

                    return (
                      <div
                        key={msg.id}
                        className={`p-5 border rounded-xl transition-all shadow-xs ${
                          msg.isRead
                            ? "border-slate-200 bg-slate-50/60"
                            : "border-purple-300 bg-purple-50/30 ring-1 ring-purple-200/50"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">{msg.sender}</span>
                            {parsedTracking && (
                              <span className="bg-purple-100 text-[#700070] font-mono font-bold text-[10px] px-2 py-0.5 rounded border border-purple-200">
                                #{parsedTracking}
                              </span>
                            )}
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                              msg.submissionType === "status_check"
                                ? "bg-amber-100 text-amber-800 border border-amber-200"
                                : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                            }`}>
                              {msg.submissionType === "status_check" ? "Status Inquiry" : "Manuscript Submission"}
                            </span>
                            {!msg.isRead && (
                              <span className="bg-rose-500 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full uppercase">
                                New
                              </span>
                            )}
                          </div>
                          <span className="text-slate-400 text-xs font-mono">{msg.date}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mb-3">
                          {msg.email && (
                            <span className="flex items-center gap-1 font-mono text-slate-700 bg-white px-2 py-1 rounded border border-slate-200">
                              <Mail className="w-3.5 h-3.5 text-[#700070]" />
                              {msg.email}
                            </span>
                          )}
                          {(msg.whatsapp || cleanPhone) && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded border border-emerald-200 font-semibold transition-colors"
                            >
                              <span>WhatsApp: {msg.whatsapp || cleanPhone}</span>
                            </a>
                          )}
                        </div>

                        <div className="font-semibold text-sm text-purple-950 mb-2">
                          {msg.subject}
                        </div>

                        <div className="bg-white p-3.5 rounded-lg border border-slate-200/80 text-xs text-slate-700 whitespace-pre-line leading-relaxed font-sans">
                          {msg.content}
                        </div>

                        {/* File Action Section - GUARANTEED TO OPEN & DOWNLOAD ANY PDF / DOCUMENT */}
                        {(fileDataUrl || parsedManuscriptName) && (
                          <div className="mt-3 pt-3 border-t border-slate-200/80 bg-purple-50/50 p-3 rounded-lg border border-purple-200/60 flex flex-wrap items-center justify-between gap-2.5">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-[#700070] shrink-0" />
                              <span className="text-slate-800 text-xs font-semibold">
                                Manuscript: <strong className="text-purple-950 font-bold">{parsedManuscriptName || "Manuscript Document"}</strong>{" "}
                                {parsedManuscriptSize ? <span className="text-slate-500 font-normal">({parsedManuscriptSize})</span> : ""}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  openSubmissionDocument(msg, settingsForm);
                                  showToast(`Opening "${parsedManuscriptName || "Manuscript PDF"}"...`);
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#700070] hover:bg-[#5a005a] text-white text-xs font-bold rounded-md shadow-xs transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Open / View Document</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  downloadSubmissionDocument(msg, settingsForm);
                                  showToast(`Downloading "${parsedManuscriptName || "Manuscript"}"...`);
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-md shadow-xs transition-colors cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Download File</span>
                              </button>

                              <a
                                href="https://drive.google.com/drive/u/0/my-drive"
                                target="_blank"
                                rel="noreferrer"
                                onClick={() => {
                                  downloadSubmissionDocument(msg, settingsForm);
                                  showToast("Downloaded document for manthaninternational2025@gmail.com Drive upload!");
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold rounded-md transition-colors cursor-pointer"
                              >
                                <UploadCloud className="w-3.5 h-3.5 text-indigo-600" />
                                <span>Save to Google Drive</span>
                              </a>

                              {undertakingDataUrl && (
                                <a
                                  href={undertakingDataUrl}
                                  download={parsedUndertakingName || "undertaking.pdf"}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-md shadow-xs transition-colors"
                                >
                                  <Download className="w-3 h-3" />
                                  <span>Undertaking</span>
                                </a>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Bottom Action Footer */}
                        <div className="pt-3 mt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div className="flex flex-wrap items-center gap-3">
                            {waUrl && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-emerald-700 hover:underline font-semibold flex items-center gap-1"
                              >
                                <span>Chat on WhatsApp</span>
                              </a>
                            )}
                            <a
                              href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`}
                              className="text-[#700070] hover:underline font-semibold flex items-center gap-1"
                            >
                              <Send className="w-3 h-3" />
                              <span>Reply to Author</span>
                            </a>
                            <a
                              href={`mailto:manthaninternational2025@gmail.com?subject=${encodeURIComponent(
                                `[Drive Backup] Submission: ${msg.sender} (${parsedTracking || "New"})`
                              )}&body=${encodeURIComponent(
                                `Submission Details for manthaninternational2025@gmail.com Drive:\n\nCandidate: ${msg.sender}\nTracking ID: ${parsedTracking || ""}\nWhatsApp: ${cleanPhone}\nEmail: ${msg.email}\nAttached File: ${parsedManuscriptName}\n\nFull Details:\n${msg.content}`
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-indigo-700 hover:underline font-semibold flex items-center gap-1"
                            >
                              <UploadCloud className="w-3 h-3" />
                              <span>Forward to manthaninternational2025@gmail.com</span>
                            </a>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => toggleMessageRead(msg.id)}
                              className="text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
                            >
                              {msg.isRead ? "Mark Unread" : "Mark Read"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                deleteMessage(msg.id);
                                showToast("Submission deleted from inbox.");
                              }}
                              className="text-rose-500 hover:text-rose-700 font-semibold cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* =============================================================
              VIEW 11: SIDEBAR MENU WIDGETS CONFIG (FULLY EDITABLE)
             ============================================================= */}
          {activeTab === "sidebar-menu" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
              <div>
                <h2 className="font-editorial italic font-bold text-2xl text-slate-900">
                  Public Journal Sidebar Widgets
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Customize the cards, widgets, and links that appear on the right side of the public website.
                </p>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const cleanImpact = sidebarMenuState.impactFactorValue
                    ? sidebarMenuState.impactFactorValue.replace(/^Impact Factor:\s*/i, "").trim()
                    : settingsForm.impactFactor;
                  const updatedSettings = {
                    ...settingsForm,
                    impactFactor: cleanImpact || settingsForm.impactFactor,
                  };
                  _setSettingsForm(updatedSettings);
                  updateSettings(updatedSettings);
                  updateSidebarConfig(sidebarMenuState);
                  const ok = await saveAllLive({ 
                    sidebarConfig: sidebarMenuState,
                    settings: updatedSettings,
                  });
                  if (ok) {
                    userHasEdited.current.sidebar = false;
                    userHasEdited.current.settings = false;
                    showToast("✅ Sidebar widget configurations saved and synced across all devices!");
                  } else {
                    showToast("Sidebar configuration saved.");
                  }
                }}
                className="space-y-4 text-xs"
              >
                {/* Widget 1: Editorial policies */}
                <div className="border border-slate-200 p-4 rounded-lg bg-slate-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-sm">
                      Widget 1: Editorial Policies Links
                    </span>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sidebarMenuState.showEditorialPolicies}
                        onChange={(e) =>
                          setSidebarMenuState({
                            ...sidebarMenuState,
                            showEditorialPolicies: e.target.checked,
                          })
                        }
                        className="rounded text-[#700070]"
                      />
                      <span>Show on Public Sidebar</span>
                    </label>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Links to Publication Ethics, Peer Review Process, Open Access Policy, and Plagiarism.
                  </p>
                </div>

                {/* Widget 2: Cover Box */}
                <div className="border border-slate-200 p-4 rounded-lg bg-slate-50/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-sm">
                      Widget 2: Purple Journal Cover Card
                    </span>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sidebarMenuState.showCoverBox}
                        onChange={(e) =>
                          setSidebarMenuState({
                            ...sidebarMenuState,
                            showCoverBox: e.target.checked,
                          })
                        }
                        className="rounded text-[#700070]"
                      />
                      <span>Show Cover Card</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Cover Page Heading
                      </label>
                      <input
                        type="text"
                        value={sidebarMenuState.coverPageHeading ?? "Cover Page"}
                        onChange={(e) =>
                          setSidebarMenuState({
                            ...sidebarMenuState,
                            coverPageHeading: e.target.value,
                          })
                        }
                        placeholder="Cover Page"
                        className="w-full px-3 py-2 border border-slate-300 rounded bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Cover Image URL (Direct Link)
                      </label>
                      <input
                        type="text"
                        value={sidebarMenuState.coverImageUrl ?? "/images/manthan-cover-page.png"}
                        onChange={(e) => {
                          const updated = {
                            ...sidebarMenuState,
                            coverImageUrl: e.target.value,
                          };
                          setSidebarMenuState(updated);
                          updateSidebarConfig(updated);
                        }}
                        placeholder="/images/manthan-cover-page.png"
                        className="w-full px-3 py-2 border border-slate-300 rounded bg-white text-sm font-mono text-xs"
                      />
                    </div>
                  </div>

                  {/* Direct Cover Image Upload & Live Preview Card */}
                  <div className="p-3.5 bg-white border border-slate-200 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={sidebarMenuState.coverImageUrl || "/images/manthan-cover-page.png"}
                        alt="Cover Preview"
                        className="w-16 h-22 object-contain border border-slate-300 rounded shadow-xs bg-slate-50 shrink-0"
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (!target.src.includes("manthan-cover-page.png")) {
                            target.src = "/images/manthan-cover-page.png";
                          }
                        }}
                      />
                      <div className="text-xs text-slate-600">
                        <p className="font-bold text-slate-900 text-sm">
                          Cover: {sidebarMenuState.coverPageHeading || "Cover Page"}
                        </p>
                        <p className="text-slate-500 text-[11px] mt-0.5">
                          Displaying live on sidebar for all visitors. You can upload any new image (PNG, JPG, WebP) directly.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto">
                      <label
                        htmlFor="coverUploadInput"
                        className="flex-1 sm:flex-none px-3.5 py-2 bg-[#700070] hover:bg-[#550055] text-white rounded font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                      >
                        <FileUp className="w-3.5 h-3.5" />
                        <span>Upload New Cover</span>
                      </label>
                      <input
                        id="coverUploadInput"
                        type="file"
                        accept="image/*"
                        onChange={handleCoverPageUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={handleResetCoverPage}
                        className="px-3 py-2 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded text-xs font-semibold cursor-pointer transition-colors"
                        title="Reset to default official Manthan cover"
                      >
                        Reset Default
                      </button>
                    </div>
                  </div>
                </div>

                {/* Widget 3: Manuscript status */}
                <div className="border border-slate-200 p-4 rounded-lg bg-slate-50/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-sm">
                      Widget 3: Manuscript Status Button
                    </span>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sidebarMenuState.showManuscriptStatus}
                        onChange={(e) =>
                          setSidebarMenuState({
                            ...sidebarMenuState,
                            showManuscriptStatus: e.target.checked,
                          })
                        }
                        className="rounded text-[#700070]"
                      />
                      <span>Show Status Button</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Button Label
                      </label>
                      <input
                        type="text"
                        value={sidebarMenuState.manuscriptStatusText}
                        onChange={(e) =>
                          setSidebarMenuState({
                            ...sidebarMenuState,
                            manuscriptStatusText: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Destination Link
                      </label>
                      <input
                        type="text"
                        value={sidebarMenuState.manuscriptStatusLink}
                        onChange={(e) =>
                          setSidebarMenuState({
                            ...sidebarMenuState,
                            manuscriptStatusLink: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Widget: Plagiarism Removal Services */}
                <div className="border border-slate-200 p-4 rounded-lg bg-slate-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-sm">
                      Plagiarism Removal Services Button
                    </span>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(sidebarMenuState.showPlagiarismRemovalServices)}
                        onChange={(e) =>
                          setSidebarMenuState({
                            ...sidebarMenuState,
                            showPlagiarismRemovalServices: e.target.checked,
                          })
                        }
                        className="rounded text-[#700070]"
                      />
                      <span>Show on Sidebar</span>
                    </label>
                  </div>
                </div>

                {/* Widget: Plagiarism Remover Online */}
                <div className="border border-slate-200 p-4 rounded-lg bg-slate-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-sm">
                      Plagiarism Remover Online Link
                    </span>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(sidebarMenuState.showPlagiarismRemoverOnline)}
                        onChange={(e) =>
                          setSidebarMenuState({
                            ...sidebarMenuState,
                            showPlagiarismRemoverOnline: e.target.checked,
                          })
                        }
                        className="rounded text-[#700070]"
                      />
                      <span>Show on Sidebar</span>
                    </label>
                  </div>
                </div>

                {/* Widget 4: Impact Factor */}
                <div className="border border-slate-200 p-4 rounded-lg bg-slate-50/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-sm">
                      Widget 4: Impact Factor Display
                    </span>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sidebarMenuState.showImpactFactor}
                        onChange={(e) =>
                          setSidebarMenuState({
                            ...sidebarMenuState,
                            showImpactFactor: e.target.checked,
                          })
                        }
                        className="rounded text-[#700070]"
                      />
                      <span>Show Impact Factor</span>
                    </label>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Display Text
                    </label>
                    <input
                      type="text"
                      value={sidebarMenuState.impactFactorValue}
                      onChange={(e) =>
                        setSidebarMenuState({
                          ...sidebarMenuState,
                          impactFactorValue: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#700070] hover:bg-[#550055] text-white font-bold rounded flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Sidebar Configurations</span>
                </button>
              </form>
            </div>
          )}

          {/* =============================================================
              VIEW 12: ANNOUNCEMENT BAR (FULLY EDITABLE)
             ============================================================= */}
          {activeTab === "announcement" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div>
                <h2 className="font-editorial italic font-bold text-2xl text-slate-900">
                  Top Announcement Ticker
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update the live notification banner and submission deadlines across all portal pages.
                </p>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  updateAnnouncement(announcementState);
                  const ok = await saveAllLive({ announcement: announcementState });
                  if (ok) {
                    userHasEdited.current.announcement = false;
                    showToast("✅ Announcement ticker saved and synced across all devices!");
                  } else {
                    showToast("Announcement ticker saved.");
                  }
                }}
                className="space-y-4 text-xs"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="annActive"
                    checked={announcementState.active}
                    onChange={(e) =>
                      setAnnouncementState({ ...announcementState, active: e.target.checked })
                    }
                    className="rounded text-[#700070]"
                  />
                  <label htmlFor="annActive" className="font-bold text-slate-700 cursor-pointer">
                    Enable Top Announcement Ticker Live
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Notification Badge
                    </label>
                    <input
                      type="text"
                      value={announcementState.badge}
                      onChange={(e) =>
                        setAnnouncementState({ ...announcementState, badge: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Deadline Date
                    </label>
                    <input
                      type="text"
                      value={announcementState.deadline}
                      onChange={(e) =>
                        setAnnouncementState({ ...announcementState, deadline: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Announcement Message Text
                  </label>
                  <textarea
                    rows={3}
                    value={announcementState.text}
                    onChange={(e) =>
                      setAnnouncementState({ ...announcementState, text: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#700070] hover:bg-[#550055] text-white font-bold rounded flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Update Announcement Banner</span>
                </button>
              </form>
            </div>
          )}

          {/* =============================================================
              VIEW 13: PROFILE & SECURITY (CHANGE PASSWORD & CREDENTIALS)
             ============================================================= */}
          {activeTab === "profile" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
              <div>
                <h2 className="font-editorial italic font-bold text-2xl text-slate-900">
                  Administrator Profile &amp; Security
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Manage administrator credentials, contact email, and update login password.
                </p>
              </div>

              {/* Profile Details Form */}
              <form onSubmit={handleSaveProfile} className="space-y-4 text-xs border-b border-slate-200 pb-6">
                <h3 className="font-bold text-sm text-[#700070]">
                  Admin Account Details
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, name: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Admin Username
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.username}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, username: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Admin Official Email
                    </label>
                    <input
                      type="email"
                      required
                      value={profileForm.email}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, email: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Designation / Role
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.role}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, role: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#700070] hover:bg-[#550055] text-white font-bold rounded flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Update Profile Info</span>
                </button>
              </form>

              {/* Change Password Form */}
              <form onSubmit={handleUpdatePassword} className="space-y-4 text-xs">
                <h3 className="font-bold text-sm text-[#700070]">
                  Change Admin Password
                </h3>
                <p className="text-slate-500 text-[11px]">
                  Default Credentials: Username: <strong>impulse_admin</strong> • Password: <strong>Impulse@2026#Admin</strong>
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Current Password
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Enter current password"
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Min 5 characters"
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Re-enter new password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Update Password</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      {/* -------------------------------------------------------------
          ADD ARTICLE MODAL (CLICKABLE VOLUME/ISSUE + DOCUMENT UPLOAD)
         ------------------------------------------------------------- */}
      {newArticleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full p-6 shadow-2xl space-y-4 text-xs max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-editorial italic font-bold text-xl text-slate-900">
                  Add New Research Manuscript
                </h3>
                <p className="text-[11px] text-slate-500">
                  Upload PDF/DOC manuscripts, assign volume &amp; issue, and publish live to journal.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewArticleModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddArticle} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Article Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Socio-Economic Impact of Renewable Energy Transitions in Developing Economies"
                  value={newArticleForm.title}
                  onChange={(e) =>
                    setNewArticleForm({ ...newArticleForm, title: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070] text-xs font-medium"
                />
              </div>

              {/* Authors */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Author Names &amp; Institutional Affiliations <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Ramesh Kumar (Delhi University) & Dr. Suman Sen (JNU)"
                  value={newArticleForm.authors}
                  onChange={(e) =>
                    setNewArticleForm({ ...newArticleForm, authors: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070] text-xs"
                />
              </div>

              {/* Volume & Issue Controls (FULLY CLICKABLE & EDITABLE) */}
              <div className="p-3 bg-purple-50/60 border border-purple-100 rounded-lg space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-purple-900 text-xs flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#700070]" />
                    <span>Volume &amp; Issue Assignment</span>
                  </span>
                  <span className="text-[10px] text-purple-700 font-medium">
                    (Click or type to edit freely)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                      Quick Select Issue
                    </label>
                    <select
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val) return;
                        const [vol, iss] = val.split("|");
                        setNewArticleForm({
                          ...newArticleForm,
                          volume: vol || newArticleForm.volume,
                          issue: iss || newArticleForm.issue,
                        });
                      }}
                      className="w-full px-2.5 py-1.5 border border-purple-200 bg-white rounded text-xs text-slate-700 focus:border-[#700070]"
                    >
                      <option value="">-- Choose Existing Issue --</option>
                      {issuesList.map((iss) => (
                        <option key={iss.id} value={`${iss.volume}|${iss.issue}`}>
                          {iss.volume}, {iss.issue} ({iss.period})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                      Volume Name / No.
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Volume 1"
                      value={newArticleForm.volume}
                      onChange={(e) =>
                        setNewArticleForm({ ...newArticleForm, volume: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 border border-purple-300 bg-white rounded text-xs text-slate-800 font-medium focus:border-[#700070] focus:ring-1 focus:ring-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                      Issue Number
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Issue 1"
                      value={newArticleForm.issue}
                      onChange={(e) =>
                        setNewArticleForm({ ...newArticleForm, issue: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 border border-purple-300 bg-white rounded text-xs text-slate-800 font-medium focus:border-[#700070] focus:ring-1 focus:ring-[#700070]"
                    />
                  </div>
                </div>
              </div>

              {/* Research Metadata: DOI, Status, Pages, Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    DOI Identifier
                  </label>
                  <input
                    type="text"
                    value={newArticleForm.doi}
                    onChange={(e) =>
                      setNewArticleForm({ ...newArticleForm, doi: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] font-mono text-[11px]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Publication Status
                  </label>
                  <select
                    value={newArticleForm.status}
                    onChange={(e) =>
                      setNewArticleForm({ ...newArticleForm, status: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs"
                  >
                    <option value="Published">Published</option>
                    <option value="In Review">In Review</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Page Numbers
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. pp. 1-14"
                    value={newArticleForm.pages}
                    onChange={(e) =>
                      setNewArticleForm({ ...newArticleForm, pages: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Subject / Area
                  </label>
                  <select
                    value={newArticleForm.category}
                    onChange={(e) =>
                      setNewArticleForm({ ...newArticleForm, category: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs"
                  >
                    <option value="Social Sciences">Social Sciences</option>
                    <option value="Humanities & Literature">Humanities &amp; Literature</option>
                    <option value="Economics & Commerce">Economics &amp; Commerce</option>
                    <option value="Law & Legal Studies">Law &amp; Legal Studies</option>
                    <option value="Education & Pedagogy">Education &amp; Pedagogy</option>
                    <option value="Management Studies">Management Studies</option>
                    <option value="Multidisciplinary">Multidisciplinary</option>
                  </select>
                </div>
              </div>

              {/* Publication Date & Keywords */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Publication Date / Month
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. November 2026"
                    value={newArticleForm.date}
                    onChange={(e) =>
                      setNewArticleForm({ ...newArticleForm, date: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Keywords (comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Social Policy, India, Economic Survey, Governance"
                    value={newArticleForm.keywords}
                    onChange={(e) =>
                      setNewArticleForm({ ...newArticleForm, keywords: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs"
                  />
                </div>
              </div>

              {/* DOCUMENT UPLOAD SECTION (PDF, DOC, DOCX) */}
              <div className="border border-dashed border-[#700070]/40 bg-purple-50/30 p-4 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UploadCloud className="w-4 h-4 text-[#700070]" />
                    <span className="font-bold text-slate-900 text-xs">
                      Upload Manuscript Document (.pdf, .doc, .docx)
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Max size: 15MB
                  </span>
                </div>

                {newArticleForm.fileName || newArticleForm.fileData ? (
                  <div className="flex items-center justify-between bg-white border border-purple-200 p-2.5 rounded-md shadow-xs">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Paperclip className="w-4 h-4 text-[#700070] shrink-0" />
                      <div className="truncate">
                        <p className="font-bold text-slate-800 text-xs truncate">
                          {newArticleForm.fileName || "Uploaded Document"}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {newArticleForm.fileSize || "Ready for download"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {newArticleForm.fileData && (
                        <button
                          type="button"
                          onClick={() => openArticlePdf(newArticleForm, settings)}
                          className="px-2 py-1 text-[11px] font-bold text-[#700070] bg-purple-50 hover:bg-purple-100 rounded border border-purple-200 cursor-pointer"
                        >
                          Open &amp; View PDF
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(false)}
                        className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded"
                        title="Remove Document"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-purple-200 rounded-md bg-white hover:bg-purple-50/50 cursor-pointer transition-colors text-center group">
                    <FileUp className="w-6 h-6 text-[#700070] group-hover:scale-110 transition-transform mb-1" />
                    <span className="text-xs font-bold text-slate-700">
                      Click to choose or drag &amp; drop manuscript file
                    </span>
                    <span className="text-[11px] text-slate-500 mt-0.5">
                      Supports PDF, DOC, DOCX files
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={(e) => handleFileUpload(e, false)}
                      className="hidden"
                    />
                  </label>
                )}

                {/* Optional external PDF URL */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Or Enter Direct Document / PDF URL (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://example.com/papers/manuscript-sample.pdf"
                    value={newArticleForm.pdfUrl}
                    onChange={(e) =>
                      setNewArticleForm({ ...newArticleForm, pdfUrl: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs font-mono"
                  />
                </div>
              </div>

              {/* Abstract */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Manuscript Abstract
                </label>
                <textarea
                  rows={4}
                  placeholder="Paste manuscript abstract here summarizing the methodology, findings, and conclusion..."
                  value={newArticleForm.abstract}
                  onChange={(e) =>
                    setNewArticleForm({ ...newArticleForm, abstract: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070] text-xs"
                />
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setNewArticleModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded text-slate-600 hover:bg-slate-50 cursor-pointer font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#700070] hover:bg-[#550055] text-white font-bold rounded cursor-pointer shadow-sm transition-all"
                >
                  Publish Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          EDIT ARTICLE MODAL (CLICKABLE VOLUME/ISSUE + DOCUMENT UPLOAD)
         ------------------------------------------------------------- */}
      {editingArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full p-6 shadow-2xl space-y-4 text-xs max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-editorial italic font-bold text-xl text-slate-900">
                  Edit Article #{editingArticle.id}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Update article title, authors, volume, issue, documents, and research metadata.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingArticle(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedArticle} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Article Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingArticle.title}
                  onChange={(e) =>
                    setEditingArticle({ ...editingArticle, title: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070] text-xs font-medium"
                />
              </div>

              {/* Authors */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Author Names &amp; Affiliations <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingArticle.authors}
                  onChange={(e) =>
                    setEditingArticle({ ...editingArticle, authors: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070] text-xs"
                />
              </div>

              {/* Volume & Issue Controls (FULLY CLICKABLE & EDITABLE) */}
              <div className="p-3 bg-purple-50/60 border border-purple-100 rounded-lg space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-purple-900 text-xs flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#700070]" />
                    <span>Volume &amp; Issue Assignment</span>
                  </span>
                  <span className="text-[10px] text-purple-700 font-medium">
                    (Editable &amp; selectable)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                      Quick Select Issue
                    </label>
                    <select
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val) return;
                        const [vol, iss] = val.split("|");
                        setEditingArticle({
                          ...editingArticle,
                          volume: vol || editingArticle.volume,
                          issue: iss || editingArticle.issue,
                        });
                      }}
                      className="w-full px-2.5 py-1.5 border border-purple-200 bg-white rounded text-xs text-slate-700 focus:border-[#700070]"
                    >
                      <option value="">-- Choose Existing Issue --</option>
                      {issuesList.map((iss) => (
                        <option key={iss.id} value={`${iss.volume}|${iss.issue}`}>
                          {iss.volume}, {iss.issue} ({iss.period})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                      Volume Name / No.
                    </label>
                    <input
                      type="text"
                      required
                      value={editingArticle.volume || "Volume 1"}
                      onChange={(e) =>
                        setEditingArticle({ ...editingArticle, volume: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 border border-purple-300 bg-white rounded text-xs text-slate-800 font-medium focus:border-[#700070] focus:ring-1 focus:ring-[#700070]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                      Issue Number
                    </label>
                    <input
                      type="text"
                      required
                      value={editingArticle.issue || "Issue 1"}
                      onChange={(e) =>
                        setEditingArticle({ ...editingArticle, issue: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 border border-purple-300 bg-white rounded text-xs text-slate-800 font-medium focus:border-[#700070] focus:ring-1 focus:ring-[#700070]"
                    />
                  </div>
                </div>
              </div>

              {/* Research Metadata: DOI, Status, Pages, Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    DOI Identifier
                  </label>
                  <input
                    type="text"
                    value={editingArticle.doi}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, doi: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] font-mono text-[11px]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={editingArticle.status}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, status: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs"
                  >
                    <option value="Published">Published</option>
                    <option value="In Review">In Review</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Pages
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. pp. 1-14"
                    value={editingArticle.pages || ""}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, pages: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Category / Area
                  </label>
                  <select
                    value={editingArticle.category || "Social Sciences"}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, category: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs"
                  >
                    <option value="Social Sciences">Social Sciences</option>
                    <option value="Humanities & Literature">Humanities &amp; Literature</option>
                    <option value="Economics & Commerce">Economics &amp; Commerce</option>
                    <option value="Law & Legal Studies">Law &amp; Legal Studies</option>
                    <option value="Education & Pedagogy">Education &amp; Pedagogy</option>
                    <option value="Management Studies">Management Studies</option>
                    <option value="Multidisciplinary">Multidisciplinary</option>
                  </select>
                </div>
              </div>

              {/* Publication Date & Keywords */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Publication Date / Period
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. November 2026"
                    value={editingArticle.date || ""}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, date: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Keywords
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Social, Economy, Policy"
                    value={editingArticle.keywords || ""}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, keywords: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs"
                  />
                </div>
              </div>

              {/* DOCUMENT UPLOAD SECTION (PDF, DOC, DOCX) */}
              <div className="border border-dashed border-[#700070]/40 bg-purple-50/30 p-4 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UploadCloud className="w-4 h-4 text-[#700070]" />
                    <span className="font-bold text-slate-900 text-xs">
                      Manuscript Document (.pdf, .doc, .docx)
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Max size: 15MB
                  </span>
                </div>

                {editingArticle.fileName || editingArticle.fileData ? (
                  <div className="flex items-center justify-between bg-white border border-purple-200 p-2.5 rounded-md shadow-xs">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Paperclip className="w-4 h-4 text-[#700070] shrink-0" />
                      <div className="truncate">
                        <p className="font-bold text-slate-800 text-xs truncate">
                          {editingArticle.fileName || "Attached Manuscript"}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {editingArticle.fileSize || "Ready for download"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {editingArticle.fileData && (
                        <button
                          type="button"
                          onClick={() => openArticlePdf(editingArticle, settings)}
                          className="px-2 py-1 text-[11px] font-bold text-[#700070] bg-purple-50 hover:bg-purple-100 rounded border border-purple-200 cursor-pointer"
                        >
                          Open &amp; View PDF
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(true)}
                        className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded"
                        title="Remove Document"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-purple-200 rounded-md bg-white hover:bg-purple-50/50 cursor-pointer transition-colors text-center group">
                    <FileUp className="w-6 h-6 text-[#700070] group-hover:scale-110 transition-transform mb-1" />
                    <span className="text-xs font-bold text-slate-700">
                      Click to choose or drag &amp; drop manuscript file
                    </span>
                    <span className="text-[11px] text-slate-500 mt-0.5">
                      Supports PDF, DOC, DOCX files
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={(e) => handleFileUpload(e, true)}
                      className="hidden"
                    />
                  </label>
                )}

                {/* Optional external PDF URL */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Or External Document URL (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://example.com/papers/sample.pdf"
                    value={editingArticle.pdfUrl || ""}
                    onChange={(e) =>
                      setEditingArticle({ ...editingArticle, pdfUrl: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs font-mono"
                  />
                </div>
              </div>

              {/* Abstract */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Abstract
                </label>
                <textarea
                  rows={4}
                  value={editingArticle.abstract || ""}
                  onChange={(e) =>
                    setEditingArticle({ ...editingArticle, abstract: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070] text-xs"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingArticle(null)}
                  className="px-4 py-2 border border-slate-300 rounded text-slate-600 hover:bg-slate-50 cursor-pointer font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#700070] hover:bg-[#550055] text-white font-bold rounded cursor-pointer shadow-sm transition-all"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          ADD ISSUE MODAL
         ------------------------------------------------------------- */}
      {newIssueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4 text-xs">
            <h3 className="font-editorial italic font-bold text-xl text-slate-900">
              Create New Issue
            </h3>

            <form onSubmit={handleAddIssue} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Volume</label>
                  <input
                    type="text"
                    required
                    value={newIssueForm.volume}
                    onChange={(e) => setNewIssueForm({ ...newIssueForm, volume: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Issue</label>
                  <input
                    type="text"
                    required
                    value={newIssueForm.issue}
                    onChange={(e) => setNewIssueForm({ ...newIssueForm, issue: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Month &amp; Year Period</label>
                <input
                  type="text"
                  required
                  value={newIssueForm.period}
                  onChange={(e) => setNewIssueForm({ ...newIssueForm, period: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Issue Theme / Title</label>
                <input
                  type="text"
                  value={newIssueForm.theme}
                  onChange={(e) => setNewIssueForm({ ...newIssueForm, theme: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setNewIssueModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#700070] hover:bg-[#550055] text-white font-bold rounded cursor-pointer"
                >
                  Create Issue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          EDIT ISSUE MODAL (EDIT VOLUME, ISSUE, PERIOD, THEME, STATUS)
         ------------------------------------------------------------- */}
      {editingIssue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="font-editorial italic font-bold text-xl text-slate-900">
                Edit Issue #{editingIssue.id}
              </h3>
              <button
                type="button"
                onClick={() => setEditingIssue(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedIssue} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Volume</label>
                  <input
                    type="text"
                    required
                    value={editingIssue.volume}
                    onChange={(e) => setEditingIssue({ ...editingIssue, volume: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Issue</label>
                  <input
                    type="text"
                    required
                    value={editingIssue.issue}
                    onChange={(e) => setEditingIssue({ ...editingIssue, issue: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Period (Month/Year)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. September 2026"
                    value={editingIssue.period}
                    onChange={(e) => setEditingIssue({ ...editingIssue, period: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Publication Date</label>
                  <input
                    type="text"
                    placeholder="e.g. 2026-09-15"
                    value={editingIssue.publicationDate || ""}
                    onChange={(e) => setEditingIssue({ ...editingIssue, publicationDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Publication Status</label>
                <select
                  value={editingIssue.status}
                  onChange={(e) => setEditingIssue({ ...editingIssue, status: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                >
                  <option value="Published">Published</option>
                  <option value="Open for Submissions">Open for Submissions</option>
                  <option value="In Press">In Press</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Theme / Focus Title</label>
                <input
                  type="text"
                  value={editingIssue.theme}
                  onChange={(e) => setEditingIssue({ ...editingIssue, theme: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070]"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Are you sure you want to delete ${editingIssue.volume}, ${editingIssue.issue}?`)) {
                      const updated = issuesList.filter((iss: any) => iss.id !== editingIssue.id);
                      deleteIssue(editingIssue.id);
                      await saveAllLive({ issues: updated });
                      setEditingIssue(null);
                      showToast(`Issue "${editingIssue.volume}, ${editingIssue.issue}" deleted.`);
                    }
                  }}
                  className="px-3 py-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 border border-rose-200 rounded font-semibold cursor-pointer flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Issue</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingIssue(null)}
                    className="px-3 py-1.5 border border-slate-300 rounded text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-[#700070] hover:bg-[#550055] text-white font-bold rounded cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          ADD MEMBER MODAL (PHOTO UPLOAD + COMPLETE DETAILS)
         ------------------------------------------------------------- */}
      {newMemberModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div>
                <h3 className="font-editorial italic font-bold text-xl text-slate-900">
                  Add Editorial Board Member
                </h3>
                <p className="text-[11px] text-slate-500">
                  Upload member portrait, configure designation, institutional affiliation, and contact details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewMemberModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddMember} className="space-y-3.5">
              {/* Photo Upload Section */}
              <div className="flex items-center gap-4 p-3 bg-purple-50/50 border border-purple-100 rounded-lg">
                <div className="relative shrink-0">
                  {newMemberForm.photoData || newMemberForm.photoUrl ? (
                    <img
                      src={newMemberForm.photoData || newMemberForm.photoUrl}
                      alt="Preview"
                      className="w-16 h-16 rounded-full object-cover object-[50%_20%] border-2 border-[#700070] shadow-xs"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-purple-200/70 text-[#700070] flex flex-col items-center justify-center border-2 border-dashed border-purple-300">
                      <Camera className="w-5 h-5 text-[#700070]" />
                      <span className="text-[9px] font-bold mt-0.5">Photo</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <span className="block font-bold text-slate-800 text-xs">
                    Member Portrait / Photo
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-2.5 py-1 bg-white border border-purple-300 hover:bg-purple-100/50 text-[#700070] rounded font-semibold text-xs cursor-pointer inline-flex items-center gap-1.5 transition-colors">
                      <Camera className="w-3.5 h-3.5" />
                      <span>{newMemberForm.photoData ? "Change Photo" : "Upload Photo"}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/jpg"
                        onChange={(e) => handleMemberPhotoUpload(e, false)}
                        className="hidden"
                      />
                    </label>

                    {(newMemberForm.photoData || newMemberForm.photoUrl) && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMemberPhoto(false)}
                        className="px-2 py-1 text-rose-600 hover:text-rose-800 hover:bg-rose-50 border border-rose-200 rounded text-xs font-semibold"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    type="url"
                    placeholder="Or paste direct image URL (optional)"
                    value={newMemberForm.photoUrl}
                    onChange={(e) =>
                      setNewMemberForm({ ...newMemberForm, photoUrl: e.target.value })
                    }
                    className="w-full px-2 py-1 border border-slate-200 rounded text-[11px] font-mono bg-white"
                  />
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Full Name &amp; Academic Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Deepak Setia / Prof. Sunita Rao"
                  value={newMemberForm.name}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070] text-xs font-medium"
                />
              </div>

              {/* Role / Designation */}
              {/* Role & Academic Designation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Journal Role <span className="text-rose-500">*</span>
                  </label>
                  <div className="space-y-1.5">
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          setNewMemberForm({ ...newMemberForm, role: e.target.value });
                        }
                      }}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                    >
                      <option value="">-- Select Preset Role --</option>
                      <option value="Editor-in-Chief">Editor-in-Chief</option>
                      <option value="Associate Editor">Associate Editor</option>
                      <option value="Editorial Board Member">Editorial Board Member</option>
                      <option value="Senior Advisory Board Member">Senior Advisory Board Member</option>
                      <option value="Executive Reviewer">Executive Reviewer</option>
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Editor-in-Chief"
                      value={newMemberForm.role}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, role: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Academic Designation (Post) <span className="text-rose-500">*</span>
                  </label>
                  <div className="space-y-1.5">
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          setNewMemberForm({ ...newMemberForm, designation: e.target.value });
                        }
                      }}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                    >
                      <option value="">-- Select Academic Post --</option>
                      <option value="Assistant Professor">Assistant Professor</option>
                      <option value="Associate Professor">Associate Professor</option>
                      <option value="Professor">Professor</option>
                      <option value="Professor & Head">Professor & Head</option>
                      <option value="Senior Research Fellow">Senior Research Fellow</option>
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Assistant Professor"
                      value={newMemberForm.designation}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, designation: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* Institutional Affiliation */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Institutional Affiliation <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Department of Social Sciences, Delhi University / Manthan Journal"
                  value={newMemberForm.affiliation}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, affiliation: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070] text-xs"
                />
              </div>

              {/* Specialization Area & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Specialization / Subject Area</label>
                  <input
                    type="text"
                    placeholder="e.g. Social Sciences & Interdisciplinary Inquiry"
                    value={newMemberForm.specialization}
                    onChange={(e) => setNewMemberForm({ ...newMemberForm, specialization: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Official Email Address</label>
                  <input
                    type="email"
                    placeholder="e.g. editor@manthanjournal.com"
                    value={newMemberForm.email}
                    onChange={(e) => setNewMemberForm({ ...newMemberForm, email: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs font-mono"
                  />
                </div>
              </div>

              {/* Official Website URL */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Official Website / Faculty Profile Link (Optional)
                </label>
                <input
                  type="url"
                  placeholder="e.g. https://rlacollege.edu.in/faculty/dr-deepak-setia"
                  value={newMemberForm.websiteUrl}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, websiteUrl: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs font-mono"
                />
              </div>

              {/* ORCID & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ORCID / Scholar Profile Link</label>
                  <input
                    type="text"
                    placeholder="e.g. https://orcid.org/0000-0002-..."
                    value={newMemberForm.orcid}
                    onChange={(e) => setNewMemberForm({ ...newMemberForm, orcid: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone / Contact (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. +91 98765 43210"
                    value={newMemberForm.phone}
                    onChange={(e) => setNewMemberForm({ ...newMemberForm, phone: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs"
                  />
                </div>
              </div>

              {/* Bio Summary */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Brief Academic Bio / Profile</label>
                <textarea
                  rows={2}
                  placeholder="Brief scholarly background, notable research contributions, and affiliations..."
                  value={newMemberForm.bio}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, bio: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setNewMemberModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#700070] hover:bg-[#550055] text-white font-bold rounded cursor-pointer shadow-xs transition-colors"
                >
                  Add Member to Board
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          EDIT MEMBER MODAL (PHOTO UPLOAD, EDIT DETAILS & DELETE)
         ------------------------------------------------------------- */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div>
                <h3 className="font-editorial italic font-bold text-xl text-slate-900">
                  Edit Editorial Member
                </h3>
                <p className="text-[11px] text-slate-500">
                  Update photo, name, role, institutional affiliation, specialization, and credentials.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedMember} className="space-y-3.5">
              {/* Photo Upload Section */}
              <div className="flex items-center gap-4 p-3 bg-purple-50/50 border border-purple-100 rounded-lg">
                <div className="relative shrink-0">
                  {editingMember.photoData || editingMember.photoUrl ? (
                    <img
                      src={editingMember.photoData || editingMember.photoUrl}
                      alt={editingMember.name}
                      className="w-16 h-16 rounded-full object-cover object-[50%_20%] border-2 border-[#700070] shadow-xs"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-purple-200/70 text-[#700070] flex flex-col items-center justify-center border-2 border-dashed border-purple-300">
                      <Camera className="w-5 h-5 text-[#700070]" />
                      <span className="text-[9px] font-bold mt-0.5">Photo</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <span className="block font-bold text-slate-800 text-xs">
                    Member Portrait / Photo
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-2.5 py-1 bg-white border border-purple-300 hover:bg-purple-100/50 text-[#700070] rounded font-semibold text-xs cursor-pointer inline-flex items-center gap-1.5 transition-colors">
                      <Camera className="w-3.5 h-3.5" />
                      <span>{editingMember.photoData ? "Change Photo" : "Upload Photo"}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/jpg"
                        onChange={(e) => handleMemberPhotoUpload(e, true)}
                        className="hidden"
                      />
                    </label>

                    {(editingMember.photoData || editingMember.photoUrl) && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMemberPhoto(true)}
                        className="px-2 py-1 text-rose-600 hover:text-rose-800 hover:bg-rose-50 border border-rose-200 rounded text-xs font-semibold"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                  <input
                    type="url"
                    placeholder="Or paste direct image URL"
                    value={editingMember.photoUrl || ""}
                    onChange={(e) =>
                      setEditingMember({ ...editingMember, photoUrl: e.target.value })
                    }
                    className="w-full px-2 py-1 border border-slate-200 rounded text-[11px] font-mono bg-white"
                  />
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Full Name &amp; Academic Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingMember.name}
                  onChange={(e) => setEditingMember({ ...editingMember, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070] text-xs font-medium"
                />
              </div>

              {/* Role & Academic Designation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Journal Role <span className="text-rose-500">*</span>
                  </label>
                  <div className="space-y-1.5">
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          setEditingMember({ ...editingMember, role: e.target.value });
                        }
                      }}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                    >
                      <option value="">-- Choose Role Preset --</option>
                      <option value="Editor-in-Chief">Editor-in-Chief</option>
                      <option value="Associate Editor">Associate Editor</option>
                      <option value="Editorial Board Member">Editorial Board Member</option>
                      <option value="Senior Advisory Board Member">Senior Advisory Board Member</option>
                      <option value="Executive Reviewer">Executive Reviewer</option>
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Editor-in-Chief"
                      value={editingMember.role || ""}
                      onChange={(e) => setEditingMember({ ...editingMember, role: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Academic Designation (Post) <span className="text-rose-500">*</span>
                  </label>
                  <div className="space-y-1.5">
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          setEditingMember({ ...editingMember, designation: e.target.value });
                        }
                      }}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                    >
                      <option value="">-- Select Academic Post --</option>
                      <option value="Assistant Professor">Assistant Professor</option>
                      <option value="Associate Professor">Associate Professor</option>
                      <option value="Professor">Professor</option>
                      <option value="Professor & Head">Professor & Head</option>
                      <option value="Senior Research Fellow">Senior Research Fellow</option>
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Assistant Professor"
                      value={editingMember.designation || ""}
                      onChange={(e) => setEditingMember({ ...editingMember, designation: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* Institutional Affiliation */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Institutional Affiliation <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingMember.affiliation || ""}
                  onChange={(e) => setEditingMember({ ...editingMember, affiliation: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:border-[#700070] text-xs"
                />
              </div>

              {/* Specialization & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Specialization / Subject Area</label>
                  <input
                    type="text"
                    value={editingMember.specialization || ""}
                    onChange={(e) => setEditingMember({ ...editingMember, specialization: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={editingMember.email || ""}
                    onChange={(e) => setEditingMember({ ...editingMember, email: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs font-mono"
                  />
                </div>
              </div>

              {/* Official Website URL */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Official Website / Faculty Profile Link (Optional)
                </label>
                <input
                  type="url"
                  placeholder="e.g. https://rlacollege.edu.in/faculty/dr-deepak-setia"
                  value={editingMember.websiteUrl || ""}
                  onChange={(e) => setEditingMember({ ...editingMember, websiteUrl: e.target.value })}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs font-mono"
                />
              </div>

              {/* ORCID & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ORCID / Scholar Link</label>
                  <input
                    type="text"
                    placeholder="e.g. https://orcid.org/0000-0002-..."
                    value={editingMember.orcid || ""}
                    onChange={(e) => setEditingMember({ ...editingMember, orcid: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone / WhatsApp</label>
                  <input
                    type="text"
                    placeholder="e.g. +91 98765 43210"
                    value={editingMember.phone || ""}
                    onChange={(e) => setEditingMember({ ...editingMember, phone: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs"
                  />
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Brief Academic Bio / Profile</label>
                <textarea
                  rows={2}
                  placeholder="Scholarly background, affiliations..."
                  value={editingMember.bio || ""}
                  onChange={(e) => setEditingMember({ ...editingMember, bio: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded focus:border-[#700070] text-xs"
                />
              </div>

              {/* Actions with Delete Button */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Are you sure you want to delete ${editingMember.name}? This will remove them from the editorial board.`)) {
                      const updated = editorialMembers.filter((m: any) => m.id !== editingMember.id);
                      deleteMember(editingMember.id);
                      await saveAllLive({ members: updated });
                      setEditingMember(null);
                      showToast(`Removed "${editingMember.name}" from editorial board.`);
                    }
                  }}
                  className="px-3 py-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 border border-rose-200 rounded font-semibold cursor-pointer flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Member</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingMember(null)}
                    className="px-4 py-2 border border-slate-300 rounded text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#700070] hover:bg-[#550055] text-white font-bold rounded cursor-pointer shadow-xs transition-colors"
                  >
                    Save Member Info
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =============================================================
          MODAL: GOOGLE DRIVE REPOSITORY & AUTOMATION GUIDE
         ============================================================= */}
      {showDriveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-4 bg-linear-to-r from-purple-900 via-indigo-900 to-[#700070] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-purple-200" />
                <h3 className="font-bold text-base">Google Drive Vault Setup (manthaninternational2025@gmail.com)</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDriveModal(false)}
                className="p-1 hover:bg-white/20 rounded text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-700 leading-relaxed">
              <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-lg flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-emerald-950 text-sm">Google Drive Connected: manthaninternational2025@gmail.com</h4>
                  <p className="text-emerald-800 text-xs mt-0.5">
                    Whenever an author submits an article with a PDF, you can access, download, view in browser, and save the file to your Google Drive folder with 1-click.
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-sm mb-1">Method 1: 1-Click Save to Google Drive (Recommended)</h4>
                <p className="text-slate-600 mb-2">
                  In every submission card in Inbox, click <strong>"Save to Google Drive"</strong>. It immediately downloads the manuscript and opens your official Google Drive repository in a new tab so you can drag and drop it into your folder.
                </p>
                <a
                  href="https://drive.google.com/drive/u/0/my-drive"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#700070] hover:bg-[#5a005a] text-white font-bold rounded shadow-xs transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Google Drive (manthaninternational2025@gmail.com)</span>
                </a>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <h4 className="font-bold text-slate-900 text-sm mb-1">Method 2: Automatic Real-Time Webhook (Zero Manual Work)</h4>
                <p className="text-slate-600 mb-2">
                  If you want every candidate submission to automatically land into a Google Sheet and Google Drive folder inside <strong>manthaninternational2025@gmail.com</strong>, paste the Google Apps Script Web App URL below:
                </p>

                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://script.google.com/macros/s/AKfycbx.../exec"
                    value={settingsForm.googleDriveWebhookUrl || ""}
                    onChange={(e) => setSettingsForm({ ...settingsForm, googleDriveWebhookUrl: e.target.value })}
                    className="flex-1 px-3 py-1.5 border border-slate-300 rounded font-mono text-xs focus:border-[#700070]"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const updated = { ...settings, googleDriveWebhookUrl: settingsForm.googleDriveWebhookUrl };
                      updateSettings(updated);
                      await saveAllLive({ settings: updated });
                      showToast("Google Drive Webhook saved live!");
                    }}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded cursor-pointer transition-colors"
                  >
                    Save Webhook
                  </button>
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShowDriveModal(false)}
                className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
