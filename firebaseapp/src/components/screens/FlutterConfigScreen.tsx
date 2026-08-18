import React, { useState } from 'react';
import { RemoteConfigState, AnalyticsEvent, CloudFunctionLog } from '../../types';
import { Sliders, Activity, Terminal, Play, Zap, CheckCircle2, AlertCircle, RefreshCw, Sparkles, MessageSquare, Bell } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FlutterConfigScreenProps {
  remoteConfig: RemoteConfigState;
  onUpdateRemoteConfig: (config: RemoteConfigState) => void;
  analytics: AnalyticsEvent[];
  onLogEvent: (name: string, params: Record<string, string | number | boolean>) => void;
  onShowSnackBar: (message: string) => void;
  isDarkMode: boolean;
}

export const FlutterConfigScreen: React.FC<FlutterConfigScreenProps> = ({
  remoteConfig,
  onUpdateRemoteConfig,
  analytics,
  onLogEvent,
  onShowSnackBar,
  isDarkMode,
}) => {
  const [activeSection, setActiveSection] = useState<'config' | 'analytics' | 'functions'>('config');
  const [isRunningFunction, setIsRunningFunction] = useState<string | null>(null);
  const [functionLogs, setFunctionLogs] = useState<CloudFunctionLog[]>([
    {
      id: 'log_1',
      name: 'sendWelcomePushNotification',
      status: 'success',
      executionTimeMs: 142,
      timestamp: '2026-08-17T18:00:15.000Z',
      response: '{"success": true, "messageId": "projects/firebase-app/messages/88219"}',
    },
  ]);

  const handleToggleBanner = () => {
    const updated = { ...remoteConfig, welcome_banner_enabled: !remoteConfig.welcome_banner_enabled };
    onUpdateRemoteConfig(updated);
    onShowSnackBar(`RemoteConfig: Banner ${updated.welcome_banner_enabled ? 'Ativado' : 'Desativado'}`);
  };

  const handleToggleAi = () => {
    const updated = { ...remoteConfig, feature_ai_assistant: !remoteConfig.feature_ai_assistant };
    onUpdateRemoteConfig(updated);
    onShowSnackBar(`RemoteConfig: Assistente IA ${updated.feature_ai_assistant ? 'Habilitado' : 'Desabilitado'}`);
  };

  const handleFetchAndActivate = () => {
    onShowSnackBar('RemoteConfig: fetchAndActivate() executado com sucesso!');
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });
  };

  const handleTriggerCustomEvent = (eventName: string) => {
    onLogEvent(eventName, {
      screen_name: 'FlutterConfigScreen',
      timestamp_ms: Date.now(),
      platform: 'flutter_web',
    });
    onShowSnackBar(`Analytics: Evento "${eventName}" registrado com sucesso!`);
  };

  const handleRunCloudFunction = (funcName: string) => {
    setIsRunningFunction(funcName);
    const startTime = Date.now();

    setTimeout(() => {
      const elapsed = Date.now() - startTime;
      setIsRunningFunction(null);

      const newLog: CloudFunctionLog = {
        id: 'log_' + Date.now(),
        name: funcName,
        status: 'success',
        executionTimeMs: elapsed,
        timestamp: new Date().toISOString(),
        response: JSON.stringify(
          {
            status: 200,
            executedFunction: funcName,
            region: 'us-central1',
            output: `Execução de ${funcName} finalizada com sucesso.`,
          },
          null,
          2
        ),
      };

      setFunctionLogs((prev) => [newLog, ...prev]);
      onShowSnackBar(`Cloud Function "${funcName}" executada em ${elapsed}ms!`);
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
    }, 600);
  };

  return (
    <div id="flutter-config-screen" className="flex flex-col h-full overflow-hidden">
      {/* Section Tabs */}
      <div className={`p-3 border-b flex items-center gap-1.5 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
        <button
          onClick={() => setActiveSection('config')}
          className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeSection === 'config'
              ? 'bg-[#02569B] text-white shadow-xs'
              : isDarkMode
              ? 'text-slate-400 hover:text-slate-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          Remote Config
        </button>

        <button
          onClick={() => setActiveSection('analytics')}
          className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeSection === 'analytics'
              ? 'bg-[#02569B] text-white shadow-xs'
              : isDarkMode
              ? 'text-slate-400 hover:text-slate-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          Analytics
        </button>

        <button
          onClick={() => setActiveSection('functions')}
          className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            activeSection === 'functions'
              ? 'bg-[#02569B] text-white shadow-xs'
              : isDarkMode
              ? 'text-slate-400 hover:text-slate-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          Functions
        </button>
      </div>

      {/* Content Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20">
        {/* Remote Config Tab */}
        {activeSection === 'config' && (
          <div className="space-y-3.5 animate-in fade-in">
            <div className={`p-3.5 rounded-2xl border flex items-center justify-between ${isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200 shadow-xs'}`}>
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">Banner de Boas-vindas</h4>
                <p className="text-[11px] text-slate-400">welcome_banner_enabled</p>
              </div>
              <button
                onClick={handleToggleBanner}
                className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                  remoteConfig.welcome_banner_enabled ? 'bg-[#02569B]' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    remoteConfig.welcome_banner_enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className={`p-3.5 rounded-2xl border flex items-center justify-between ${isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200 shadow-xs'}`}>
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">Módulo de IA Gemini</h4>
                <p className="text-[11px] text-slate-400">feature_ai_assistant</p>
              </div>
              <button
                onClick={handleToggleAi}
                className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                  remoteConfig.feature_ai_assistant ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    remoteConfig.feature_ai_assistant ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className={`p-3.5 rounded-2xl border ${isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200 shadow-xs'}`}>
              <div className="flex justify-between items-center mb-1.5">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">Desconto Promocional</h4>
                <span className="text-xs font-bold text-[#02569B] dark:text-[#54C5F8]">
                  {remoteConfig.promo_discount_percent}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                step="5"
                value={remoteConfig.promo_discount_percent}
                onChange={(e) =>
                  onUpdateRemoteConfig({
                    ...remoteConfig,
                    promo_discount_percent: Number(e.target.value),
                  })
                }
                className="w-full accent-[#02569B]"
              />
            </div>

            <button
              onClick={handleFetchAndActivate}
              className="w-full py-2.5 rounded-xl bg-[#02569B] hover:bg-[#0175C2] text-white text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              fetchAndActivate()
            </button>
          </div>
        )}

        {/* Analytics Tab */}
        {activeSection === 'analytics' && (
          <div className="space-y-3 animate-in fade-in">
            <div className="flex gap-2">
              <button
                onClick={() => handleTriggerCustomEvent('button_click_hero')}
                className="flex-1 py-1.5 px-2 rounded-xl bg-[#02569B]/10 hover:bg-[#02569B]/20 text-[#02569B] dark:text-[#54C5F8] border border-[#02569B]/30 text-[11px] font-semibold transition-all"
              >
                + Log Click Event
              </button>
              <button
                onClick={() => handleTriggerCustomEvent('purchase_completed')}
                className="flex-1 py-1.5 px-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold transition-all"
              >
                + Log Purchase
              </button>
            </div>

            <div className="space-y-2">
              <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Eventos em Tempo Real ({analytics.length})
              </h5>
              {analytics.map((evt) => (
                <div
                  key={evt.id}
                  className={`p-3 rounded-2xl border text-xs ${
                    isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono font-bold text-[#02569B] dark:text-[#54C5F8]">{evt.name}</span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(evt.timestamp).toLocaleTimeString('pt-BR')}
                    </span>
                  </div>
                  <pre className="text-[10px] text-slate-500 dark:text-slate-400 font-mono overflow-x-auto">
                    {JSON.stringify(evt.params)}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cloud Functions Tab */}
        {activeSection === 'functions' && (
          <div className="space-y-3.5 animate-in fade-in">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleRunCloudFunction('sendPushNotification')}
                disabled={isRunningFunction !== null}
                className="p-3 rounded-2xl border text-left bg-gradient-to-br from-[#02569B]/10 to-transparent border-[#02569B]/30 hover:border-[#02569B] transition-all disabled:opacity-50"
              >
                <Bell className="w-4 h-4 text-[#02569B] mb-1.5" />
                <h5 className="text-xs font-bold text-slate-800 dark:text-slate-100">Send FCM Push</h5>
                <p className="text-[10px] text-slate-400">Disparar notificação</p>
              </button>

              <button
                onClick={() => handleRunCloudFunction('generateGeminiSummary')}
                disabled={isRunningFunction !== null}
                className="p-3 rounded-2xl border text-left bg-gradient-to-br from-amber-500/10 to-transparent border-amber-500/30 hover:border-amber-500 transition-all disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-[#FFA000] mb-1.5" />
                <h5 className="text-xs font-bold text-slate-800 dark:text-slate-100">Resumo com Gemini</h5>
                <p className="text-[10px] text-slate-400">IA Generativa Cloud</p>
              </button>
            </div>

            <div className="space-y-2">
              <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Logs de Execução
              </h5>
              {functionLogs.map((log) => (
                <div
                  key={log.id}
                  className={`p-3 rounded-2xl border text-xs ${
                    isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{log.name}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-500">
                      {log.executionTimeMs}ms
                    </span>
                  </div>
                  <pre className="p-2 rounded-xl bg-slate-950 text-emerald-400 font-mono text-[10px] overflow-x-auto">
                    {log.response}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
