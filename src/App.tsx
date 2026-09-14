import React, { useState } from 'react';
import {
  Smartphone,
  CheckSquare,
  FileCode2,
  Database,
  GitBranch,
  ExternalLink,
  Shield,
  Download,
  FolderGit2
} from 'lucide-react';
import { FlutterSimulator } from './components/FlutterSimulator';
import { StepsGuide } from './components/StepsGuide';
import { FileViewer } from './components/FileViewer';
import { FirestoreInspector } from './components/FirestoreInspector';
import { NoteItem } from './types';
import {
  NOTES_DART_CODE,
  MAIN_DART_CODE,
  FIRESTORE_RULES_CODE
} from './data/assignmentData';

export default function App() {
  const [activeTab, setActiveTab] = useState<'guide' | 'code' | 'firestore' | 'simulator'>('guide');
  const [selectedFileForViewer, setSelectedFileForViewer] = useState<string>('lib/notes.dart');
  const [notesStore, setNotesStore] = useState<Record<string, NoteItem[]>>({});

  const handleSelectStepFile = (filePath: string) => {
    setSelectedFileForViewer(filePath);
    setActiveTab('code');
  };

  const handleDownloadAllFiles = () => {
    const files = [
      { name: 'notes.dart', content: NOTES_DART_CODE },
      { name: 'main.dart', content: MAIN_DART_CODE },
      { name: 'firestore.rules', content: FIRESTORE_RULES_CODE },
    ];

    files.forEach((f, idx) => {
      setTimeout(() => {
        const blob = new Blob([f.content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = f.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, idx * 250);
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-tight">
                  Aplicações Real Time: Sincronização
                </h1>
                <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                  Semana 5
                </span>
                <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                  <GitBranch className="w-3 h-3" />
                  branch: semana5
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Roteiro Prático UNAC / IFES • Flutter + Cloud Firestore (Regras, CRUD & Real-Time)
              </p>
            </div>
          </div>

          {/* Quick Action Badges / Controls */}
          <div className="flex items-center gap-2 flex-wrap self-stretch sm:self-auto justify-end">
            <button
              id="download-all-btn"
              onClick={handleDownloadAllFiles}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors border border-slate-300/80"
              title="Baixar todos os arquivos da atividade (notes.dart, main.dart, firestore.rules)"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar Arquivos</span>
            </button>

            <a
              id="github-eval-link"
              href="https://github.com/walberbeltrame/FirebaseApp/tree/semana5"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition-colors shadow-2xs"
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>Repositório Avaliação</span>
              <ExternalLink className="w-3 h-3 ml-0.5" />
            </a>
          </div>
        </div>

        {/* Tab Navigation Controls */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto border-t border-slate-100 pt-1">
          <button
            id="tab-guide-btn"
            onClick={() => setActiveTab('guide')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'guide'
                ? 'border-indigo-600 text-indigo-700 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            <span>1. Roteiro dos 7 Passos</span>
          </button>

          <button
            id="tab-code-btn"
            onClick={() => setActiveTab('code')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'code'
                ? 'border-indigo-600 text-indigo-700 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileCode2 className="w-4 h-4" />
            <span>2. Arquivos & Código (.dart / .rules)</span>
          </button>

          <button
            id="tab-firestore-btn"
            onClick={() => setActiveTab('firestore')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'firestore'
                ? 'border-indigo-600 text-indigo-700 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>3. Inspetor Firestore Live</span>
          </button>

          {/* Mobile only tab for simulator */}
          <button
            id="tab-simulator-btn"
            onClick={() => setActiveTab('simulator')}
            className={`lg:hidden flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'simulator'
                ? 'border-indigo-600 text-indigo-700 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Simulador Flutter</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Active Tab Content (Guide, Code, or Firestore Inspector) */}
          <div
            className={`lg:col-span-7 space-y-4 ${
              activeTab === 'simulator' ? 'hidden lg:block' : 'block'
            }`}
          >
            {activeTab === 'guide' && (
              <StepsGuide onSelectStepFile={handleSelectStepFile} />
            )}

            {activeTab === 'code' && (
              <FileViewer initialFilePath={selectedFileForViewer} />
            )}

            {activeTab === 'firestore' && (
              <FirestoreInspector notesStore={notesStore} />
            )}
          </div>

          {/* Right Column: Flutter Simulator */}
          <div
            className={`lg:col-span-5 flex flex-col items-center sticky top-28 ${
              activeTab === 'simulator' ? 'block' : 'hidden lg:flex'
            }`}
          >
            <FlutterSimulator onDatabaseChange={(store) => setNotesStore(store)} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            Atividade concluída com sucesso • Branch: <strong>semana5</strong> • Commit:{' '}
            <strong>"Semana 5"</strong>
          </span>
          <div className="flex items-center gap-4 text-slate-400">
            <span>UNAC / IFES</span>
            <span>•</span>
            <span className="flex items-center gap-1 text-indigo-600 font-medium">
              <Shield className="w-3.5 h-3.5" />
              Firestore Rules v2
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
