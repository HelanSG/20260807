import React, { useState } from 'react';
import {
  Database,
  Lock,
  CheckCircle2,
  AlertTriangle,
  FileJson,
  Layers,
  Clock,
  Key
} from 'lucide-react';
import { NoteItem } from '../types';

interface FirestoreInspectorProps {
  notesStore: Record<string, NoteItem[]>;
}

export const FirestoreInspector: React.FC<FirestoreInspectorProps> = ({ notesStore }) => {
  const [selectedUserKey, setSelectedUserKey] = useState<string>('user_aluno_ifes');
  const [testUid, setTestUid] = useState<string>('user_aluno_ifes');

  const userNotes = notesStore[selectedUserKey] || [];
  const totalNotesCount = Object.values(notesStore).reduce(
    (acc: number, notes: NoteItem[]) => acc + notes.length,
    0
  );

  // Evaluate rule for testUid on selectedUserKey
  const hasAccess = testUid === selectedUserKey;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Cloud Firestore Live Inspector
            </h3>
            <p className="text-xs text-slate-500">
              Visualizador da árvore de coleções e avaliação das regras de segurança
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-medium">
            Total de Documentos: <strong className="text-indigo-600">{totalNotesCount}</strong>
          </span>
        </div>
      </div>

      {/* Security Rule Tester */}
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/60 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <Lock className="w-4 h-4 text-emerald-600" />
            <span>Validador da Regra de Segurança (Passo 1 do Roteiro)</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500">
            match /users/{'{userId}'}/notes/{'{doc}'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Coleção de destino do Firestore:
            </label>
            <select
              value={selectedUserKey}
              onChange={(e) => setSelectedUserKey(e.target.value)}
              className="w-full text-xs font-mono bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-600"
            >
              <option value="user_aluno_ifes">/users/user_aluno_ifes/notes</option>
              <option value="user_colega_ifes">/users/user_colega_ifes/notes</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              UID do Usuário autenticado (request.auth.uid):
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={testUid}
                onChange={(e) => setTestUid(e.target.value)}
                placeholder="Ex: user_aluno_ifes"
                className="flex-1 text-xs font-mono bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-600"
              />
              <button
                type="button"
                onClick={() => setTestUid(selectedUserKey)}
                className="text-[11px] px-2.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg transition-colors shrink-0"
              >
                Igualar UID
              </button>
            </div>
          </div>
        </div>

        {/* Rule Evaluation Result */}
        <div
          className={`p-3 rounded-lg flex items-center justify-between text-xs transition-colors ${
            hasAccess
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
              : 'bg-red-50 text-red-900 border border-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {hasAccess ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>
              {hasAccess
                ? `Permissão CONCEDIDA: request.auth.uid ("${testUid}") == userId ("${selectedUserKey}")`
                : `Permissão NEGADA (PERMISSION_DENIED): "${testUid}" não possui acesso a "/users/${selectedUserKey}"`}
            </span>
          </div>
          <span className="font-mono font-bold text-[11px]">
            {hasAccess ? '200 OK' : '403 FORBIDDEN'}
          </span>
        </div>
      </div>

      {/* Collection Tree View */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <Layers className="w-4 h-4 text-indigo-600" />
            <span>Documentos na coleção /users/{selectedUserKey}/notes</span>
          </div>
          <span className="text-xs text-slate-500 font-mono">
            {userNotes.length} {userNotes.length === 1 ? 'documento' : 'documentos'}
          </span>
        </div>

        {userNotes.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs">
            Nenhum documento salvo nesta coleção no momento. Adicione uma anotação no simulador
            Flutter ao lado para ver a gravação imediata aqui.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {userNotes.map((note) => (
              <div
                key={note.id}
                className="bg-slate-900 text-slate-200 rounded-xl p-3.5 border border-slate-800 font-mono text-xs space-y-2 shadow-2xs"
              >
                <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-slate-300">ID: {note.id}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    <span>{new Date(note.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-1 text-[11px]">
                  <div className="flex items-start gap-2">
                    <span className="text-indigo-400 shrink-0">"description":</span>
                    <span className="text-emerald-300 font-sans break-all">
                      "{note.description}"
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-indigo-400 shrink-0">"createdAt":</span>
                    <span className="text-amber-300 text-[10px]">
                      FieldValue.serverTimestamp() ({note.createdAt})
                    </span>
                  </div>
                  {note.updatedAt && (
                    <div className="flex items-center gap-2">
                      <span className="text-indigo-400 shrink-0">"updatedAt":</span>
                      <span className="text-purple-300 text-[10px]">
                        FieldValue.serverTimestamp() ({note.updatedAt})
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
