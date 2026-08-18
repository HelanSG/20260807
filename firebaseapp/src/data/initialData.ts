import { TaskItem, AuthUser, StorageFile, RemoteConfigState, AnalyticsEvent } from '../types';

export const initialUser: AuthUser = {
  uid: 'flutter_usr_' + Math.random().toString(36).substring(2, 9),
  email: 'desenvolvedor@flutter.dev',
  displayName: 'Flutter Dev Brasil',
  photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
  emailVerified: true,
  createdAt: '2026-01-15T10:00:00.000Z',
  lastSignIn: new Date().toISOString(),
  provider: 'google',
};

export const initialTasks: TaskItem[] = [
  {
    id: 'task_001',
    title: 'Inicializar Firebase Core no Flutter',
    description: 'Chamar WidgetsFlutterBinding.ensureInitialized() e Firebase.initializeApp() no main.dart',
    category: 'Flutter',
    priority: 'alta',
    completed: true,
    createdAt: '2026-08-10T14:30:00.000Z',
    userId: 'flutter_usr_1',
  },
  {
    id: 'task_002',
    title: 'Configurar FirebaseAuth com StreamBuilder',
    description: 'Ouvir authStateChanges() para alternar entre LoginScreen e HomeScreen de forma reativa',
    category: 'Firebase',
    priority: 'alta',
    completed: true,
    createdAt: '2026-08-12T09:15:00.000Z',
    userId: 'flutter_usr_1',
  },
  {
    id: 'task_003',
    title: 'Sincronizar Firestore em Tempo Real',
    description: 'Usar collection("tasks").snapshots() com ListView.separated e animações Material 3',
    category: 'Firebase',
    priority: 'media',
    completed: false,
    createdAt: '2026-08-14T11:00:00.000Z',
    userId: 'flutter_usr_1',
  },
  {
    id: 'task_004',
    title: 'Upload de Imagens para o Cloud Storage',
    description: 'Implementar ImagePicker e FirebaseStorage.instance.ref().putFile() com barra de progresso',
    category: 'Flutter',
    priority: 'media',
    completed: false,
    createdAt: '2026-08-15T16:45:00.000Z',
    userId: 'flutter_usr_1',
  },
  {
    id: 'task_005',
    title: 'Configurar Regras de Segurança no Firestore',
    description: 'Garantir que request.auth != null e request.auth.uid == resource.data.userId nas regras',
    category: 'Backend',
    priority: 'alta',
    completed: false,
    createdAt: '2026-08-16T18:20:00.000Z',
    userId: 'flutter_usr_1',
  },
  {
    id: 'task_006',
    title: 'Aplicar Tema Material 3 com ColorScheme.fromSeed',
    description: 'Usar semente de cor Flutter Blue (#02569B) e suporte a Dark Mode automático',
    category: 'Design',
    priority: 'baixa',
    completed: true,
    createdAt: '2026-08-17T08:00:00.000Z',
    userId: 'flutter_usr_1',
  },
];

export const initialStorageFiles: StorageFile[] = [
  {
    id: 'file_001',
    name: 'avatar_perfil.png',
    size: 245760,
    type: 'image/png',
    downloadUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    uploadedAt: '2026-08-14T10:20:00.000Z',
    path: 'users/flutter_usr_1/avatars/avatar_perfil.png',
    userId: 'flutter_usr_1',
  },
  {
    id: 'file_002',
    name: 'screenshot_app.jpg',
    size: 1048576,
    type: 'image/jpeg',
    downloadUrl: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=600&q=80',
    uploadedAt: '2026-08-15T15:10:00.000Z',
    path: 'users/flutter_usr_1/documents/screenshot_app.jpg',
    userId: 'flutter_usr_1',
  },
  {
    id: 'file_003',
    name: 'relatorio_firebase.pdf',
    size: 512000,
    type: 'application/pdf',
    downloadUrl: '#',
    uploadedAt: '2026-08-16T12:00:00.000Z',
    path: 'users/flutter_usr_1/reports/relatorio_firebase.pdf',
    userId: 'flutter_usr_1',
  },
];

export const initialRemoteConfig: RemoteConfigState = {
  welcome_banner_enabled: true,
  welcome_text: 'Bem-vindo ao FirebaseApp com Flutter 3.29 & Firebase!',
  max_upload_size_mb: 15,
  promo_discount_percent: 20,
  feature_ai_assistant: true,
  app_theme_variant: 'indigo',
};

export const initialAnalytics: AnalyticsEvent[] = [
  {
    id: 'evt_001',
    name: 'app_open',
    timestamp: '2026-08-17T18:00:00.000Z',
    params: { platform: 'Flutter_Android', version: '1.0.0' },
  },
  {
    id: 'evt_002',
    name: 'login_success',
    timestamp: '2026-08-17T18:01:20.000Z',
    params: { method: 'google', is_new_user: false },
  },
  {
    id: 'evt_003',
    name: 'firestore_sync',
    timestamp: '2026-08-17T18:02:00.000Z',
    params: { collection: 'tasks', docs_synced: 6 },
  },
];
