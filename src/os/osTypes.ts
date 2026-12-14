export type OSAppId =
  | 'code'
  | 'files'
  | 'terminal'
  | 'browser'
  | 'notes'
  | 'calculator'
  | 'calendar'
  | 'todo'
  | 'text'
  | 'images'
  | 'github'
  | 'settings';

export type CodeFileLang =
  | 'html'
  | 'css'
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'java'
  | 'c'
  | 'cpp'
  | 'json'
  | 'sql'
  | 'markdown'
  | 'text';

export interface VfsNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  parentId: string | null; // null for root '/'
  content?: string;
  language?: CodeFileLang;
  mimeType?: string;
  createdAt: number;
  updatedAt: number;
}

export interface OSWindowState {
  id: string;
  appId: OSAppId;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minimized: boolean;
  maximized: boolean;
  zIndex: number;
}

export interface OSNote {
  id: string;
  title: string;
  body: string;
  category?: string;
  pinned?: boolean;
  createdAt?: number;
  updatedAt: number;
}

export type OSTodoCategory =
  | 'College'
  | 'Coding'
  | 'Interviews'
  | 'Projects'
  | 'Personal'
  | 'Fitness'
  | 'Home'
  | 'Shopping';

export interface OSTodoItem {
  id: string;
  text: string;
  description?: string;
  dueDate?: string;
  category: OSTodoCategory;
  priority: 'low' | 'medium' | 'high';
  done: boolean;
  createdAt: number;
}

export type OSWallpaperId =
  | 'cotton-candy'
  | 'sakura-sky'
  | 'lavender-mist'
  | 'midnight-rgb'
  | 'pastel-grid'
  | 'peach-clouds';

export interface OSSettings {
  wallpaper: OSWallpaperId;
  theme: 'pastel-day' | 'lavender-dusk' | 'midnight-navy';
  accentColor: string;
  showDesktopIcons: boolean;
  iconSize: 'sm' | 'md' | 'lg';
  iconOrder?: OSAppId[];
  taskbarStyle: 'pastel' | 'glass' | 'dark';
  clockFormat: '12h' | '24h';
  fontFamily: 'sans' | 'mono' | 'pixel';
  fontSize: 'sm' | 'md' | 'lg';
  soundEnabled: boolean;
  volume: number; // 0..100
}

export interface OSNotification {
  id: string;
  title: string;
  detail?: string;
  time: string;
}

export interface RealGitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
  location: string | null;
}

export interface RealGitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  homepage: string | null;
  default_branch?: string;
  open_issues_count?: number;
}

export interface RealGitHubEvent {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
}
