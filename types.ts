export enum Platform {
  Twitter = 'Twitter',
  LinkedIn = 'LinkedIn',
  Instagram = 'Instagram',
  Facebook = 'Facebook'
}

export enum Tone {
  Professional = 'Profesional',
  Funny = 'Divertido',
  Viral = 'Viral',
  Inspirational = 'Inspirador',
  Casual = 'Casual'
}

export interface GeneratedContent {
  text: string;
  hashtags: string[];
  imagePrompt?: string;
}

export interface Post {
  id: string;
  platform: Platform;
  content: string;
  hashtags: string[];
  date: string; // ISO string
  status: 'draft' | 'scheduled' | 'published';
  imagePrompt?: string;
}
