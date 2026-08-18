export interface TaskItem {
  id: string;
  title: string;
  description: string;
  category: 'Flutter' | 'Firebase' | 'Backend' | 'Design';
  priority: 'baixa' | 'media' | 'alta';
  completed: boolean;
  createdAt: string;
  userId: string;
  attachmentUrl?: string;
}

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  emailVerified: boolean;
  createdAt: string;
  lastSignIn: string;
  provider: 'password' | 'google' | 'anonymous';
}

export interface StorageFile {
  id: string;
  name: string;
  size: number;
  type: string;
  downloadUrl: string;
  uploadedAt: string;
  path: string;
  userId: string;
}

export interface RemoteConfigState {
  welcome_banner_enabled: boolean;
  welcome_text: string;
  max_upload_size_mb: number;
  promo_discount_percent: number;
  feature_ai_assistant: boolean;
  app_theme_variant: 'indigo' | 'emerald' | 'amber' | 'crimson';
}

export interface AnalyticsEvent {
  id: string;
  name: string;
  timestamp: string;
  params: Record<string, string | number | boolean>;
}

export interface CloudFunctionLog {
  id: string;
  name: string;
  status: 'running' | 'success' | 'error';
  executionTimeMs: number;
  timestamp: string;
  response: string;
}

export type DeviceType = 'pixel9' | 'iphone16' | 'ipad' | 'desktop';
export type PlatformOS = 'android' | 'ios';

export type FlutterScreen = 'home' | 'auth' | 'storage' | 'config' | 'functions';
export type StudioTab = 'simulator' | 'code' | 'devtools' | 'console' | 'guide';

export interface WidgetTreeNode {
  name: string;
  type: 'framework' | 'layout' | 'state' | 'widget' | 'leaf';
  properties: Record<string, string>;
  children?: WidgetTreeNode[];
}
