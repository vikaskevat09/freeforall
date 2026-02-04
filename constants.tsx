
import React from 'react';
import { Sparkles, Image, FileText, Share2, ShieldCheck } from 'lucide-react';
import { ToolCategory, CategoryInfo } from './types';

export const CATEGORIES: CategoryInfo[] = [
  {
    id: ToolCategory.AI,
    description: 'Generative AI tools powered by advanced engines for text and visuals.',
    icon: <Sparkles className="w-5 h-5" />,
    gradient: 'from-purple-600 to-indigo-600',
  },
  {
    id: ToolCategory.IMAGE,
    description: 'Professional image editing and optimization tools.',
    icon: <Image className="w-5 h-5" />,
    gradient: 'from-rose-500 to-pink-500',
  },
  {
    id: ToolCategory.PDF,
    description: 'Complete PDF management: merge, split, and edit.',
    icon: <FileText className="w-5 h-5" />,
    gradient: 'from-orange-500 to-amber-500',
  },
  {
    id: ToolCategory.SOCIAL,
    description: 'Optimized tools for YouTube, TikTok, and Instagram.',
    icon: <Share2 className="w-5 h-5" />,
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    id: ToolCategory.UTILITY,
    description: 'Essential daily productivity and data utilities.',
    icon: <ShieldCheck className="w-5 h-5" />,
    gradient: 'from-emerald-500 to-teal-500',
  },
];
