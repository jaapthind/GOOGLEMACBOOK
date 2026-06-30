export interface WindowState {
  id: string;
  appName: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
}

export interface UserPreferences {
  userId: string;
  wallpaper: string;
  windowPositions: { [appName: string]: { x: number; y: number; width: number; height: number } };
  theme: 'light' | 'dark';
  updatedAt: string;
}

export interface KeepNote {
  id: string;
  title: string;
  content: string;
  color: string; // e.g. bg-amber-100, etc.
  isPinned: boolean;
  listItems?: { id: string; text: string; completed: boolean }[];
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  color: string;
}

export interface DocFile {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface SheetCell {
  value: string;
  formula?: string;
  bold?: boolean;
  italic?: boolean;
  align?: 'left' | 'center' | 'right';
}

export interface SheetFile {
  id: string;
  title: string;
  data: { [cellId: string]: SheetCell }; // e.g. "A1": { value: "10" }
  updatedAt: string;
}

export interface SlideItem {
  id: string;
  title: string;
  content: string;
  layout: 'title' | 'content' | 'split';
}

export interface SlideFile {
  id: string;
  title: string;
  slides: SlideItem[];
  updatedAt: string;
}

export interface DriveItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  size: string;
  updatedAt: string;
  content?: string;
}

export interface GmailMessage {
  id: string;
  from: string;
  subject: string;
  body: string;
  date: string;
  isRead: boolean;
  isStarred: boolean;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}
