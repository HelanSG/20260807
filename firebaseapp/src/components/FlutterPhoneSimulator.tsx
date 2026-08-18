import React, { useState, useEffect } from 'react';
import { FlutterScreen, DeviceType, PlatformOS, TaskItem, AuthUser, StorageFile, RemoteConfigState, AnalyticsEvent } from '../types';
import { FlutterHomeScreen } from './screens/FlutterHomeScreen';
import { FlutterAuthScreen } from './screens/FlutterAuthScreen';
import { FlutterStorageScreen } from './screens/FlutterStorageScreen';
import { FlutterConfigScreen } from './screens/FlutterConfigScreen';
import { Flame, CheckSquare, Shield, HardDrive, Settings, Wifi, Battery, Signal, Moon, Sun, RefreshCw, X } from 'lucide-react';

interface FlutterPhoneSimulatorProps {
  currentScreen: FlutterScreen;
  onScreenChange: (screen: FlutterScreen) => void;
  deviceType: DeviceType;
  platform: PlatformOS;
  showDebugBanner: boolean;
  isFlutterDarkMode: boolean;
  onToggleFlutterDarkMode: () => void;
  tasks: TaskItem[];
  user: AuthUser | null;
  files: StorageFile[];
  remoteConfig: RemoteConfigState;
  analytics: AnalyticsEvent[];
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onAddTask: (task: Omit<TaskItem, 'id' | 'createdAt'>) => void;
  onLogin: (email: string, name?: string) => void;
  onLogout: () => void;
  onUploadFile: (file: Omit<StorageFile, 'id' | 'uploadedAt'>) => void;
  onDeleteFile: (id: string) => void;
  onUpdateRemoteConfig: (config: RemoteConfigState) => void;
  onLogEvent: (name: string, params: Record<string, string | number | boolean>) => void;
}

