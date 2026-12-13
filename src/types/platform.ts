export type Language = "ar" | "en";
export type TrackType = "arabic" | "languages";
export type UserRole = "student" | "admin";

export interface UserProfile {
  uid: string;
  email: string;
  photoURL?: string;
  fullName: string;
  phone: string;
  contactPhone: string;
  birthDate: string;
  track: TrackType;
  role: UserRole;
  onboardingComplete: boolean;
  xp: number;
  isOnline?: boolean;
  lastSeen?: number;
  isTyping?: boolean;
  typingAt?: number;
  isMuted?: boolean;
  isBanned?: boolean;
  warningsCount?: number;
  lastWarning?: string;
  activeSessionId?: string;
  deviceInfo?: string;
  locationInfo?: string;
  lastLoginAt?: number;
  createdAt: number;
}

export interface QuizQuestion {
  id: string;
  questionAr: string;
  questionEn: string;
  optionsAr: string[];
  optionsEn: string[];
  correctIndex: number;
}

export interface Playlist {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
  thumbnailUrl?: string;
  order: number;
  createdAt: number;
}

export interface Lecture {
  id: string;
  playlistId?: string;
  order: number;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  videoUrl: string;
  videoType: "mp4" | "youtube";
  durationMinutes: number;
  hasAssignment?: boolean;
  assignmentPromptAr: string;
  assignmentPromptEn: string;
  quiz: QuizQuestion[];
  createdAt: number;
}

export type AssignmentStatus =
  | "pending_submission"
  | "submitted"
  | "approved"
  | "needs_revision";

export interface LectureProgress {
  id: string; // `${uid}_${lectureId}`
  uid: string;
  lectureId: string;
  lectureOrder: number;
  watchedSeconds: number;
  durationSeconds: number;
  watchPercent: number;
  videoCompleted: boolean;
  quizScore: number;
  quizPassed: boolean;
  quizAttempts: number;
  assignmentUrl?: string;
  assignmentFileName?: string;
  assignmentFileData?: string; // small file base64 fallback for free tier
  assignmentNotes?: string;
  assignmentStatus: AssignmentStatus;
  adminGrade?: number;
  adminFeedback?: string;
  submittedAt?: number;
  updatedAt: number;
}

export interface LiveExam {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  startsAt: number; // epoch ms
  endsAt: number; // epoch ms
  durationMinutes: number;
  questions: QuizQuestion[];
  isActive: boolean;
  createdAt: number;
}

export interface ExamSubmission {
  id: string; // `${examId}_${uid}`
  examId: string;
  uid: string;
  studentName: string;
  score: number;
  total: number;
  percent: number;
  submittedAt: number;
}

export interface ResourceItem {
  id: string;
  titleAr: string;
  titleEn: string;
  category: "pdf" | "video" | "link" | "sheet";
  url: string;
  descriptionAr?: string;
  descriptionEn?: string;
  createdAt: number;
}

export interface SupportTicket {
  id: string;
  uid: string;
  studentName: string;
  studentPhone: string;
  subject: string;
  message: string;
  status: "open" | "replied";
  adminReply?: string;
  createdAt: number;
  updatedAt: number;
}

export interface AnnouncementItem {
  id: string;
  titleAr: string;
  titleEn: string;
  textAr: string;
  textEn: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: number;
}

export interface PlatformNotification {
  id: string;
  titleAr: string;
  titleEn: string;
  messageAr: string;
  messageEn: string;
  type: "pinned" | "upcoming" | "new";
  isPinned: boolean;
  createdAt: number;
}

export interface CommunityMessage {
  id: string;
  uid: string;
  senderName: string;
  senderPhoto?: string;
  senderRole: UserRole;
  track?: TrackType;
  text: string;
  replyToId?: string;
  replyToUid?: string;
  replyToName?: string;
  replyToText?: string;
  reactions?: Record<string, string[]>;
  reportedBy?: string[];
  createdAt: number;
}
