
import React, { ReactNode } from 'react';

export enum ToolCategory {
  AI = 'AI Tools',
  IMAGE = 'Image Tools',
  PDF = 'PDF Tools',
  SOCIAL = 'Social Media',
  UTILITY = 'Utilities',
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  icon: ReactNode;
  category: ToolCategory;
  component: React.FC;
  color: string;
}

export interface CategoryInfo {
  id: ToolCategory;
  description: string;
  icon: ReactNode;
  gradient: string;
}
