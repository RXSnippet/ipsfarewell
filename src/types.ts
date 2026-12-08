export type NoteType = 'thankyou' | 'farewell';
export type WaxColor = 'gold' | 'bronze' | 'rose';
export type WallFilter = 'all' | 'thankyou' | 'farewell' | 'mine';
export type ActiveTab = 'notes' | 'leaderboard';

/**
 * Validation constants synchronized verbatim with firebase-blueprint.json
 */
export const SCHEMA_LIMITS = {
  DISPLAY_NAME_MIN: 1,
  DISPLAY_NAME_MAX: 32,
  SECTION_TAG_MAX: 20,
  NOTE_TEXT_MIN: 3,
  NOTE_TEXT_MAX: 600,
  REPORT_REASON_MAX: 160,
} as const;

export interface UserProfile {
  uid: string;
  displayName: string;
  sectionTag: string;
  email: string;
  createdAt: number;
  updatedAt: number;
}

export interface FarewellNote {
  id: string;
  authorId: string;
  authorName: string;
  authorTag: string;
  type: NoteType;
  waxColor: WaxColor;
  text: string;
  stampCount: number;
  visibility: 'batch';
  createdAt: number;
  updatedAt: number;
}

export interface ConfirmDialogRequest {
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  showReasonInput?: boolean;
  onConfirm: (reason: string) => Promise<void> | void;
}
