"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  updateDoc,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { db, isAllowedAdminEmail, storage } from "@/lib/firebase";
import { fileToOptimizedDataUrl } from "@/lib/image";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  AnnouncementItem,
  CommunityMessage,
  ExamSubmission,
  Lecture,
  LectureProgress,
  LiveExam,
  PlatformNotification,
  Playlist,
  QuizQuestion,
  ResourceItem,
  SupportTicket,
  UserProfile,
} from "@/types/platform";
import {
  Users,
  Video,
  CheckSquare,
  Timer,
  FolderOpen,
  LifeBuoy,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  RefreshCw,
  MessageSquare,
  VolumeX,
  AlertTriangle,
  Ban,
  Pencil,
  Tv,
  Bell,
  ImagePlus,
  X,
  Save,
} from "lucide-react";

type AdminTab =
  | "students"
  | "lectures"
  | "assignments"
  | "exams"
  | "resources"
  | "support"
  | "community"
  | "news"
  | "notifications";

const getNow = () => Date.now();

export default function AdminDashboardPage() {
  const { t, lang } = useLanguage();
  const { profile, loading } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<AdminTab>("students");
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [allProgress, setAllProgress] = useState<LectureProgress[]>([]);
  const [exams, setExams] = useState<LiveExam[]>([]);
  const [examSubs, setExamSubs] = useState<ExamSubmission[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [communityMsgs, setCommunityMsgs] = useState<CommunityMessage[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [notifications, setNotifications] = useState<PlatformNotification[]>([]);
  const [onlyReported, setOnlyReported] = useState(false);
  const [commSearch, setCommSearch] = useState("");
  const [lecFilterPlaylist, setLecFilterPlaylist] = useState("all");
  const [lecSearch, setLecSearch] = useState("");
  const [selectedExamResultsId, setSelectedExamResultsId] = useState<string | null>(null);

  // Notification form
  const [notifTitleAr, setNotifTitleAr] = useState("");
  const [notifMessageAr, setNotifMessageAr] = useState("");
  const [notifType, setNotifType] = useState<"pinned" | "upcoming" | "new">("upcoming");
  const [notifPinned, setNotifPinned] = useState(true);

  // News TV form
  const [newsTitleAr, setNewsTitleAr] = useState("");
  const [newsTitleEn, setNewsTitleEn] = useState("");
  const [newsTextAr, setNewsTextAr] = useState("");
  const [newsImageUrl, setNewsImageUrl] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Playlist form
  const [editingPlaylistId, setEditingPlaylistId] = useState<string | null>(null);
  const [plTitleAr, setPlTitleAr] = useState("");
  const [plTitleEn, setPlTitleEn] = useState("");
  const [plDescriptionAr, setPlDescriptionAr] = useState("");
  const [plDescriptionEn, setPlDescriptionEn] = useState("");
  const [plThumbnailUrl, setPlThumbnailUrl] = useState("");
  const [plThumbBusy, setPlThumbBusy] = useState(false);

  // Lecture form
  const [editingLectureId, setEditingLectureId] = useState<string | null>(null);
  const [lecPlaylistId, setLecPlaylistId] = useState<string>("");
  const [lecOrder, setLecOrder] = useState(1);
  const [lecTitleAr, setLecTitleAr] = useState("");
  const [lecTitleEn, setLecTitleEn] = useState("");
  const [lecDescAr, setLecDescAr] = useState("");
  const [lecDescEn, setLecDescEn] = useState("");
  const [lecVideoType, setLecVideoType] = useState<"mp4" | "youtube">("mp4");
  const [lecVideoUrl, setLecVideoUrl] = useState("");
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [lecHasAssignment, setLecHasAssignment] = useState(true);
  const [lecAssignAr, setLecAssignAr] = useState("");
  const [lecAssignEn, setLecAssignEn] = useState("");
  const [lecQuiz, setLecQuiz] = useState<QuizQuestion[]>([
    {
      id: "q1",
      questionAr: "",
      questionEn: "",
      optionsAr: ["", "", "", ""],
      optionsEn: ["", "", "", ""],
      correctIndex: 0,
    },
  ]);

  // Live Exam form
  const [examTitleAr, setExamTitleAr] = useState("");
  const [examTitleEn, setExamTitleEn] = useState("");
  const [examStart, setExamStart] = useState("");
  const [examEnd, setExamEnd] = useState("");
  const [examDuration, setExamDuration] = useState(30);
  const [examQuiz, setExamQuiz] = useState<QuizQuestion[]>([
    {
      id: "eq1",
      questionAr: "",
      questionEn: "",
      optionsAr: ["", "", "", ""],
      optionsEn: ["", "", "", ""],
      correctIndex: 0,
    },
  ]);

  // Resource form
  const [resTitleAr, setResTitleAr] = useState("");
  const [resTitleEn, setResTitleEn] = useState("");
  const [resCategory, setResCategory] = useState<"pdf" | "video" | "link" | "sheet">("pdf");
  const [resUrl, setResUrl] = useState("");

  // Grading & Support state
  const [gradeInputs, setGradeInputs] = useState<Record<string, { grade: number; feedback: string }>>({});
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});

  const loadAll = useCallback(async () => {
    if (!db) return;
    const [uSnap, lSnap, pSnap, eSnap, esSnap, rSnap, tSnap, cSnap, aSnap, nSnap, plSnap] =
      await Promise.all([
        getDocs(collection(db, "users")),
        getDocs(collection(db, "lectures")),
        getDocs(collection(db, "progress")),
        getDocs(collection(db, "liveExams")),
        getDocs(collection(db, "examSubmissions")),
        getDocs(collection(db, "resources")),
        getDocs(collection(db, "supportTickets")),
        getDocs(collection(db, "communityMessages")),
        getDocs(collection(db, "announcements")).catch(() => null),
        getDocs(collection(db, "notifications")).catch(() => null),
        getDocs(collection(db, "playlists")).catch(() => null),
      ]);

    setStudents(
      uSnap.docs
        .map((d) => d.data() as UserProfile)
        .filter((u) => u.role !== "admin")
    );
    setLectures(
      lSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Lecture, "id">) }))
        .sort((a, b) => a.order - b.order)
    );
    setAllProgress(pSnap.docs.map((d) => d.data() as LectureProgress));
    setExams(
      eSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LiveExam, "id">) }))
    );
    setExamSubs(esSnap.docs.map((d) => d.data() as ExamSubmission));
    setResources(
      rSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ResourceItem, "id">),
      }))
    );
    setTickets(
      tSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SupportTicket, "id">),
      }))
    );
    setCommunityMsgs(
      cSnap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CommunityMessage, "id">),
        }))
        .sort((a, b) => b.createdAt - a.createdAt)
    );
    if (aSnap) {
      setAnnouncements(
        aSnap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<AnnouncementItem, "id">),
          }))
          .sort((a, b) => b.createdAt - a.createdAt)
      );
    }
    if (nSnap) {
      setNotifications(
        nSnap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PlatformNotification, "id">),
          }))
          .sort((a, b) => b.createdAt - a.createdAt)
      );
    }
    if (plSnap) {
      setPlaylists(
        plSnap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Playlist, "id">),
          }))
          .sort((a, b) => a.order - b.order)
      );
    }
  }, []);

  useEffect(() => {
    if (!loading) {
      const verified =
        typeof window !== "undefined" &&
        sessionStorage.getItem("bunny_admin_verified") === "true";
      if (
        !profile ||
        profile.role !== "admin" ||
        !isAllowedAdminEmail(profile.email) ||
        !verified
      ) {
        router.replace("/admin/login");
      } else {
        const id = setTimeout(() => {
          void loadAll();
        }, 0);
        return () => clearTimeout(id);
      }
    }
  }, [loading, profile, router, loadAll]);

  const handleMp4Upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !storage) return;
    const storageRef = ref(storage, `lectures/${Date.now()}_${file.name}`);
    const task = uploadBytesResumable(storageRef, file);

    task.on(
      "state_changed",
      (snap) => {
        const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
        setUploadPct(pct);
      },
      (err) => {
        alert(err.message);
        setUploadPct(null);
      },
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        setLecVideoUrl(url);
        setUploadPct(null);
      }
    );
  };

  const resetPlaylistForm = () => {
    setEditingPlaylistId(null);
    setPlTitleAr("");
    setPlTitleEn("");
    setPlDescriptionAr("");
    setPlDescriptionEn("");
    setPlThumbnailUrl("");
  };

  const handleStartEditPlaylist = (pl: Playlist) => {
    setEditingPlaylistId(pl.id);
    setPlTitleAr(pl.titleAr);
    setPlTitleEn(pl.titleEn || "");
    setPlDescriptionAr(pl.descriptionAr || "");
    setPlDescriptionEn(pl.descriptionEn || "");
    setPlThumbnailUrl(pl.thumbnailUrl || "");
  };

  const handlePlaylistThumbUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert(
        lang === "ar"
          ? "من فضلك اختر ملف صورة صحيح (JPG / PNG / WEBP)."
          : "Please choose a valid image file (JPG / PNG / WEBP)."
      );
      return;
    }
    setPlThumbBusy(true);
    try {
      const dataUrl = await fileToOptimizedDataUrl(file, {
        maxWidth: 960,
        maxHeight: 540,
        maxChars: 380_000,
      });
      if (dataUrl.length > 420_000) {
        alert(
          lang === "ar"
            ? "الصورة كبيرة جداً. من فضلك اختر صورة أصغر أو استخدم رابط صورة."
            : "Image is too large. Please pick a smaller image or paste an image URL."
        );
        return;
      }
      setPlThumbnailUrl(dataUrl);
    } catch {
      alert(
        lang === "ar"
          ? "تعذر قراءة الصورة. جرب صورة أخرى."
          : "Could not read this image. Try another one."
      );
    } finally {
      setPlThumbBusy(false);
    }
  };

  const handleSavePlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !plTitleAr.trim()) return;

    const payload = {
      titleAr: plTitleAr.trim(),
      titleEn: plTitleEn.trim() || plTitleAr.trim(),
      descriptionAr: plDescriptionAr.trim(),
      descriptionEn: plDescriptionEn.trim() || plDescriptionAr.trim(),
      thumbnailUrl: plThumbnailUrl.trim(),
    };

    if (editingPlaylistId) {
      await updateDoc(doc(db, "playlists", editingPlaylistId), payload);
    } else {
      const nextOrder =
        playlists.reduce((max, p) => Math.max(max, p.order || 0), 0) + 1;
      await addDoc(collection(db, "playlists"), {
        ...payload,
        order: nextOrder,
        createdAt: getNow(),
      });
    }

    resetPlaylistForm();
    await loadAll();
  };

  const resetLectureForm = (nextOrder?: number) => {
    setEditingLectureId(null);
    setLecPlaylistId("");
    if (nextOrder !== undefined) setLecOrder(nextOrder);
    setLecTitleAr("");
    setLecTitleEn("");
    setLecDescAr("");
    setLecDescEn("");
    setLecVideoType("mp4");
    setLecVideoUrl("");
    setLecHasAssignment(true);
    setLecAssignAr("");
    setLecAssignEn("");
    setLecQuiz([
      {
        id: "q1",
        questionAr: "",
        questionEn: "",
        optionsAr: ["", "", "", ""],
        optionsEn: ["", "", "", ""],
        correctIndex: 0,
      },
    ]);
  };

  const handleStartEditLecture = (lec: Lecture) => {
    setEditingLectureId(lec.id);
    setLecPlaylistId(lec.playlistId || "");
    setLecOrder(lec.order);
    setLecTitleAr(lec.titleAr);
    setLecTitleEn(lec.titleEn);
    setLecDescAr(lec.descriptionAr);
    setLecDescEn(lec.descriptionEn);
    setLecVideoType(lec.videoType);
    setLecVideoUrl(lec.videoUrl);
    const hasAssign =
      lec.hasAssignment !== false &&
      Boolean(lec.assignmentPromptAr?.trim() || lec.assignmentPromptEn?.trim());
    setLecHasAssignment(hasAssign);
    setLecAssignAr(lec.assignmentPromptAr || "");
    setLecAssignEn(lec.assignmentPromptEn || "");
    setLecQuiz(
      lec.quiz.length > 0
        ? lec.quiz.map((q) => ({
            ...q,
            optionsAr: [...q.optionsAr],
            optionsEn: [...q.optionsEn],
          }))
        : [
            {
              id: "q1",
              questionAr: "",
              questionEn: "",
              optionsAr: ["", "", "", ""],
              optionsEn: ["", "", "", ""],
              correctIndex: 0,
            },
          ]
    );
  };

  const handleCreateLecture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !lecVideoUrl.trim()) return;
    const payload = {
      playlistId: lecPlaylistId || "",
      order: Number(lecOrder),
      titleAr: lecTitleAr.trim(),
      titleEn: lecTitleEn.trim() || lecTitleAr.trim(),
      descriptionAr: lecDescAr.trim(),
      descriptionEn: lecDescEn.trim() || lecDescAr.trim(),
      videoType: lecVideoType,
      videoUrl: lecVideoUrl.trim(),
      durationMinutes: 30,
      hasAssignment: lecHasAssignment,
      assignmentPromptAr: lecHasAssignment ? lecAssignAr.trim() : "",
      assignmentPromptEn: lecHasAssignment
        ? lecAssignEn.trim() || lecAssignAr.trim()
        : "",
      quiz: lecQuiz.filter((q) => q.questionAr.trim() || q.questionEn.trim()),
    };

    if (editingLectureId) {
      await updateDoc(doc(db, "lectures", editingLectureId), payload);
      resetLectureForm(lectures.length + 1);
    } else {
      await addDoc(collection(db, "lectures"), {
        ...payload,
        createdAt: getNow(),
      });
      resetLectureForm(Number(lecOrder) + 1);
    }
    await loadAll();
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !examStart || !examEnd) return;
    await addDoc(collection(db, "liveExams"), {
      titleAr: examTitleAr.trim(),
      titleEn: examTitleEn.trim() || examTitleAr.trim(),
      descriptionAr: "",
      descriptionEn: "",
      startsAt: new Date(examStart).getTime(),
      endsAt: new Date(examEnd).getTime(),
      durationMinutes: Number(examDuration),
      questions: examQuiz.filter((q) => q.questionAr.trim() || q.questionEn.trim()),
      isActive: true,
      createdAt: Date.now(),
    });
    setExamTitleAr("");
    setExamTitleEn("");
    await loadAll();
  };

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !resUrl.trim()) return;
    await addDoc(collection(db, "resources"), {
      titleAr: resTitleAr.trim(),
      titleEn: resTitleEn.trim() || resTitleAr.trim(),
      category: resCategory,
      url: resUrl.trim(),
      createdAt: Date.now(),
    });
    setResTitleAr("");
    setResTitleEn("");
    setResUrl("");
    await loadAll();
  };

  const handleGradeAssignment = async (
    prog: LectureProgress,
    status: "approved" | "needs_revision"
  ) => {
    if (!db) return;
    const g = gradeInputs[prog.id] || { grade: 100, feedback: "" };
    await updateDoc(doc(db, "progress", prog.id), {
      assignmentStatus: status,
      adminGrade: Number(g.grade),
      adminFeedback: g.feedback,
      updatedAt: getNow(),
    });
    if (status === "approved") {
      await updateDoc(doc(db, "users", prog.uid), {
        xp: increment(100),
      }).catch(() => {});
    }
    await loadAll();
  };

  const handleReplyTicket = async (tk: SupportTicket) => {
    if (!db || !replyInputs[tk.id]?.trim()) return;
    await updateDoc(doc(db, "supportTickets", tk.id), {
      adminReply: replyInputs[tk.id].trim(),
      status: "replied",
      updatedAt: getNow(),
    });
    await loadAll();
  };

  const handleToggleMute = async (uid: string, currentMuted?: boolean) => {
    if (!db) return;
    await updateDoc(doc(db, "users", uid), { isMuted: !currentMuted });
    await loadAll();
  };

  const handleWarnStudent = async (uid: string) => {
    if (!db) return;
    const reason = window.prompt(
      lang === "ar" ? "اكتب سبب الإنذار للطالب:" : "Enter warning reason:"
    );
    if (reason === null) return;
    await updateDoc(doc(db, "users", uid), {
      warningsCount: increment(1),
      lastWarning:
        reason.trim() ||
        (lang === "ar"
          ? "تحذير من مخالفة قواعد المنصة"
          : "Platform rule violation warning"),
    });
    await loadAll();
  };

  const handleWithdrawWarning = async (uid: string, currentCount = 0) => {
    if (!db || currentCount <= 0) return;
    const nextCount = Math.max(0, currentCount - 1);
    await updateDoc(doc(db, "users", uid), {
      warningsCount: nextCount,
      ...(nextCount === 0 ? { lastWarning: "" } : {}),
    });
    await loadAll();
  };

  const handleToggleBan = async (uid: string, currentBanned?: boolean) => {
    if (!db) return;
    await updateDoc(doc(db, "users", uid), { isBanned: !currentBanned });
    await loadAll();
  };

  const handleSetStudentXp = async (uid: string, currentXp = 0) => {
    if (!db) return;
    const raw = window.prompt(
      lang === "ar" ? "أدخل نقاط XP الجديدة للطالب:" : "Enter new XP value:",
      String(currentXp)
    );
    if (raw === null) return;
    const parsed = Math.max(0, Math.floor(Number(raw) || 0));
    await updateDoc(doc(db, "users", uid), { xp: parsed });
    await loadAll();
  };

  const handleDeleteCommunityMsg = async (msgId: string) => {
    if (!db) return;
    await deleteDoc(doc(db, "communityMessages", msgId));
    await loadAll();
  };

  const handleNewsImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 450 * 1024) {
      alert(
        lang === "ar"
          ? "الحد الأقصى لحجم الصورة 450 كيلوبايت (أو يمكنك وضع رابط الصورة مباشرة)."
          : "Max image size is 450KB (or paste an image URL)."
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setNewsImageUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const handlePublishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || (!newsTitleAr.trim() && !newsImageUrl.trim())) return;
    await addDoc(collection(db, "announcements"), {
      titleAr: newsTitleAr.trim() || "إعلان جديد",
      titleEn: newsTitleEn.trim() || newsTitleAr.trim() || "Announcement",
      textAr: newsTextAr.trim(),
      textEn: newsTextAr.trim(),
      imageUrl: newsImageUrl.trim(),
      isActive: true,
      createdAt: getNow(),
    });
    setNewsTitleAr("");
    setNewsTitleEn("");
    setNewsTextAr("");
    setNewsImageUrl("");
    await loadAll();
  };

  const handlePublishNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !notifTitleAr.trim()) return;
    await addDoc(collection(db, "notifications"), {
      titleAr: notifTitleAr.trim(),
      titleEn: notifTitleAr.trim(),
      messageAr: notifMessageAr.trim(),
      messageEn: notifMessageAr.trim(),
      type: notifType,
      isPinned: notifPinned,
      createdAt: getNow(),
    });
    setNotifTitleAr("");
    setNotifMessageAr("");
    await loadAll();
  };

  const [now, setNow] = useState(0);

  useEffect(() => {
    const initId = setTimeout(() => setNow(Date.now()), 0);
    const id = setInterval(() => setNow(Date.now()), 15000);
    return () => {
      clearTimeout(initId);
      clearInterval(id);
    };
  }, []);

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center font-black">
        {t.loading}
      </div>
    );
  }

  const isStudentOnline = (s: UserProfile) =>
    Boolean(s.isOnline && s.lastSeen && now - s.lastSeen < 90000);

  const onlineCount = students.filter(isStudentOnline).length;
  const pendingAssignments = allProgress.filter(
    (p) => p.assignmentStatus === "submitted"
  );
  const openTickets = tickets.filter((tk) => tk.status === "open");

  const filteredStudents = students.filter(
    (s) =>
      s.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.phone?.includes(searchQuery) ||
      s.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const tabs: { key: AdminTab; label: string; icon: React.ElementType }[] = [
    { key: "students", label: t.adminStudents, icon: Users },
    { key: "lectures", label: t.adminLectures, icon: Video },
    { key: "assignments", label: t.adminAssignments, icon: CheckSquare },
    { key: "exams", label: t.adminExams, icon: Timer },
    { key: "resources", label: t.adminResources, icon: FolderOpen },
    { key: "support", label: t.adminSupport, icon: LifeBuoy },
    {
      key: "community",
      label: lang === "ar" ? "المجتمع والرقابة" : "Community Mod",
      icon: MessageSquare,
    },
    {
      key: "news",
      label: lang === "ar" ? "تلفزيون الأخبار" : "News TV",
      icon: Tv,
    },
    {
      key: "notifications",
      label: lang === "ar" ? "الإشعارات المثبتة" : "Notifications",
      icon: Bell,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col pixel-grid-bg">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 py-5 sm:py-8 space-y-5 sm:space-y-6">
        <div className="bg-pixel-black text-pixel-white pixel-box-yellow p-4 sm:p-5 flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-black text-pixel-yellow">
              {t.adminDashboard}
            </h1>
            <p className="text-[11px] sm:text-xs text-gray-300 font-bold break-all" dir="ltr">
              {profile.email}
            </p>
          </div>

          <button
            onClick={loadAll}
            className="pixel-btn bg-pixel-yellow text-pixel-black px-3 sm:px-4 py-2 text-xs font-black flex items-center gap-2 self-start sm:self-auto"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{lang === "ar" ? "تحديث البيانات" : "Refresh"}</span>
          </button>
        </div>

        {/* Live Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-pixel-white pixel-box p-4">
            <p className="text-xs font-bold text-gray-600">{t.student}</p>
            <p className="text-3xl font-pixel font-black">{students.length}</p>
          </div>
          <div className="bg-pixel-yellow pixel-box p-4">
            <p className="text-xs font-bold">{t.onlineNow}</p>
            <p className="text-3xl font-pixel font-black text-pixel-crimson">
              {onlineCount}
            </p>
          </div>
          <div className="bg-pixel-white pixel-box p-4">
            <p className="text-xs font-bold text-gray-600">
              {t.adminAssignments}
            </p>
            <p className="text-3xl font-pixel font-black">
              {pendingAssignments.length}
            </p>
          </div>
          <div className="bg-pixel-crimson text-pixel-white pixel-box p-4">
            <p className="text-xs font-bold">{t.adminSupport}</p>
            <p className="text-3xl font-pixel font-black">{openTickets.length}</p>
          </div>
        </div>

        {/* Admin Tabs */}
        <div className="flex overflow-x-auto pb-2 lg:pb-0 lg:flex-wrap gap-2">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={`pixel-btn shrink-0 whitespace-nowrap px-3.5 sm:px-4 py-2 sm:py-2.5 font-black text-xs sm:text-sm flex items-center gap-2 ${
                  active
                    ? "bg-pixel-crimson text-pixel-white"
                    : "bg-pixel-white text-pixel-black hover:bg-pixel-yellow"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1. STUDENTS & LIVE ANALYTICS */}
        {tab === "students" && (
          <div className="space-y-4">
            <input
              type="text"
              placeholder={
                lang === "ar"
                  ? "ابحث بالاسم أو الهاتف أو الإيميل..."
                  : "Search by name, phone, or email..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full max-w-md border-2 border-pixel-black bg-pixel-white px-4 py-2.5 font-bold text-sm"
            />

            <div className="grid md:grid-cols-2 gap-4">
              {filteredStudents.map((st) => {
                const stProg = allProgress.filter((p) => p.uid === st.uid);
                const stExams = examSubs.filter((e) => e.uid === st.uid);
                const avgWatch = stProg.length
                  ? Math.round(
                      stProg.reduce((acc, p) => acc + (p.watchPercent || 0), 0) /
                        stProg.length
                    )
                  : 0;
                const online = isStudentOnline(st);

                const isLecDone = (lec: Lecture) => {
                  const p = stProg.find((item) => item.lectureId === lec.id);
                  if (!p) return false;
                  const quizOk = lec.quiz.length === 0 || p.quizPassed;
                  const hasAssign =
                    lec.hasAssignment !== false &&
                    Boolean(lec.assignmentPromptAr?.trim() || lec.assignmentPromptEn?.trim());
                  const assignOk = !hasAssign || p.assignmentStatus === "approved";
                  return p.videoCompleted && quizOk && assignOk;
                };

                const completedLecsCount = lectures.filter(isLecDone).length;
                const currentLec =
                  lectures.find((lec) => !isLecDone(lec)) ||
                  lectures[lectures.length - 1];
                const currentLecProg = currentLec
                  ? stProg.find((item) => item.lectureId === currentLec.id)
                  : undefined;

                return (
                  <div
                    key={st.uid}
                    className="bg-pixel-white pixel-box p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-black">{st.fullName}</h3>
                        <p className="text-xs font-bold text-gray-600" dir="ltr">
                          {st.email}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 text-xs font-black border-2 border-pixel-black ${
                          online
                            ? "bg-pixel-yellow text-pixel-black"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        ● {online ? t.onlineNow : t.offlineNow}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs font-bold bg-pixel-paper border-2 border-pixel-black p-3">
                      <div>Phone: {st.phone}</div>
                      <div>Parent: {st.contactPhone}</div>
                      <div>DOB: {st.birthDate}</div>
                      <div>
                        Track:{" "}
                        {st.track === "arabic" ? t.trackArabic : t.trackLanguages}
                      </div>
                    </div>

                    {/* Current Lecture & Course Progress */}
                    {lectures.length > 0 && currentLec && (
                      <div className="bg-pixel-black text-pixel-white border-2 border-pixel-black p-2.5 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-pixel-yellow font-black">
                            {completedLecsCount >= lectures.length
                              ? lang === "ar"
                                ? "أنهى جميع المحاضرات ✓"
                                : "Completed All Lectures ✓"
                              : lang === "ar"
                              ? `المحاضرة الحالية: #${currentLec.order} — ${currentLec.titleAr}`
                              : `Current Lecture: #${currentLec.order} — ${currentLec.titleEn}`}
                          </span>
                          <span className="bg-pixel-crimson text-pixel-white px-1.5 py-0.5 font-pixel text-[10px] shrink-0">
                            {completedLecsCount}/{lectures.length}
                          </span>
                        </div>
                        <div className="text-[11px] text-gray-300 font-bold">
                          {lang === "ar" ? "مشاهدة المحاضرة الحالية:" : "Current Watch:"}{" "}
                          <span className="text-pixel-yellow">
                            {currentLecProg?.watchPercent || 0}%
                          </span>
                          {currentLecProg?.quizPassed && (
                            <span className="ms-2 text-green-400">
                              • Quiz {currentLecProg.quizScore}% ✓
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-4 gap-2 text-center text-xs font-black">
                      <div className="bg-pixel-yellow border-2 border-pixel-black p-2">
                        <div>Watch %</div>
                        <div className="text-base">{avgWatch}%</div>
                      </div>
                      <div className="bg-pixel-white border-2 border-pixel-black p-2">
                        <div>XP</div>
                        <div className="text-base text-pixel-crimson">
                          {st.xp || 0}
                        </div>
                      </div>
                      <div className="bg-pixel-white border-2 border-pixel-black p-2">
                        <div>Exams</div>
                        <div className="text-base">
                          {stExams.length
                            ? `${stExams[stExams.length - 1].percent}%`
                            : "—"}
                        </div>
                      </div>
                      <div className="bg-pixel-white border-2 border-pixel-black p-2">
                        <div>Warnings</div>
                        <div className="text-base text-pixel-crimson">
                          {st.warningsCount || 0}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleToggleMute(st.uid, st.isMuted)}
                        className={`pixel-btn px-3 py-1.5 text-xs font-black flex items-center gap-1 ${
                          st.isMuted
                            ? "bg-pixel-yellow text-pixel-black"
                            : "bg-pixel-paper text-pixel-black"
                        }`}
                      >
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>{st.isMuted ? "فك الكتم / Unmute" : "ميوت / Mute"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleWarnStudent(st.uid)}
                        className="pixel-btn bg-pixel-yellow px-3 py-1.5 text-xs font-black flex items-center gap-1"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 text-pixel-crimson" />
                        <span>إنذار / Warn</span>
                      </button>

                      {(st.warningsCount || 0) > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            handleWithdrawWarning(st.uid, st.warningsCount)
                          }
                          className="pixel-btn bg-pixel-white px-3 py-1.5 text-xs font-black flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5 text-pixel-crimson" />
                          <span>سحب الإنذار / Withdraw</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleSetStudentXp(st.uid, st.xp)}
                        className="pixel-btn bg-pixel-white px-3 py-1.5 text-xs font-black flex items-center gap-1"
                      >
                        <Pencil className="w-3.5 h-3.5 text-pixel-crimson" />
                        <span>تعديل XP</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleBan(st.uid, st.isBanned)}
                        className={`pixel-btn px-3 py-1.5 text-xs font-black flex items-center gap-1 ${
                          st.isBanned
                            ? "bg-pixel-black text-pixel-yellow"
                            : "bg-pixel-crimson text-pixel-white"
                        }`}
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>{st.isBanned ? "فك الحظر / Unban" : "حظر / Ban"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. LECTURES MANAGER */}
        {tab === "lectures" && (
          <div className="space-y-6">
            {/* Playlists / Courses Manager */}
            <div className="bg-pixel-white pixel-box p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-black flex items-center gap-2">
                  <ImagePlus className="w-5 h-5 text-pixel-crimson" />
                  <span>
                    {lang === "ar"
                      ? "الكورسات وصور الغلاف"
                      : "Courses & Thumbnails"}
                  </span>
                </h2>
                {editingPlaylistId && (
                  <button
                    type="button"
                    onClick={resetPlaylistForm}
                    className="pixel-btn bg-pixel-paper px-3 py-1 text-xs font-black"
                  >
                    {lang === "ar" ? "إلغاء التعديل" : "Cancel Edit"}
                  </button>
                )}
              </div>

              <div className="grid lg:grid-cols-12 gap-5">
                <form
                  onSubmit={handleSavePlaylist}
                  className="lg:col-span-5 bg-pixel-paper border-2 border-pixel-black p-4 space-y-3"
                >
                  <h3 className="font-black text-sm flex items-center gap-2">
                    {editingPlaylistId ? (
                      <Pencil className="w-4 h-4 text-pixel-crimson" />
                    ) : (
                      <Plus className="w-4 h-4 text-pixel-crimson" />
                    )}
                    <span>
                      {editingPlaylistId
                        ? lang === "ar"
                          ? "تعديل الكورس"
                          : "Edit Course"
                        : lang === "ar"
                        ? "إضافة كورس جديد"
                        : "Add New Course"}
                    </span>
                  </h3>

                  <input
                    type="text"
                    required
                    placeholder="اسم الكورس (عربي)"
                    value={plTitleAr}
                    onChange={(e) => setPlTitleAr(e.target.value)}
                    className="w-full border-2 border-pixel-black bg-pixel-white px-3 py-2 text-sm font-bold"
                  />
                  <input
                    type="text"
                    placeholder="Course Name (English)"
                    value={plTitleEn}
                    onChange={(e) => setPlTitleEn(e.target.value)}
                    className="w-full border-2 border-pixel-black bg-pixel-white px-3 py-2 text-sm font-bold"
                  />
                  <textarea
                    rows={2}
                    placeholder="وصف قصير للكورس (اختياري)"
                    value={plDescriptionAr}
                    onChange={(e) => setPlDescriptionAr(e.target.value)}
                    className="w-full border-2 border-pixel-black bg-pixel-white px-3 py-2 text-xs font-bold"
                  />

                  {/* Course thumbnail */}
                  <div className="border-2 border-pixel-black bg-pixel-white p-3 space-y-2">
                    <label className="block text-xs font-black flex items-center gap-1.5">
                      <ImagePlus className="w-4 h-4 text-pixel-crimson" />
                      <span>
                        {lang === "ar"
                          ? "الصورة المصغرة للكورس (Thumbnail)"
                          : "Course Thumbnail"}
                      </span>
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        className={`pixel-btn bg-pixel-yellow px-3 py-1.5 text-xs font-black cursor-pointer ${
                          plThumbBusy ? "opacity-60 pointer-events-none" : ""
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <ImagePlus className="w-3.5 h-3.5" />
                          <span>
                            {plThumbBusy
                              ? t.loading
                              : lang === "ar"
                              ? "رفع صورة من الجهاز"
                              : "Upload Image"}
                          </span>
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePlaylistThumbUpload}
                          disabled={plThumbBusy}
                          className="hidden"
                        />
                      </label>

                      {plThumbnailUrl && (
                        <button
                          type="button"
                          onClick={() => setPlThumbnailUrl("")}
                          className="pixel-btn bg-pixel-crimson text-pixel-white px-3 py-1.5 text-xs font-black flex items-center gap-1"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>{lang === "ar" ? "إزالة" : "Remove"}</span>
                        </button>
                      )}
                    </div>

                    <input
                      type="url"
                      dir="ltr"
                      placeholder={
                        plThumbnailUrl.startsWith("data:")
                          ? lang === "ar"
                            ? "صورة مرفوعة ✓ (أو ضع رابط آخر)"
                            : "Uploaded ✓ (or paste another URL)"
                          : "https://... (أو رابط صورة)"
                      }
                      value={
                        plThumbnailUrl.startsWith("data:")
                          ? ""
                          : plThumbnailUrl
                      }
                      onChange={(e) => setPlThumbnailUrl(e.target.value)}
                      className="w-full border border-pixel-black bg-pixel-white px-2.5 py-1.5 text-xs font-bold"
                    />

                    {plThumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={plThumbnailUrl}
                        alt="Thumbnail preview"
                        className="w-full aspect-video object-cover border-2 border-pixel-black"
                      />
                    ) : (
                      <div className="w-full aspect-video bg-pixel-paper border-2 border-dashed border-pixel-black/40 flex items-center justify-center text-[11px] font-black text-gray-500 text-center px-2">
                        {lang === "ar"
                          ? "معاينة الصورة المصغرة ستظهر هنا"
                          : "Thumbnail preview appears here"}
                      </div>
                    )}
                    <p className="text-[10px] font-bold text-gray-600">
                      {lang === "ar"
                        ? "مقاس مقترح 16:9 — يتم ضغط الصورة تلقائياً قبل الحفظ."
                        : "Suggested 16:9 ratio — images are compressed automatically."}
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full pixel-btn bg-pixel-yellow hover:bg-pixel-crimson hover:text-pixel-white py-2.5 text-sm font-black flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>
                      {editingPlaylistId
                        ? lang === "ar"
                          ? "حفظ تعديلات الكورس"
                          : "Save Course Changes"
                        : lang === "ar"
                        ? "إضافة الكورس"
                        : "Add Course"}
                    </span>
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-2.5">
                  <h3 className="font-black text-sm">
                    {lang === "ar"
                      ? `الكورسات الحالية (${playlists.length})`
                      : `Current Courses (${playlists.length})`}
                  </h3>

                  {playlists.length === 0 ? (
                    <div className="bg-pixel-paper border-2 border-dashed border-pixel-black/40 p-6 text-center text-xs font-black text-gray-600">
                      {lang === "ar"
                        ? "لا توجد كورسات بعد. أضف أول كورس وصورته المصغرة."
                        : "No courses yet. Add your first course with a thumbnail."}
                    </div>
                  ) : (
                    <div className="max-h-[520px] overflow-y-auto space-y-2.5 pe-1">
                      {playlists.map((pl) => {
                        const lectureCount = lectures.filter(
                          (l) => l.playlistId === pl.id
                        ).length;
                        return (
                          <div
                            key={pl.id}
                            className={`border-2 border-pixel-black p-2.5 flex items-center gap-3 ${
                              editingPlaylistId === pl.id
                                ? "bg-pixel-yellow"
                                : "bg-pixel-paper"
                            }`}
                          >
                            {pl.thumbnailUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={pl.thumbnailUrl}
                                alt={pl.titleAr}
                                className="w-24 h-16 object-cover border-2 border-pixel-black shrink-0"
                              />
                            ) : (
                              <div className="w-24 h-16 bg-pixel-white border-2 border-pixel-black flex items-center justify-center font-pixel text-[9px] text-pixel-crimson text-center shrink-0 px-1">
                                {lang === "ar" ? "بدون صورة" : "NO IMAGE"}
                              </div>
                            )}

                            <div className="flex-1 min-w-0">
                              <p className="font-black text-sm truncate">
                                {pl.titleAr}
                              </p>
                              {pl.titleEn && pl.titleEn !== pl.titleAr && (
                                <p className="text-[11px] font-bold text-gray-600 truncate">
                                  {pl.titleEn}
                                </p>
                              )}
                              <p className="text-[10px] font-black text-pixel-crimson mt-0.5">
                                {lectureCount}{" "}
                                {lang === "ar" ? "محاضرة" : "lectures"}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleStartEditPlaylist(pl)}
                                className="pixel-btn bg-pixel-yellow text-pixel-black p-2"
                                aria-label="Edit Playlist"
                                title={lang === "ar" ? "تعديل الكورس" : "Edit course"}
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!db) return;
                                  await deleteDoc(doc(db, "playlists", pl.id));
                                  if (editingPlaylistId === pl.id) {
                                    resetPlaylistForm();
                                  }
                                  await loadAll();
                                }}
                                className="pixel-btn bg-pixel-crimson text-pixel-white p-2"
                                aria-label="Delete Playlist"
                                title={lang === "ar" ? "حذف الكورس" : "Delete course"}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateLecture}
              className="lg:col-span-6 bg-pixel-white pixel-box p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl font-black flex items-center gap-2">
                  {editingLectureId ? (
                    <Pencil className="w-5 h-5 text-pixel-crimson" />
                  ) : (
                    <Plus className="w-5 h-5 text-pixel-crimson" />
                  )}
                  <span>
                    {editingLectureId
                      ? "تعديل المحاضرة / Edit Lecture"
                      : "إضافة محاضرة جديدة / Add Lecture"}
                  </span>
                </h2>
                {editingLectureId && (
                  <button
                    type="button"
                    onClick={() => resetLectureForm(lectures.length + 1)}
                    className="pixel-btn bg-pixel-paper px-3 py-1 text-xs font-black"
                  >
                    إلغاء / Cancel
                  </button>
                )}
              </div>

              {playlists.length > 0 && (
                <div>
                  <label className="text-xs font-extrabold block mb-1">
                    {lang === "ar"
                      ? "قائمة التشغيل / الكورس (Playlist)"
                      : "Playlist / Course"}
                  </label>
                  <select
                    value={lecPlaylistId}
                    onChange={(e) => setLecPlaylistId(e.target.value)}
                    className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
                  >
                    <option value="">
                      {lang === "ar" ? "محاضرات عامة (بدون قائمة)" : "General (No Playlist)"}
                    </option>
                    {playlists.map((pl) => (
                      <option key={pl.id} value={pl.id}>
                        {pl.titleAr}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-extrabold">Order #</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={lecOrder}
                    onChange={(e) => setLecOrder(Number(e.target.value))}
                    className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 font-bold"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-extrabold">Video Source</label>
                  <select
                    value={lecVideoType}
                    onChange={(e) =>
                      setLecVideoType(e.target.value as "mp4" | "youtube")
                    }
                    className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 font-bold"
                  >
                    <option value="mp4">MP4 (Upload / Direct URL)</option>
                    <option value="youtube">YouTube Unlisted</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="عنوان المحاضرة (عربي)"
                  value={lecTitleAr}
                  onChange={(e) => setLecTitleAr(e.target.value)}
                  className="border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
                />
                <input
                  type="text"
                  placeholder="Lecture Title (English)"
                  value={lecTitleEn}
                  onChange={(e) => setLecTitleEn(e.target.value)}
                  className="border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
                />
              </div>

              <textarea
                rows={2}
                placeholder="وصف المحاضرة (عربي)"
                value={lecDescAr}
                onChange={(e) => setLecDescAr(e.target.value)}
                className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
              />

              {lecVideoType === "mp4" && (
                <div className="bg-pixel-paper border-2 border-pixel-black p-3 space-y-2">
                  <label className="block text-xs font-black">
                    رفع فيديو MP4 من جهازك (Firebase Storage):
                  </label>
                  <input
                    type="file"
                    accept="video/mp4,video/*"
                    onChange={handleMp4Upload}
                    className="text-xs font-bold"
                  />
                  {uploadPct !== null && (
                    <div className="text-xs font-black text-pixel-crimson">
                      Uploading: {uploadPct}%
                    </div>
                  )}
                </div>
              )}

              <input
                type="url"
                required
                dir="ltr"
                placeholder="Video URL (auto-filled after upload or paste link)"
                value={lecVideoUrl}
                onChange={(e) => setLecVideoUrl(e.target.value)}
                className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
              />

              <div className="bg-pixel-paper border-2 border-pixel-black p-3 space-y-2">
                <label className="flex items-center gap-2 text-sm font-black cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lecHasAssignment}
                    onChange={(e) => setLecHasAssignment(e.target.checked)}
                    className="w-4 h-4 accent-pixel-crimson"
                  />
                  <span>
                    {lang === "ar"
                      ? "تضمين واجب لهذه المحاضرة"
                      : "Include an assignment for this lecture"}
                  </span>
                </label>

                {lecHasAssignment && (
                  <input
                    type="text"
                    required
                    placeholder="مطلوب الواجب / Assignment Prompt (AR)"
                    value={lecAssignAr}
                    onChange={(e) => setLecAssignAr(e.target.value)}
                    className="w-full border-2 border-pixel-black bg-pixel-white px-3 py-2 text-sm font-bold"
                  />
                )}
              </div>

              {/* Quiz Question Builder */}
              <div className="border-t-2 border-pixel-black pt-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-black text-sm">
                    Quiz Questions ({lecQuiz.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setLecQuiz((prev) => [
                        ...prev,
                        {
                          id: `q${prev.length + 1}`,
                          questionAr: "",
                          questionEn: "",
                          optionsAr: ["", "", "", ""],
                          optionsEn: ["", "", "", ""],
                          correctIndex: 0,
                        },
                      ])
                    }
                    className="pixel-btn bg-pixel-yellow px-3 py-1 text-xs font-black"
                  >
                    + Question
                  </button>
                </div>

                {lecQuiz.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="bg-pixel-paper border-2 border-pixel-black p-3 space-y-2"
                  >
                    <input
                      type="text"
                      placeholder={`سؤال ${qIdx + 1}`}
                      value={q.questionAr}
                      onChange={(e) => {
                        const next = [...lecQuiz];
                        next[qIdx].questionAr = e.target.value;
                        next[qIdx].questionEn = e.target.value;
                        setLecQuiz(next);
                      }}
                      className="w-full border border-pixel-black bg-pixel-white px-2 py-1 text-xs font-bold"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      {q.optionsAr.map((opt, oIdx) => (
                        <input
                          key={oIdx}
                          type="text"
                          placeholder={`Option ${oIdx + 1}`}
                          value={opt}
                          onChange={(e) => {
                            const next = [...lecQuiz];
                            next[qIdx].optionsAr[oIdx] = e.target.value;
                            next[qIdx].optionsEn[oIdx] = e.target.value;
                            setLecQuiz(next);
                          }}
                          className="border border-pixel-black bg-pixel-white px-2 py-1 text-xs"
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span>Correct Option #:</span>
                      <select
                        value={q.correctIndex}
                        onChange={(e) => {
                          const next = [...lecQuiz];
                          next[qIdx].correctIndex = Number(e.target.value);
                          setLecQuiz(next);
                        }}
                        className="border border-pixel-black bg-pixel-white px-2 py-1"
                      >
                        <option value={0}>1</option>
                        <option value={1}>2</option>
                        <option value={2}>3</option>
                        <option value={3}>4</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                className="w-full pixel-btn bg-pixel-crimson text-pixel-white py-3 font-black"
              >
                {editingLectureId
                  ? "حفظ التعديلات / Save Changes"
                  : "حفظ ونشر المحاضرة / Publish Lecture"}
              </button>
            </form>

            <div className="lg:col-span-6 space-y-3">
              <div className="bg-pixel-white pixel-box p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-black text-lg">
                    المحاضرات الحالية ({lectures.length})
                  </h3>
                  {playlists.length > 0 && (
                    <select
                      value={lecFilterPlaylist}
                      onChange={(e) => setLecFilterPlaylist(e.target.value)}
                      className="border-2 border-pixel-black bg-pixel-paper px-2.5 py-1.5 text-xs font-bold"
                    >
                      <option value="all">كل الكورسات / All</option>
                      <option value="general">محاضرات عامة</option>
                      {playlists.map((pl) => (
                        <option key={pl.id} value={pl.id}>
                          {pl.titleAr}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="ابحث عن محاضرة..."
                  value={lecSearch}
                  onChange={(e) => setLecSearch(e.target.value)}
                  className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-xs font-bold"
                />
              </div>

              <div className="max-h-[600px] overflow-y-auto space-y-3 pe-1">
              {lectures
                .filter((lec) => {
                  if (lecFilterPlaylist === "general") return !lec.playlistId;
                  if (lecFilterPlaylist !== "all") return lec.playlistId === lecFilterPlaylist;
                  return true;
                })
                .filter((lec) =>
                  lec.titleAr.toLowerCase().includes(lecSearch.toLowerCase()) ||
                  lec.titleEn.toLowerCase().includes(lecSearch.toLowerCase())
                )
                .map((lec) => {
                const pl = playlists.find((p) => p.id === lec.playlistId);
                return (
                <div
                  key={lec.id}
                  className="bg-pixel-white pixel-box p-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <span className="bg-pixel-yellow border border-pixel-black px-2 py-0.5 text-xs font-black mr-2">
                      #{lec.order}
                    </span>
                    {pl && (
                      <span className="bg-pixel-black text-pixel-yellow px-2 py-0.5 text-[10px] font-black mr-2">
                        {pl.titleAr}
                      </span>
                    )}
                    <span className="font-black">{lec.titleAr}</span>
                    <p className="text-xs text-gray-600 font-bold mt-1">
                      Quiz: {lec.quiz.length} Qs • {lec.videoType.toUpperCase()} •{" "}
                      {lec.hasAssignment === false || !lec.assignmentPromptAr?.trim()
                        ? "بدون واجب"
                        : "بواجب"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStartEditLecture(lec)}
                      className="pixel-btn bg-pixel-yellow text-pixel-black p-2"
                      aria-label="Edit Lecture"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!db) return;
                        await deleteDoc(doc(db, "lectures", lec.id));
                        if (editingLectureId === lec.id) {
                          resetLectureForm(lectures.length);
                        }
                        await loadAll();
                      }}
                      className="pixel-btn bg-pixel-crimson text-pixel-white p-2"
                      aria-label="Delete Lecture"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                );
              })}
              </div>
            </div>
          </div>
          </div>
        )}

        {/* 3. ASSIGNMENTS GRADING */}
        {tab === "assignments" && (
          <div className="space-y-4">
            <h2 className="text-xl font-black">{t.adminAssignments}</h2>
            {allProgress.filter((p) => p.assignmentStatus !== "pending_submission")
              .length === 0 ? (
              <div className="bg-pixel-white pixel-box p-8 text-center font-bold">
                لا توجد واجبات مسلمة بعد.
              </div>
            ) : (
              allProgress
                .filter((p) => p.assignmentStatus !== "pending_submission")
                .map((prog) => {
                  const st = students.find((s) => s.uid === prog.uid);
                  const lec = lectures.find((l) => l.id === prog.lectureId);
                  return (
                    <div
                      key={prog.id}
                      className="bg-pixel-white pixel-box p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-black text-lg">
                            {st?.fullName || prog.uid} —{" "}
                            <span className="text-pixel-crimson">
                              {lec?.titleAr || `Lecture #${prog.lectureOrder}`}
                            </span>
                          </h3>
                          <p className="text-xs font-bold text-gray-600">
                            Status: {prog.assignmentStatus}
                          </p>
                        </div>

                        {prog.assignmentUrl && (
                          <a
                            href={prog.assignmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pixel-btn bg-pixel-yellow px-3 py-1.5 text-xs font-black"
                          >
                            فتح رابط المشروع / Open Link
                          </a>
                        )}
                        {prog.assignmentFileData && (
                          <a
                            href={prog.assignmentFileData}
                            download={prog.assignmentFileName || "assignment"}
                            className="pixel-btn bg-pixel-black text-pixel-yellow px-3 py-1.5 text-xs font-black"
                          >
                            تحميل الملف ({prog.assignmentFileName})
                          </a>
                        )}
                      </div>

                      {prog.assignmentNotes && (
                        <p className="text-sm bg-pixel-paper border-2 border-pixel-black p-2.5 font-semibold">
                          {prog.assignmentNotes}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          placeholder="Grade (0-100)"
                          defaultValue={prog.adminGrade ?? 100}
                          onChange={(e) =>
                            setGradeInputs((prev) => ({
                              ...prev,
                              [prog.id]: {
                                grade: Number(e.target.value),
                                feedback: prev[prog.id]?.feedback || "",
                              },
                            }))
                          }
                          className="w-28 border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
                        />
                        <input
                          type="text"
                          placeholder="ملاحظات للطالب / Feedback"
                          defaultValue={prog.adminFeedback || ""}
                          onChange={(e) =>
                            setGradeInputs((prev) => ({
                              ...prev,
                              [prog.id]: {
                                grade: prev[prog.id]?.grade ?? 100,
                                feedback: e.target.value,
                              },
                            }))
                          }
                          className="w-full sm:w-auto sm:flex-1 sm:min-w-[200px] border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
                        />
                        <button
                          onClick={() => handleGradeAssignment(prog, "approved")}
                          className="pixel-btn bg-pixel-yellow px-4 py-2 text-xs font-black flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>موافقة وفتح التالي / Approve</span>
                        </button>
                        <button
                          onClick={() =>
                            handleGradeAssignment(prog, "needs_revision")
                          }
                          className="pixel-btn bg-pixel-crimson text-pixel-white px-4 py-2 text-xs font-black flex items-center gap-1.5"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>يحتاج تعديل / Revision</span>
                        </button>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        )}

        {/* 4. LIVE EXAMS MANAGER */}
        {tab === "exams" && (
          <div className="grid lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateExam}
              className="lg:col-span-6 bg-pixel-white pixel-box p-6 space-y-4"
            >
              <h2 className="text-xl font-black">
                إنشاء امتحان مباشر / Schedule Live Exam
              </h2>
              <input
                type="text"
                required
                placeholder="اسم الامتحان (عربي)"
                value={examTitleAr}
                onChange={(e) => setExamTitleAr(e.target.value)}
                className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold">Starts At</label>
                  <input
                    type="datetime-local"
                    required
                    value={examStart}
                    onChange={(e) => setExamStart(e.target.value)}
                    className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-extrabold">Ends At</label>
                  <input
                    type="datetime-local"
                    required
                    value={examEnd}
                    onChange={(e) => setExamEnd(e.target.value)}
                    className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-xs font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-extrabold">
                  Duration (Minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  value={examDuration}
                  onChange={(e) => setExamDuration(Number(e.target.value))}
                  className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="font-black text-sm">
                  أسئلة الامتحان ({examQuiz.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setExamQuiz((prev) => [
                      ...prev,
                      {
                        id: `eq${Date.now()}`,
                        questionAr: "",
                        questionEn: "",
                        optionsAr: ["", "", "", ""],
                        optionsEn: ["", "", "", ""],
                        correctIndex: 0,
                      },
                    ])
                  }
                  className="pixel-btn bg-pixel-yellow px-3 py-1.5 text-xs font-black"
                >
                  + إضافة سؤال / Add Question
                </button>
              </div>

              <div className="max-h-[360px] overflow-y-auto space-y-3 pe-1">
              {examQuiz.map((q, qIdx) => (
                <div
                  key={q.id}
                  className="bg-pixel-paper border-2 border-pixel-black p-3 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="bg-pixel-black text-pixel-yellow font-pixel text-[10px] px-2 py-0.5">
                      Q{qIdx + 1}
                    </span>
                    {examQuiz.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExamQuiz((prev) => prev.filter((_, i) => i !== qIdx))
                        }
                        className="text-xs font-black text-pixel-crimson hover:text-pixel-black"
                      >
                        حذف السؤال ✕
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder={`نص السؤال ${qIdx + 1}...`}
                    value={q.questionAr}
                    onChange={(e) => {
                      const next = [...examQuiz];
                      next[qIdx].questionAr = e.target.value;
                      next[qIdx].questionEn = e.target.value;
                      setExamQuiz(next);
                    }}
                    className="w-full border-2 border-pixel-black bg-pixel-white px-3 py-2 text-xs font-bold"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.optionsAr.map((opt, oIdx) => {
                      const isCorrect = q.correctIndex === oIdx;
                      return (
                        <div
                          key={oIdx}
                          className={`flex items-center gap-1.5 border-2 border-pixel-black px-2 py-1.5 ${
                            isCorrect ? "bg-pixel-yellow" : "bg-pixel-white"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`correct_${q.id}`}
                            checked={isCorrect}
                            onChange={() => {
                              const next = [...examQuiz];
                              next[qIdx].correctIndex = oIdx;
                              setExamQuiz(next);
                            }}
                            title="تحديد كإجابة صحيحة"
                            className="accent-pixel-crimson"
                          />
                          <input
                            type="text"
                            placeholder={`اختيار ${oIdx + 1}`}
                            value={opt}
                            onChange={(e) => {
                              const next = [...examQuiz];
                              next[qIdx].optionsAr[oIdx] = e.target.value;
                              next[qIdx].optionsEn[oIdx] = e.target.value;
                              setExamQuiz(next);
                            }}
                            className="flex-1 bg-transparent text-xs font-bold focus:outline-none min-w-0"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              </div>

              <button
                type="submit"
                className="w-full pixel-btn bg-pixel-crimson text-pixel-white py-3 font-black"
              >
                جدولة الامتحان / Schedule Exam
              </button>
            </form>

            <div className="lg:col-span-6 space-y-3">
              <h3 className="font-black text-lg">
                الامتحانات ({exams.length})
              </h3>
              <div className="max-h-[600px] overflow-y-auto space-y-3 pe-1">
              {exams.map((ex) => {
                const subsForExam = examSubs
                  .filter((s) => s.examId === ex.id)
                  .sort((a, b) => b.percent - a.percent);
                const showResults = selectedExamResultsId === ex.id;

                return (
                <div
                  key={ex.id}
                  className="bg-pixel-white pixel-box p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="font-black">{ex.titleAr}</h4>
                      <p className="text-xs font-bold text-gray-600">
                        {ex.questions.length} Qs • {ex.durationMinutes} min •{" "}
                        <span className="text-pixel-crimson">
                          {subsForExam.length} {lang === "ar" ? "تسليم" : "Submissions"}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedExamResultsId(showResults ? null : ex.id)
                        }
                        className="pixel-btn bg-pixel-yellow px-3 py-1.5 text-xs font-black"
                      >
                        {showResults
                          ? lang === "ar"
                            ? "إخفاء النتائج"
                            : "Hide Results"
                          : lang === "ar"
                          ? `النتائج (${subsForExam.length})`
                          : `Results (${subsForExam.length})`}
                      </button>
                      <button
                        onClick={async () => {
                          if (!db) return;
                          await deleteDoc(doc(db, "liveExams", ex.id));
                          await loadAll();
                        }}
                        className="pixel-btn bg-pixel-crimson text-pixel-white p-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {showResults && (
                    <div className="bg-pixel-paper border-2 border-pixel-black p-3 space-y-2 max-h-60 overflow-y-auto">
                      {subsForExam.length === 0 ? (
                        <p className="text-xs font-bold text-gray-600 text-center py-2">
                          {lang === "ar"
                            ? "لم يحل أي طالب هذا الامتحان بعد."
                            : "No student submissions yet."}
                        </p>
                      ) : (
                        <table className="w-full text-xs font-bold">
                          <thead>
                            <tr className="border-b-2 border-pixel-black text-pixel-crimson">
                              <th className="py-1 text-start">الطالب</th>
                              <th className="py-1 text-center">الدرجة</th>
                              <th className="py-1 text-end">النسبة</th>
                            </tr>
                          </thead>
                          <tbody>
                            {subsForExam.map((sub) => (
                              <tr key={sub.id} className="border-b border-pixel-black/20">
                                <td className="py-1.5">{sub.studentName}</td>
                                <td className="py-1.5 text-center">
                                  {sub.score} / {sub.total}
                                </td>
                                <td className="py-1.5 text-end font-pixel text-pixel-crimson">
                                  {sub.percent}%
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  )}
                </div>
                );
              })}
              </div>
            </div>
          </div>
        )}

        {/* 5. RESOURCES MANAGER */}
        {tab === "resources" && (
          <div className="grid lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddResource}
              className="lg:col-span-5 bg-pixel-white pixel-box p-6 space-y-4"
            >
              <h2 className="text-xl font-black">إضافة مصدر / Add Resource</h2>
              <input
                type="text"
                required
                placeholder="عنوان المصدر (عربي)"
                value={resTitleAr}
                onChange={(e) => setResTitleAr(e.target.value)}
                className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
              />
              <select
                value={resCategory}
                onChange={(e) =>
                  setResCategory(
                    e.target.value as "pdf" | "video" | "link" | "sheet"
                  )
                }
                className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
              >
                <option value="pdf">PDF</option>
                <option value="sheet">Sheet / Summary</option>
                <option value="video">Video</option>
                <option value="link">Link</option>
              </select>
              <input
                type="url"
                required
                dir="ltr"
                placeholder="https://..."
                value={resUrl}
                onChange={(e) => setResUrl(e.target.value)}
                className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
              />
              <button
                type="submit"
                className="w-full pixel-btn bg-pixel-yellow py-3 font-black"
              >
                إضافة المصدر
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {resources.map((r) => (
                <div
                  key={r.id}
                  className="bg-pixel-white pixel-box p-4 flex items-center justify-between"
                >
                  <div>
                    <span className="bg-pixel-yellow border border-pixel-black px-2 py-0.5 text-xs font-black mr-2 uppercase">
                      {r.category}
                    </span>
                    <span className="font-black">{r.titleAr}</span>
                  </div>
                  <button
                    onClick={async () => {
                      if (!db) return;
                      await deleteDoc(doc(db, "resources", r.id));
                      await loadAll();
                    }}
                    className="pixel-btn bg-pixel-crimson text-pixel-white p-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. SUPPORT TICKETS */}
        {tab === "support" && (
          <div className="space-y-4">
            <h2 className="text-xl font-black">{t.adminSupport}</h2>
            {tickets.map((tk) => (
              <div
                key={tk.id}
                className="bg-pixel-white pixel-box p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-black">
                    {tk.subject} —{" "}
                    <span className="text-pixel-crimson">
                      {tk.studentName} ({tk.studentPhone})
                    </span>
                  </h3>
                  <span className="bg-pixel-yellow border border-pixel-black px-2 py-0.5 text-xs font-black">
                    {tk.status}
                  </span>
                </div>
                <p className="text-sm font-semibold">{tk.message}</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="اكتب ردك للطالب..."
                    defaultValue={tk.adminReply || ""}
                    onChange={(e) =>
                      setReplyInputs((prev) => ({
                        ...prev,
                        [tk.id]: e.target.value,
                      }))
                    }
                    className="flex-1 border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
                  />
                  <button
                    onClick={() => handleReplyTicket(tk)}
                    className="pixel-btn bg-pixel-black text-pixel-yellow px-4 py-2 text-xs font-black"
                  >
                    إرسال الرد
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {/* 7. COMMUNITY MODERATION */}
        {tab === "community" && (
          <div className="space-y-4">
            <div className="bg-pixel-white pixel-box p-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-black">
                {lang === "ar"
                  ? "رسائل مجتمع الطلاب والرقابة"
                  : "Community Messages & Moderation"}{" "}
                ({communityMsgs.length})
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  placeholder="ابحث بالاسم أو نص الرسالة..."
                  value={commSearch}
                  onChange={(e) => setCommSearch(e.target.value)}
                  className="border-2 border-pixel-black bg-pixel-paper px-3 py-1.5 text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={() => setOnlyReported((prev) => !prev)}
                  className={`pixel-btn px-4 py-1.5 text-xs font-black ${
                    onlyReported
                      ? "bg-pixel-crimson text-pixel-white"
                      : "bg-pixel-paper text-pixel-black"
                  }`}
                >
                  {onlyReported
                    ? lang === "ar"
                      ? "عرض كل الرسائل"
                      : "Show All Messages"
                    : lang === "ar"
                    ? "المبلغ عنها فقط ⚠"
                    : "Reported Only ⚠"}
                </button>
              </div>
            </div>

            <div className="max-h-[540px] overflow-y-auto space-y-3 pe-1">
            {communityMsgs
              .filter((m) =>
                onlyReported ? (m.reportedBy?.length || 0) > 0 : true
              )
              .filter(
                (m) =>
                  !commSearch.trim() ||
                  m.senderName.toLowerCase().includes(commSearch.toLowerCase()) ||
                  m.text.toLowerCase().includes(commSearch.toLowerCase())
              )
              .map((msg) => {
                const sender = students.find((s) => s.uid === msg.uid);
                const reportCount = msg.reportedBy?.length || 0;
                return (
                  <div
                    key={msg.id}
                    className="bg-pixel-white pixel-box p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm">
                          {msg.senderName}
                        </span>
                        {reportCount > 0 && (
                          <span className="bg-pixel-crimson text-pixel-white text-xs px-2 py-0.5 font-black">
                            ⚠ {reportCount}{" "}
                            {lang === "ar" ? "بلاغ" : "Reports"}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeleteCommunityMsg(msg.id)}
                          className="pixel-btn bg-pixel-crimson text-pixel-white px-3 py-1 text-xs font-black flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>حذف / Delete</span>
                        </button>
                        {sender && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleMute(sender.uid, sender.isMuted)
                              }
                              className="pixel-btn bg-pixel-yellow px-3 py-1 text-xs font-black"
                            >
                              {sender.isMuted ? "فك الكتم" : "ميوت"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleWarnStudent(sender.uid)}
                              className="pixel-btn bg-pixel-paper px-3 py-1 text-xs font-black"
                            >
                              إنذار
                            </button>
                            {(sender.warningsCount || 0) > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleWithdrawWarning(
                                    sender.uid,
                                    sender.warningsCount
                                  )
                                }
                                className="pixel-btn bg-pixel-white px-3 py-1 text-xs font-black"
                              >
                                سحب الإنذار
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleBan(sender.uid, sender.isBanned)
                              }
                              className="pixel-btn bg-pixel-black text-pixel-yellow px-3 py-1 text-xs font-black"
                            >
                              {sender.isBanned ? "فك الحظر" : "حظر"}
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <p className="text-sm font-semibold bg-pixel-paper border-2 border-pixel-black p-2.5">
                      {msg.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 8. NEWS TV ANNOUNCEMENTS */}
        {tab === "news" && (
          <div className="grid lg:grid-cols-12 gap-6">
            <form
              onSubmit={handlePublishAnnouncement}
              className="lg:col-span-5 bg-pixel-white pixel-box p-6 space-y-4"
            >
              <h2 className="text-xl font-black flex items-center gap-2">
                <Tv className="w-5 h-5 text-pixel-crimson" />
                <span>
                  {lang === "ar"
                    ? "نشر خبر أو إعلان على التلفزيون"
                    : "Publish to News TV"}
                </span>
              </h2>

              <input
                type="text"
                placeholder="عنوان الخبر / الإعلان (عربي)"
                value={newsTitleAr}
                onChange={(e) => setNewsTitleAr(e.target.value)}
                className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
              />

              <input
                type="text"
                placeholder="Headline (English - optional)"
                value={newsTitleEn}
                onChange={(e) => setNewsTitleEn(e.target.value)}
                className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
              />

              <textarea
                rows={3}
                placeholder="تفاصيل الخبر أو الإعلان..."
                value={newsTextAr}
                onChange={(e) => setNewsTextAr(e.target.value)}
                className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
              />

              <div className="bg-pixel-paper border-2 border-pixel-black p-3 space-y-2">
                <label className="block text-xs font-black">
                  رفع صورة إعلان من جهازك (أو وضع رابط):
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleNewsImageUpload}
                  className="text-xs font-bold"
                />
                <input
                  type="url"
                  dir="ltr"
                  placeholder="أو رابط الصورة https://..."
                  value={newsImageUrl}
                  onChange={(e) => setNewsImageUrl(e.target.value)}
                  className="w-full border border-pixel-black bg-pixel-white px-2.5 py-1.5 text-xs font-bold"
                />
                {newsImageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={newsImageUrl}
                    alt="Preview"
                    className="w-full h-32 object-cover border-2 border-pixel-black"
                  />
                )}
              </div>

              <button
                type="submit"
                className="w-full pixel-btn bg-pixel-crimson text-pixel-white py-3 font-black"
              >
                نشر على تلفزيون الأخبار / Publish
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-black text-lg">
                الأخبار والإعلانات الحالية ({announcements.length})
              </h3>
              {announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="bg-pixel-white pixel-box p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    {ann.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={ann.imageUrl}
                        alt={ann.titleAr}
                        className="w-20 h-14 object-cover border-2 border-pixel-black shrink-0"
                      />
                    )}
                    <div>
                      <h4 className="font-black text-sm">{ann.titleAr}</h4>
                      {ann.textAr && (
                        <p className="text-xs text-gray-600 font-semibold line-clamp-2">
                          {ann.textAr}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!db) return;
                      await deleteDoc(doc(db, "announcements", ann.id));
                      await loadAll();
                    }}
                    className="pixel-btn bg-pixel-crimson text-pixel-white p-2 shrink-0"
                    aria-label="Delete Announcement"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 9. PINNED & UPCOMING NOTIFICATIONS */}
        {tab === "notifications" && (
          <div className="grid lg:grid-cols-12 gap-6">
            <form
              onSubmit={handlePublishNotification}
              className="lg:col-span-5 bg-pixel-white pixel-box p-6 space-y-4"
            >
              <h2 className="text-xl font-black flex items-center gap-2">
                <Bell className="w-5 h-5 text-pixel-crimson" />
                <span>
                  {lang === "ar"
                    ? "إرسال إشعار مسبق / مثبت"
                    : "Send Pinned / Upcoming Notification"}
                </span>
              </h2>

              <select
                value={notifType}
                onChange={(e) =>
                  setNotifType(e.target.value as "pinned" | "upcoming" | "new")
                }
                className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
              >
                <option value="upcoming">⏰ تنبيه مسبق / قريباً (Upcoming)</option>
                <option value="pinned">📌 إشعار مثبت (Pinned)</option>
                <option value="new">🔥 نزل جديد (New Release)</option>
              </select>

              <input
                type="text"
                required
                placeholder="عنوان الإشعار (مثال: قريباً محاضرة جديدة يوم الجمعة)"
                value={notifTitleAr}
                onChange={(e) => setNotifTitleAr(e.target.value)}
                className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
              />

              <textarea
                rows={3}
                placeholder="تفاصيل إضافية (اختياري)..."
                value={notifMessageAr}
                onChange={(e) => setNotifMessageAr(e.target.value)}
                className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-bold"
              />

              <label className="flex items-center gap-2 text-sm font-black cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifPinned}
                  onChange={(e) => setNotifPinned(e.target.checked)}
                  className="w-4 h-4 accent-pixel-crimson"
                />
                <span>تثبيت الإشعار أعلى لوحة الطالب / Pin to top</span>
              </label>

              <button
                type="submit"
                className="w-full pixel-btn bg-pixel-crimson text-pixel-white py-3 font-black"
              >
                نشر الإشعار للجميع / Publish
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-black text-lg">
                الإشعارات الحالية ({notifications.length})
              </h3>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="bg-pixel-white pixel-box p-4 flex items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="bg-pixel-yellow border border-pixel-black px-2 py-0.5 text-xs font-black">
                        {n.type === "upcoming"
                          ? "⏰ قريباً"
                          : n.type === "new"
                          ? "🔥 جديد"
                          : "📌 مثبت"}
                      </span>
                      <span className="font-black text-sm">{n.titleAr}</span>
                    </div>
                    {n.messageAr && (
                      <p className="text-xs font-semibold text-gray-600">
                        {n.messageAr}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!db) return;
                        await updateDoc(doc(db, "notifications", n.id), {
                          isPinned: !n.isPinned,
                        });
                        await loadAll();
                      }}
                      className={`pixel-btn px-3 py-1.5 text-xs font-black ${
                        n.isPinned
                          ? "bg-pixel-yellow text-pixel-black"
                          : "bg-pixel-paper text-pixel-black"
                      }`}
                    >
                      {n.isPinned ? "إلغاء التثبيت" : "تثبيت"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!db) return;
                        await deleteDoc(doc(db, "notifications", n.id));
                        await loadAll();
                      }}
                      className="pixel-btn bg-pixel-crimson text-pixel-white p-2"
                      aria-label="Delete Notification"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
