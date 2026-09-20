import { ResumeData, DesignSettings } from '../../types';

export interface SectionProps {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
  activeSection: string | null;
  activeEntry: string | null;
  setActiveEntry: (id: string | null) => void;
  labels: Record<string, string>;
  onLabelChange: (key: string, val: string) => void;
  onSectionClick: (id: string) => void;
  sectionOrder: string[];
  onSectionsChange: (s: string[]) => void;
  isPreviewMode?: boolean;
  isAtsMode?: boolean;
  designSettings?: DesignSettings;
  
  // Generic Array Helpers
  removeSection: (id: string) => void;
  moveEntryByIndex: (arrKey: keyof ResumeData, index: number, dir: number) => void;
  deleteEntryByIndex: (arrKey: keyof ResumeData, index: number) => void;
  reorderEntryByIndex: (arrKey: keyof ResumeData, from: number, to: number) => void;
  
  // Date Picker State
  datePickerId: string | null;
  openDatePicker: (id: string) => void;
  closeDatePicker: () => void;
}
