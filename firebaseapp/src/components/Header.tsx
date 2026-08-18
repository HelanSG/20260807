import React from 'react';
import { StudioTab, DeviceType, PlatformOS } from '../types';
import { Smartphone, Code2, Network, Flame, BookOpen, Zap, RotateCcw, Monitor, Tablet, Layers, Sparkles } from 'lucide-react';

interface HeaderProps {
  activeTab: StudioTab;
  onSelectTab: (tab: StudioTab) => void;
  deviceType: DeviceType;
  onChangeDeviceType: (device: DeviceType) => void;
  showDebugBanner: boolean;
  onToggleDebugBanner: () => void;
  onHotReload: () => void;
  onHotRestart: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  deviceType,
  onChangeDeviceType,
  showDebugBanner,
  onToggleDebugBanner,
  onHotReload,
  onHotRestart,
  isDarkMode,
  onToggleTheme,
}) => {
  return (
    <header
      id="main-app-header"
      className={`border-b px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 transition-colors ${
        isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      {/* Brand Title & Project Name */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          {/* Flutter + Firebase Combined Badge */}
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#02569B] via-[#0175C2] to-[#FFA000] p-0.5 shadow-md flex items-center justify-center">
            <div className="w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center">
              <Flame className="w-4 h-4 text-[#FFA000] fill-[#FFA000]" />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-black tracking-tight flex items-center gap-1.5">
                FirebaseApp
                <span className="text-[10px] px-1.5 py-0.2 font-mono font-medium rounded-md bg-[#02569B]/20 text-[#02569B] dark:text-[#54C5F8] border border-[#02569B]/30">
                  Flutter 3.29
                </span>
              </h1>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Ambiente de Desenvolvimento Flutter com Firebase
            </p>
          </div>
        </div>
      </div>

      {/* Main Studio Navigation Tabs */}
      <div
        className={`flex items-center gap-1 p-1 rounded-xl border text-xs font-medium ${
          isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'
        }`}
      >
        <button
          onClick={() => onSelectTab('simulator')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
            activeTab === 'simulator'
              ? 'bg-[#02569B] text-white font-semibold shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>App Flutter</span>
        </button>

        <button
          onClick={() => onSelectTab('code')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
            activeTab === 'code'
              ? 'bg-[#02569B] text-white font-semibold shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Código Dart</span>
        </button>

        <button
          onClick={() => onSelectTab('devtools')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
            activeTab === 'devtools'
              ? 'bg-[#02569B] text-white font-semibold shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Network className="w-3.5 h-3.5" />
          <span>Widget Tree</span>
        </button>

        <button
          onClick={() => onSelectTab('console')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
            activeTab === 'console'
              ? 'bg-[#02569B] text-white font-semibold shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Flame className="w-3.5 h-3.5 text-[#FFA000]" />
          <span>Firebase Console</span>
        </button>

        <button
          onClick={() => onSelectTab('guide')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
            activeTab === 'guide'
              ? 'bg-[#02569B] text-white font-semibold shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Guia CLI</span>
        </button>
      </div>

      {/* Quick Flutter Actions & Device Frame */}
      <div className="flex items-center gap-2">
        {/* Hot Reload Buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={onHotReload}
            title="Flutter Hot Reload (r)"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-semibold transition-all active:scale-95"
          >
            <Zap className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Hot Reload</span>
          </button>

          <button
            onClick={onHotRestart}
            title="Flutter Hot Restart (R)"
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 transition-all active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Device Switcher */}
        {activeTab === 'simulator' && (
          <div
            className={`flex items-center p-0.5 rounded-xl border ${
              isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-200'
            }`}
          >
            <button
              onClick={() => onChangeDeviceType('pixel9')}
              title="Google Pixel 9 Pro"
              className={`p-1.5 rounded-lg transition-all ${
                deviceType === 'pixel9' ? 'bg-[#02569B] text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onChangeDeviceType('iphone16')}
              title="Apple iPhone 16 Pro"
              className={`p-1.5 rounded-lg transition-all ${
                deviceType === 'iphone16' ? 'bg-[#02569B] text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Debug Banner Toggle */}
        <button
          onClick={onToggleDebugBanner}
          title={showDebugBanner ? 'Ocultar banner DEBUG' : 'Mostrar banner DEBUG'}
          className={`px-2 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all ${
            showDebugBanner
              ? 'bg-[#B71C1C]/20 text-rose-500 border-[#B71C1C]/40'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-300 dark:border-slate-700'
          }`}
        >
          DEBUG
        </button>
      </div>
    </header>
  );
};