export const FlutterPhoneSimulator: React.FC<FlutterPhoneSimulatorProps> = ({
  currentScreen,
  onScreenChange,
  deviceType,
  platform,
  showDebugBanner,
  isFlutterDarkMode,
  onToggleFlutterDarkMode,
  tasks,
  user,
  files,
  remoteConfig,
  analytics,
  onToggleTask,
  onDeleteTask,
  onAddTask,
  onLogin,
  onLogout,
  onUploadFile,
  onDeleteFile,
  onUpdateRemoteConfig,
  onLogEvent,
}) => {
  const [currentTime, setCurrentTime] = useState('');
  const [snackBarMessage, setSnackBarMessage] = useState<string | null>(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateClock();
    const timer = setInterval(updateClock, 10000);
    return () => clearInterval(timer);
  }, []);

  const handleShowSnackBar = (message: string) => {
    setSnackBarMessage(message);
    setTimeout(() => {
      setSnackBarMessage((prev) => (prev === message ? null : prev));
    }, 3500);
  };

  const getScreenTitle = () => {
    switch (currentScreen) {
      case 'home':
        return 'Tarefas & Firestore';
      case 'auth':
        return 'Firebase Auth';
      case 'storage':
        return 'Cloud Storage';
      case 'config':
        return 'Config & Funções';
      default:
        return 'FirebaseApp';
    }
  };

  // Device Frame dimensions
  const getDeviceDimensions = () => {
    switch (deviceType) {
      case 'iphone16':
        return 'w-[375px] h-[740px] rounded-[50px]';
      case 'pixel9':
        return 'w-[390px] h-[750px] rounded-[44px]';
      case 'ipad':
        return 'w-[560px] h-[760px] rounded-[36px]';
      case 'desktop':
      default:
        return 'w-full max-w-[420px] h-[740px] rounded-[40px]';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-2 relative select-none">
      {/* Phone Outer Shell */}
      <div
        className={`relative ${getDeviceDimensions()} border-[10px] border-slate-900 shadow-2xl overflow-hidden flex flex-col transition-all duration-300 ${
          isFlutterDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-white text-slate-900'
        }`}
        style={{
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1)',
        }}
      >
        {/* Dynamic Island / Notch Camera */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-50 flex items-center justify-center">
          {deviceType === 'iphone16' ? (
            <div className="w-24 h-5 bg-black rounded-full flex items-center justify-end px-2">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-700" />
            </div>
          ) : (
            <div className="w-3.5 h-3.5 rounded-full bg-black border border-slate-800" />
          )}
        </div>

        {/* Flutter DEBUG Banner Ribbon */}
        {showDebugBanner && (
          <div className="absolute top-4 right-0 z-50 pointer-events-none overflow-hidden w-24 h-24">
            <div className="absolute top-3 -right-6 w-28 bg-[#B71C1C] text-white text-[9px] font-black tracking-widest text-center py-0.5 shadow-md transform rotate-45">
              DEBUG
            </div>
          </div>
        )}

        {/* Status Bar */}
        <div className="pt-2 px-6 pb-1 flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300 z-40">
          <span>{currentTime || '18:05'}</span>
          <div className="flex items-center gap-1.5">
            <Signal className="w-3 h-3" />
            <Wifi className="w-3 h-3" />
            <Battery className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Flutter Material 3 AppBar */}
        <div
          className={`px-4 py-2.5 flex items-center justify-between border-b z-30 transition-colors ${
            isFlutterDarkMode
              ? 'bg-slate-900 border-slate-800'
              : 'bg-[#02569B] text-white border-[#014175]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center">
              <Flame className="w-4 h-4 text-[#FFA000] fill-[#FFA000]" />
            </div>
            <div>
              <h2 className="text-xs font-bold leading-tight">{getScreenTitle()}</h2>
              <span className="text-[10px] opacity-80 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Firebase Conectado
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={onToggleFlutterDarkMode}
              title="Alternar tema do Flutter"
              className="p-1.5 rounded-lg hover:bg-black/15 transition-colors"
            >
              {isFlutterDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Screen Content Viewport */}
        <div className="flex-1 overflow-hidden relative">
          {currentScreen === 'home' && (
            <FlutterHomeScreen
              tasks={tasks}
              user={user}
              onToggleTask={onToggleTask}
              onDeleteTask={onDeleteTask}
              onAddTask={onAddTask}
              onShowSnackBar={handleShowSnackBar}
              isDarkMode={isFlutterDarkMode}
            />
          )}

          {currentScreen === 'auth' && (
            <FlutterAuthScreen
              user={user}
              onLogin={onLogin}
              onLogout={onLogout}
              onShowSnackBar={handleShowSnackBar}
              isDarkMode={isFlutterDarkMode}
            />
          )}

          {currentScreen === 'storage' && (
            <FlutterStorageScreen
              files={files}
              user={user}
              onUploadFile={onUploadFile}
              onDeleteFile={onDeleteFile}
              onShowSnackBar={handleShowSnackBar}
              isDarkMode={isFlutterDarkMode}
            />
          )}

          {currentScreen === 'config' && (
            <FlutterConfigScreen
              remoteConfig={remoteConfig}
              onUpdateRemoteConfig={onUpdateRemoteConfig}
              analytics={analytics}
              onLogEvent={onLogEvent}
              onShowSnackBar={handleShowSnackBar}
              isDarkMode={isFlutterDarkMode}
            />
          )}

          {/* Flutter SnackBar Floating Overlay */}
          {snackBarMessage && (
            <div className="absolute bottom-16 left-3 right-3 z-40 animate-in slide-in-from-bottom duration-200">
              <div className="bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 px-3.5 py-2.5 rounded-2xl shadow-xl flex items-center justify-between text-xs border border-slate-700/50">
                <span className="truncate pr-2 font-medium">{snackBarMessage}</span>
                <button
                  onClick={() => setSnackBarMessage(null)}
                  className="text-amber-400 dark:text-[#02569B] hover:opacity-80 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Flutter Material 3 NavigationBar */}
        <div
          className={`px-2 py-1.5 border-t flex items-center justify-around z-30 transition-colors ${
            isFlutterDarkMode ? 'bg-slate-900/95 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <button
            onClick={() => onScreenChange('home')}
            className={`flex flex-col items-center py-1 px-3 rounded-2xl transition-all ${
              currentScreen === 'home'
                ? 'text-[#02569B] dark:text-[#54C5F8]'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <div
              className={`p-1 rounded-xl transition-colors ${
                currentScreen === 'home'
                  ? isFlutterDarkMode
                    ? 'bg-[#02569B]/30'
                    : 'bg-[#02569B]/15'
                  : ''
              }`}
            >
              <CheckSquare className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-semibold mt-0.5">Tarefas</span>
          </button>

          <button
            onClick={() => onScreenChange('auth')}
            className={`flex flex-col items-center py-1 px-3 rounded-2xl transition-all ${
              currentScreen === 'auth'
                ? 'text-[#02569B] dark:text-[#54C5F8]'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <div
              className={`p-1 rounded-xl transition-colors ${
                currentScreen === 'auth'
                  ? isFlutterDarkMode
                    ? 'bg-[#02569B]/30'
                    : 'bg-[#02569B]/15'
                  : ''
              }`}
            >
              <Shield className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-semibold mt-0.5">Auth</span>
          </button>

          <button
            onClick={() => onScreenChange('storage')}
            className={`flex flex-col items-center py-1 px-3 rounded-2xl transition-all ${
              currentScreen === 'storage'
                ? 'text-[#02569B] dark:text-[#54C5F8]'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <div
              className={`p-1 rounded-xl transition-colors ${
                currentScreen === 'storage'
                  ? isFlutterDarkMode
                    ? 'bg-[#02569B]/30'
                    : 'bg-[#02569B]/15'
                  : ''
              }`}
            >
              <HardDrive className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-semibold mt-0.5">Storage</span>
          </button>

          <button
            onClick={() => onScreenChange('config')}
            className={`flex flex-col items-center py-1 px-3 rounded-2xl transition-all ${
              currentScreen === 'config'
                ? 'text-[#02569B] dark:text-[#54C5F8]'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <div
              className={`p-1 rounded-xl transition-colors ${
                currentScreen === 'config'
                  ? isFlutterDarkMode
                    ? 'bg-[#02569B]/30'
                    : 'bg-[#02569B]/15'
                  : ''
              }`}
            >
              <Settings className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-semibold mt-0.5">Config</span>
          </button>
        </div>

        {/* Home Navigation Indicator Bar */}
        <div className="pb-1 pt-0.5 flex justify-center bg-slate-50 dark:bg-slate-900">
          <div className="w-24 h-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
        </div>
      </div>
    </div>
  );
};
