import React, { useState } from 'react';
import { TaskItem, AuthUser, StorageFile } from '../types';
import { Database, Users, HardDrive, Shield, Plus, Trash2, Edit3, Check, Search, Copy, RefreshCw, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FirebaseConsoleProps {
  tasks: TaskItem[];
  user: AuthUser | null;
  files: StorageFile[];
  onAddTask: (task: Omit<TaskItem, 'id' | 'createdAt'>) => void;
  onDeleteTask: (id: string) => void;
  onShowSnackBar: (msg: string) => void;
  isDarkMode: boolean;
}

export const FirebaseConsole: React.FC<FirebaseConsoleProps> = ({
  tasks,
  user,
  files,
  onAddTask,
  onDeleteTask,
  onShowSnackBar,
  isDarkMode,
}) => {
  const [activeTab, setActiveTab] = useState<'firestore' | 'auth' | 'storage'>('firestore');
  const [selectedCollection, setSelectedCollection] = useState<'tasks' | 'users' | 'files'>('tasks');
  const [searchDoc, setSearchDoc] = useState('');
  const [selectedTaskDoc, setSelectedTaskDoc] = useState<TaskItem | null>(tasks[0] || null);

  const collections = ['tasks', 'users', 'files'];

  return (
    <div id="firebase-console" className="flex flex-col h-full rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden shadow-xl">
      {/* Firebase Console Top Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-lg bg-amber-500/20 flex items-center justify-center border border-amber-500/30">
            <Flame className="w-3.5 h-3.5 text-[#FFA000]" />
          </div>
          <div>
            <h3 className="text-xs font-bold font-mono">Firebase Console</h3>
            <p className="text-[10px] text-slate-400 font-mono">Projeto: firebase-app-flutter (us-central1)</p>
          </div>
        </div>

        {/* Product Navigation */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('firestore')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all ${
              activeTab === 'firestore' ? 'bg-[#02569B] text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Firestore</span>
          </button>

          <button
            onClick={() => setActiveTab('auth')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all ${
              activeTab === 'auth' ? 'bg-[#02569B] text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Authentication</span>
          </button>

          <button
            onClick={() => setActiveTab('storage')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all ${
              activeTab === 'storage' ? 'bg-[#02569B] text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" />
            <span>Storage</span>
          </button>
        </div>
      </div>

      {/* Firestore Explorer */}
      {activeTab === 'firestore' && (
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-800 overflow-hidden">
          {/* Column 1: Collections */}
          <div className="p-3 bg-slate-900/30 flex flex-col">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 px-1">
              Coleções
            </div>
            <div className="space-y-1">
              {collections.map((col) => (
                <button
                  key={col}
                  onClick={() => setSelectedCollection(col as any)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono transition-all ${
                    selectedCollection === col
                      ? 'bg-[#02569B] text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Database className="w-3.5 h-3.5" />
                    <span>{col}</span>
                  </div>
                  <span className="text-[10px] opacity-70">
                    {col === 'tasks' ? tasks.length : col === 'users' ? 1 : files.length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Column 2: Documents */}
          <div className="p-3 bg-slate-900/10 flex flex-col overflow-y-auto">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 px-1 flex items-center justify-between">
              <span>Documentos ({selectedCollection})</span>
              <span className="text-[10px] text-emerald-400 font-mono">realtime</span>
            </div>

            <div className="space-y-1.5 flex-1 overflow-y-auto">
              {selectedCollection === 'tasks' ? (
                tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTaskDoc(task)}
                    className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between font-mono ${
                      selectedTaskDoc?.id === task.id
                        ? 'bg-slate-800 border-[#54C5F8] text-white'
                        : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="truncate pr-2">
                      <div className="font-bold text-[#54C5F8]">{task.id}</div>
                      <div className="text-[11px] text-slate-400 truncate">{task.title}</div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteTask(task.id);
                        onShowSnackBar('Documento removido no console Firestore');
                      }}
                      className="p-1 text-slate-500 hover:text-rose-400 rounded transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))
              ) : selectedCollection === 'users' ? (
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono">
                  <span className="text-[#54C5F8] font-bold">{user ? user.uid : 'anon'}</span>
                  <p className="text-slate-400 text-[11px] mt-1">{user ? user.email : 'Sem usuário'}</p>
                </div>
              ) : (
                files.map((f) => (
                  <div key={f.id} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono">
                    <div className="text-[#54C5F8] font-bold">{f.id}</div>
                    <div className="text-[11px] text-slate-400 truncate">{f.name}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Column 3: Document Fields Inspector */}
          <div className="p-4 bg-slate-900/40 flex flex-col overflow-y-auto">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Campos do Documento (JSON)
            </div>

            {selectedTaskDoc && selectedCollection === 'tasks' ? (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-xs font-mono text-[#FFA000] mb-2 font-bold">
                    ID: {selectedTaskDoc.id}
                  </div>
                  <pre className="text-emerald-400 font-mono text-[11px] leading-relaxed overflow-x-auto">
                    {JSON.stringify(selectedTaskDoc, null, 2)}
                  </pre>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(selectedTaskDoc, null, 2));
                      onShowSnackBar('JSON do documento copiado!');
                    }}
                    className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all border border-slate-700"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copiar JSON
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500 italic p-4 text-center">
                Selecione um documento na coluna do meio para inspecionar seus dados.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Auth Explorer */}
      {activeTab === 'auth' && (
        <div className="flex-1 p-4 overflow-y-auto">
          <div className="text-xs font-bold font-mono text-slate-400 mb-3 flex items-center justify-between">
            <span>Usuários Registrados ({user ? '1' : '0'})</span>
            <span className="text-emerald-400 font-normal">Identities Provider: Google & Password</span>
          </div>

          {user ? (
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Identificador / E-mail</th>
                    <th className="p-3">Provedores</th>
                    <th className="p-3">Criado em</th>
                    <th className="p-3">User UID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  <tr className="hover:bg-slate-900/50">
                    <td className="p-3 font-semibold text-slate-200">
                      <div className="flex items-center gap-2">
                        <span>{user.email}</span>
                        {user.emailVerified && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px]">
                            verificado
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3 text-amber-400">{user.provider}</td>
                    <td className="p-3 text-slate-400">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td className="p-3 text-[#54C5F8]">{user.uid}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-500">Nenhum usuário conectado no momento.</p>
          )}
        </div>
      )}

      {/* Storage Explorer */}
      {activeTab === 'storage' && (
        <div className="flex-1 p-4 overflow-y-auto">
          <div className="text-xs font-bold font-mono text-slate-400 mb-3">
            Arquivos no Bucket Cloud Storage ({files.length})
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">Nome do Arquivo</th>
                  <th className="p-3">Tamanho</th>
                  <th className="p-3">Content-Type</th>
                  <th className="p-3">Caminho</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {files.map((file) => (
                  <tr key={file.id} className="hover:bg-slate-900/50">
                    <td className="p-3 text-[#54C5F8] font-semibold">{file.name}</td>
                    <td className="p-3 text-slate-300">{(file.size / 1024).toFixed(1)} KB</td>
                    <td className="p-3 text-amber-300">{file.type}</td>
                    <td className="p-3 text-slate-400">{file.path}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
