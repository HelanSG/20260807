/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  TaskItem,
  AuthUser,
  StorageFile,
  RemoteConfigState,
  AnalyticsEvent,
  StudioTab,
  FlutterScreen,
  DeviceType,
  PlatformOS,
} from './types';
import {
  initialTasks,
  initialUser,
  initialStorageFiles,
  initialRemoteConfig,
  initialAnalytics,
} from './data/initialData';
import { Header } from './components/Header';
import { FlutterPhoneSimulator } from './components/FlutterPhoneSimulator';
import { FlutterCodeViewer } from './components/FlutterCodeViewer';
import { FlutterDevTools } from './components/FlutterDevTools';
import { FirebaseConsole } from './components/FirebaseConsole';
import { FlutterFireGuide } from './components/FlutterFireGuide';
import { Zap, Sparkles, CheckCircle2, RotateCcw, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function App() {
  // Persistence state
  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    const saved = localStorage.getItem('firebase_app_tasks');
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem('firebase_app_user');
    return saved ? JSON.parse(saved) : initialUser;
  });

  const [files, setFiles] = useState<StorageFile[]>(() => {
    const saved = localStorage.getItem('firebase_app_files');
    return saved ? JSON.parse(saved) : initialStorageFiles;
  });

  const [remoteConfig, setRemoteConfig] = useState<RemoteConfigState>(() => {
    const saved = localStorage.getItem('firebase_app_config');
    return saved ? JSON.parse(saved) : initialRemoteConfig;
  });

  const [analytics, setAnalytics] = useState<AnalyticsEvent[]>(() => {
    const saved = localStorage.getItem('firebase_app_analytics');
    return saved ? JSON.parse(saved) : initialAnalytics;
  });

  // UI state
  const [activeTab, setActiveTab] = useState<StudioTab>('simulator');
  const [currentFlutterScreen, setCurrentFlutterScreen] = useState<FlutterScreen>('home');
  const [deviceType, setDeviceType] = useState<DeviceType>('pixel9');
  const [platform, setPlatform] = useState<PlatformOS>('android');
  const [showDebugBanner, setShowDebugBanner] = useState<boolean>(true);
  const [isFlutterDarkMode, setIsFlutterDarkMode] = useState<boolean>(false);
  const [isAppDarkMode, setIsAppDarkMode] = useState<boolean>(true);
  const [globalToast, setGlobalToast] = useState<string | null>(null);
  const [isReloading, setIsReloading] = useState<boolean>(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('firebase_app_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('firebase_app_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('firebase_app_files', JSON.stringify(files));
  }, [files]);

  useEffect(() => {
    localStorage.setItem('firebase_app_config', JSON.stringify(remoteConfig));
  }, [remoteConfig]);

  useEffect(() => {
    localStorage.setItem('firebase_app_analytics', JSON.stringify(analytics));
  }, [analytics]);

  const showToast = (message: string) => {
    setGlobalToast(message);
    setTimeout(() => {
      setGlobalToast((prev) => (prev === message ? null : prev));
    }, 3500);
  };

  // Task actions
  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleAddTask = (taskData: Omit<TaskItem, 'id' | 'createdAt'>) => {
    const newTask: TaskItem = {
      ...taskData,
      id: 'task_' + Math.random().toString(36).substring(2, 7),
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);

    // Track analytics event automatically
    handleLogEvent('firestore_document_created', {
      collection: 'tasks',
      taskId: newTask.id,
      category: newTask.category,
    });
  };

  // Auth actions
  const handleLogin = (email: string, name?: string) => {
    const loggedUser: AuthUser = {
      uid: 'flutter_usr_' + Math.random().toString(36).substring(2, 8),
      email,
      displayName: name || email.split('@')[0],
      emailVerified: true,
      createdAt: new Date().toISOString(),
      lastSignIn: new Date().toISOString(),
      provider: email.includes('google') ? 'google' : email.includes('anon') ? 'anonymous' : 'password',
    };
    setUser(loggedUser);
    handleLogEvent('login', { method: loggedUser.provider, email });
  };

  const handleLogout = () => {
    setUser(null);
    handleLogEvent('logout', { timestamp: Date.now() });
  };

  // Storage actions
  const handleUploadFile = (fileData: Omit<StorageFile, 'id' | 'uploadedAt'>) => {
    const newFile: StorageFile = {
      ...fileData,
      id: 'file_' + Math.random().toString(36).substring(2, 7),
      uploadedAt: new Date().toISOString(),
    };
    setFiles((prev) => [newFile, ...prev]);
    handleLogEvent('storage_upload_completed', {
      fileName: newFile.name,
      fileSize: newFile.size,
    });
  };

  const handleDeleteFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    handleLogEvent('storage_file_deleted', { fileId: id });
  };

  // Analytics actions
  const handleLogEvent = (name: string, params: Record<string, string | number | boolean>) => {
    const event: AnalyticsEvent = {
      id: 'evt_' + Math.random().toString(36).substring(2, 7),
      name,
      timestamp: new Date().toISOString(),
      params,
    };
    setAnalytics((prev) => [event, ...prev.slice(0, 49)]); // Keep last 50 events
  };

  // Flutter Hot Reload Simulation
  const handleHotReload = () => {
    setIsReloading(true);
    setTimeout(() => {
      setIsReloading(false);
      showToast('⚡ Flutter Hot Reload: 42 libraries reloaded in 341ms.');
    }, 400);
  };

  // Flutter Hot Restart Simulation
  const handleHotRestart = () => {
    setIsReloading(true);
    setTimeout(() => {
      setIsReloading(false);
      showToast('🔄 Flutter Hot Restart: Aplicativo reinicializado em 890ms.');
      confetti({ particleCount: 25, spread: 45, origin: { y: 0.8 } });
    }, 700);
  };

  return (
    <div
      id="firebase-flutter-app-root"
      className={`flex flex-col h-screen w-screen overflow-hidden ${
        isAppDarkMode ? 'bg-slate-950 text-slate-100 dark' : 'bg-slate-100 text-slate-900'
      }`}
    >
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        deviceType={deviceType}
        onChangeDeviceType={setDeviceType}
        showDebugBanner={showDebugBanner}
        onToggleDebugBanner={() => setShowDebugBanner(!showDebugBanner)}
        onHotReload={handleHotReload}
        onHotRestart={handleHotRestart}
        isDarkMode={isAppDarkMode}
        onToggleTheme={() => setIsAppDarkMode(!isAppDarkMode)}
      />

      {/* Main Workspace Area */}
      <main className="flex-1 overflow-hidden p-2 sm:p-4 relative">
        {/* Tab 1: Simulator */}
        {activeTab === 'simulator' && (
          <div className="h-full w-full flex items-center justify-center animate-in fade-in duration-200">
            <FlutterPhoneSimulator
              currentScreen={currentFlutterScreen}
              onScreenChange={setCurrentFlutterScreen}
              deviceType={deviceType}
              platform={platform}
              showDebugBanner={showDebugBanner}
              isFlutterDarkMode={isFlutterDarkMode}
              onToggleFlutterDarkMode={() => setIsFlutterDarkMode(!isFlutterDarkMode)}
              tasks={tasks}
              user={user}
              files={files}
              remoteConfig={remoteConfig}
              analytics={analytics}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onAddTask={handleAddTask}
              onLogin={handleLogin}
              onLogout={handleLogout}
              onUploadFile={handleUploadFile}
              onDeleteFile={handleDeleteFile}
              onUpdateRemoteConfig={setRemoteConfig}
              onLogEvent={handleLogEvent}
            />
          </div>
        )}

        {/* Tab 2: Dart Code Viewer */}
        {activeTab === 'code' && (
          <div className="h-full w-full max-w-6xl mx-auto animate-in fade-in duration-200">
            <FlutterCodeViewer onShowNotification={showToast} />
          </div>
        )}

        {/* Tab 3: DevTools / Widget Tree */}
        {activeTab === 'devtools' && (
          <div className="h-full w-full max-w-6xl mx-auto animate-in fade-in duration-200">
            <FlutterDevTools user={user} tasks={tasks} isDarkMode={isAppDarkMode} />
          </div>
        )}

        {/* Tab 4: Firebase Console */}
        {activeTab === 'console' && (
          <div className="h-full w-full max-w-6xl mx-auto animate-in fade-in duration-200">
            <FirebaseConsole
              tasks={tasks}
              user={user}
              files={files}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onShowSnackBar={showToast}
              isDarkMode={isAppDarkMode}
            />
          </div>
        )}

        {/* Tab 5: Setup Guide */}
        {activeTab === 'guide' && (
          <div className="h-full w-full max-w-4xl mx-auto animate-in fade-in duration-200">
            <FlutterFireGuide onShowSnackBar={showToast} />
          </div>
        )}

        {/* Global Floating Toast */}
        {globalToast && (
          <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-2 duration-200">
            <div className="bg-slate-900/95 text-slate-100 border border-slate-700/80 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs">
              <Sparkles className="w-4 h-4 text-[#FFA000] flex-shrink-0" />
              <span className="font-medium">{globalToast}</span>
            </div>
          </div>
        )}

        {/* Reload Overlay Indicator */}
        {isReloading && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50">
            <div className="bg-slate-900 border border-slate-700 p-4 rounded-2xl shadow-2xl flex items-center gap-3 text-xs text-white">
              <Zap className="w-5 h-5 text-amber-400 animate-bounce" />
              <span className="font-mono">Sincronizando estado do Flutter...</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
