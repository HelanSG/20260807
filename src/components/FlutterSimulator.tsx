import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  ArrowLeft,
  Trash2,
  CheckCircle2,
  X,
  LogOut,
  StickyNote,
  User as UserIcon,
  ShieldCheck,
  Smartphone,
  RefreshCw,
  Plus
} from 'lucide-react';
import { NoteItem, AppUser } from '../types';

const INITIAL_USERS: AppUser[] = [
  {
    uid: 'user_aluno_ifes',
    email: 'aluno@ifes.edu.br',
    displayName: 'Aluno IFES',
  },
  {
    uid: 'user_colega_ifes',
    email: 'colega@ifes.edu.br',
    displayName: 'Colega de Turma',
  },
];

const INITIAL_NOTES: Record<string, NoteItem[]> = {
  user_aluno_ifes: [
    {
      id: 'doc_1',
      description: 'Estudar sincronização em tempo real do Cloud Firestore com Flutter',
      createdAt: Date.now() - 1000 * 60 * 30,
      userId: 'user_aluno_ifes',
    },
    {
      id: 'doc_2',
      description: 'Criar branch semana5 e fazer checkout para submissão no GitHub',
      createdAt: Date.now() - 1000 * 60 * 15,
      userId: 'user_aluno_ifes',
    },
  ],
  user_colega_ifes: [
    {
      id: 'doc_3',
      description: 'Testar regras de segurança no Firebase Console com isolamento de UID',
      createdAt: Date.now() - 1000 * 60 * 45,
      userId: 'user_colega_ifes',
    },
  ],
};

interface FlutterSimulatorProps {
  onDatabaseChange?: (notesMap: Record<string, NoteItem[]>) => void;
}

export const FlutterSimulator: React.FC<FlutterSimulatorProps> = ({ onDatabaseChange }) => {
  // Simulator State
  const [currentUser, setCurrentUser] = useState<AppUser | null>(INITIAL_USERS[0]);
  const [activeScreen, setActiveScreen] = useState<'home' | 'notes'>('notes');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Firestore DB storage per user
  const [notesStore, setNotesStore] = useState<Record<string, NoteItem[]>>(() => {
    try {
      const saved = localStorage.getItem('flutter_firestore_notes_store');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_NOTES;
  });

  useEffect(() => {
    try {
      localStorage.setItem('flutter_firestore_notes_store', JSON.stringify(notesStore));
      onDatabaseChange?.(notesStore);
    } catch {
      // ignore
    }
  }, [notesStore, onDatabaseChange]);

  // Notes Page State (mirrors NotesPageState in lib/notes.dart)
  const [createInput, setCreateInput] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [inlineInput, setInlineInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [deleteConfirmDocId, setDeleteConfirmDocId] = useState<string | null>(null);

  // Login screen inputs
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const inlineInputRef = useRef<HTMLInputElement>(null);

  // Notes for current user ordered by createdAt descending
  const currentNotes = (currentUser ? notesStore[currentUser.uid] || [] : [])
    .slice()
    .sort((a, b) => b.createdAt - a.createdAt);

  // Focus inline input when editingId changes
  useEffect(() => {
    if (editingId && inlineInputRef.current) {
      inlineInputRef.current.focus();
    }
  }, [editingId]);

  // Add Note action (_add from notes.dart)
  const handleAdd = async () => {
    const text = createInput.trim();
    if (!text) {
      setMessage('Preencha a descrição.');
      return;
    }

    setLoading(true);
    setMessage(null);

    // Simulate Firestore network latency
    setTimeout(() => {
      if (!currentUser) return;
      const newDoc: NoteItem = {
        id: 'doc_' + Math.random().toString(36).substring(2, 9),
        description: text,
        createdAt: Date.now(),
        userId: currentUser.uid,
      };

      setNotesStore((prev) => ({
        ...prev,
        [currentUser.uid]: [newDoc, ...(prev[currentUser.uid] || [])],
      }));

      setCreateInput('');
      setLoading(false);
    }, 450);
  };

  // Start inline edit (_startInlineEdit from notes.dart)
  const handleStartInlineEdit = (note: NoteItem) => {
    setEditingId(note.id);
    setInlineInput(note.description);
  };

  // Cancel inline edit (_cancelInlineEdit from notes.dart)
  const handleCancelInlineEdit = () => {
    setEditingId(null);
    setInlineInput('');
  };

  // Commit inline edit (_commitInlineEdit from notes.dart)
  const handleCommitInlineEdit = async (docId: string) => {
    const newText = inlineInput.trim();
    if (!newText) {
      setMessage('A descrição não pode ser vazia.');
      return;
    }

    if (!currentUser) return;

    setNotesStore((prev) => {
      const userNotes = (prev[currentUser.uid] || []).map((note) => {
        if (note.id === docId) {
          return {
            ...note,
            description: newText,
            updatedAt: Date.now(),
          };
        }
        return note;
      });
      return {
        ...prev,
        [currentUser.uid]: userNotes,
      };
    });

    handleCancelInlineEdit();
  };

  // Remove confirmation modal (_remove from notes.dart)
  const handleConfirmRemove = () => {
    if (!deleteConfirmDocId || !currentUser) return;
    const docId = deleteConfirmDocId;

    setNotesStore((prev) => ({
      ...prev,
      [currentUser.uid]: (prev[currentUser.uid] || []).filter((n) => n.id !== docId),
    }));

    if (editingId === docId) {
      handleCancelInlineEdit();
    }
    setDeleteConfirmDocId(null);
  };

  // Handle Login
  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!loginEmail) {
      setLoginError('Informe e-mail e senha.');
      return;
    }

    const matched = INITIAL_USERS.find(
      (u) => u.email.toLowerCase() === loginEmail.toLowerCase().trim()
    );

    if (matched) {
      setCurrentUser(matched);
      setLoginError(null);
      setActiveScreen('home');
    } else {
      // Create user on the fly
      const newUser: AppUser = {
        uid: 'user_' + Math.random().toString(36).substring(2, 7),
        email: loginEmail.trim(),
        displayName: loginEmail.split('@')[0],
      };
      setCurrentUser(newUser);
      setLoginError(null);
      setActiveScreen('home');
    }
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setIsDrawerOpen(false);
    setActiveScreen('home');
    setEditingId(null);
    setMessage(null);
  };

  const resetAllDemoData = () => {
    setNotesStore(INITIAL_NOTES);
    setCurrentUser(INITIAL_USERS[0]);
    setActiveScreen('notes');
    setMessage(null);
    setEditingId(null);
  };

  return (
    <div id="flutter-simulator-container" className="flex flex-col items-center w-full">
      {/* Simulation Controls Top Bar */}
      <div className="w-full max-w-md mb-4 bg-indigo-950 text-indigo-100 rounded-xl p-3 text-xs flex flex-wrap items-center justify-between gap-2 shadow-sm border border-indigo-900/50">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold text-white">Regra Firestore Ativa:</span>
          <span className="font-mono text-[11px] bg-indigo-900/80 px-2 py-0.5 rounded text-emerald-300">
            {currentUser ? `auth.uid == "${currentUser.uid}"` : 'Não autenticado'}
          </span>
        </div>

        {/* Quick User Switcher to demonstrate rule isolation */}
        <div className="flex items-center gap-1.5 ml-auto">
          <span className="text-indigo-300 text-[11px]">Alternar Usuário:</span>
          {INITIAL_USERS.map((u) => (
            <button
              key={u.uid}
              id={`switch-user-${u.uid}`}
              onClick={() => {
                setCurrentUser(u);
                setEditingId(null);
                setMessage(null);
              }}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                currentUser?.uid === u.uid
                  ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-white/20'
                  : 'bg-indigo-900/60 text-indigo-200 hover:bg-indigo-800'
              }`}
            >
              {u.displayName.split(' ')[0]}
            </button>
          ))}
          <button
            id="reset-demo-data-btn"
            onClick={resetAllDemoData}
            title="Restaurar dados de exemplo"
            className="p-1 rounded bg-indigo-900/60 hover:bg-indigo-800 text-indigo-300 hover:text-white"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Phone Frame */}
      <div className="w-full max-w-[430px] h-[780px] bg-slate-900 rounded-[38px] p-3 shadow-2xl ring-1 ring-slate-800 flex flex-col relative overflow-hidden">
        {/* Device Speaker & Camera Notch */}
        <div className="w-full flex items-center justify-between px-6 pt-1 pb-2 text-[11px] font-medium text-slate-400 select-none">
          <span>09:41</span>
          <div className="w-20 h-4 bg-black rounded-full mx-auto -mt-1 shadow-inner"></div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px]">5G</span>
            <div className="w-4 h-2 border border-slate-400 rounded-xs p-0.5">
              <div className="w-full h-full bg-slate-400 rounded-2xs"></div>
            </div>
          </div>
        </div>

        {/* Screen Content Container (Flutter Material Viewport) */}
        <div className="relative flex-1 bg-white text-slate-900 rounded-[26px] overflow-hidden flex flex-col shadow-inner select-none font-sans">
          {/* AUTH GATE ROUTING */}
          {!currentUser ? (
            /* LOGIN SCREEN (lib/login.dart) */
            <div className="flex-1 flex flex-col bg-slate-50">
              {/* Flutter AppBar */}
              <div className="bg-indigo-600 text-white h-14 px-4 flex items-center shadow-md">
                <span className="text-lg font-medium tracking-wide">Login</span>
              </div>

              {/* Login Body */}
              <div className="flex-1 p-6 flex flex-col justify-center items-center">
                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4 text-indigo-600">
                  <UserIcon className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-semibold text-slate-800 mb-1">Firebase Auth</h2>
                <p className="text-xs text-slate-500 mb-6 text-center">
                  Faça login para sincronizar suas anotações com o Cloud Firestore
                </p>

                <form onSubmit={handleLogin} className="w-full space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">E-mail</label>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="aluno@ifes.edu.br"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Senha</label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                  </div>

                  {loginError && (
                    <div className="text-xs text-red-600 bg-red-50 p-2 rounded border border-red-100">
                      {loginError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-full text-sm shadow-md transition-colors"
                  >
                    Entrar
                  </button>

                  <div className="pt-2 text-center">
                    <span className="text-xs text-slate-400">Ou entre rapidamente com:</span>
                    <div className="flex gap-2 mt-2 justify-center">
                      <button
                        type="button"
                        onClick={() => {
                          setLoginEmail('aluno@ifes.edu.br');
                          setLoginPassword('123456');
                          setCurrentUser(INITIAL_USERS[0]);
                          setActiveScreen('notes');
                        }}
                        className="text-xs px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-200 hover:bg-indigo-100"
                      >
                        Aluno IFES
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLoginEmail('colega@ifes.edu.br');
                          setLoginPassword('123456');
                          setCurrentUser(INITIAL_USERS[1]);
                          setActiveScreen('notes');
                        }}
                        className="text-xs px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-200 hover:bg-indigo-100"
                      >
                        Colega
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          ) : activeScreen === 'home' ? (
            /* HOME PAGE (lib/main.dart HomePage) */
            <div className="flex-1 flex flex-col bg-slate-50 relative">
              {/* Flutter AppBar */}
              <div className="bg-indigo-600 text-white h-14 px-4 flex items-center justify-between shadow-md z-10">
                <div className="flex items-center gap-3">
                  <button
                    id="drawer-toggle-btn"
                    onClick={() => setIsDrawerOpen(true)}
                    className="p-1.5 hover:bg-indigo-700 rounded-full transition-colors"
                    aria-label="Abrir Menu"
                  >
                    <Menu className="w-6 h-6" />
                  </button>
                  <span className="text-lg font-medium tracking-wide">Home</span>
                </div>
              </div>

              {/* WelcomeMessage Widget (lib/welcome.dart) */}
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-4 shadow-sm">
                  <StickyNote className="w-10 h-10" />
                </div>
                <h2 className="text-xl font-bold text-slate-800 mb-2">
                  Bem-vindo, {currentUser.displayName}!
                </h2>
                <p className="text-sm text-slate-600 max-w-xs mb-6">
                  Abra o menu lateral (Drawer) no canto superior esquerdo para acessar suas{' '}
                  <span className="font-semibold text-indigo-700">Anotações</span> em tempo real com o
                  Cloud Firestore.
                </p>

                <button
                  id="go-to-notes-btn"
                  onClick={() => setActiveScreen('notes')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-full shadow-md transition-all active:scale-95"
                >
                  <StickyNote className="w-4 h-4" />
                  Ir para Anotações
                </button>
              </div>
            </div>
          ) : (
            /* NOTES PAGE (lib/notes.dart NotesPage) */
            <div className="flex-1 flex flex-col bg-white overflow-hidden">
              {/* Flutter AppBar with Back Button */}
              <div className="bg-indigo-600 text-white h-14 px-3 flex items-center justify-between shadow-md shrink-0">
                <div className="flex items-center gap-2">
                  <button
                    id="back-to-home-btn"
                    onClick={() => setActiveScreen('home')}
                    className="p-1.5 hover:bg-indigo-700 rounded-full transition-colors"
                    aria-label="Voltar"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <span className="text-lg font-medium tracking-wide">Notas</span>
                </div>
                <div className="flex items-center gap-1 text-[11px] bg-indigo-700 px-2.5 py-1 rounded-full text-indigo-100">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Stream Live</span>
                </div>
              </div>

              {/* Notes Body (ConstrainedBox maxWidth 460) */}
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Add Note Section */}
                <div className="p-4 border-b border-slate-100 shrink-0 bg-slate-50/50">
                  <div className="space-y-3">
                    <div className="relative">
                      <label className="block text-[11px] font-medium text-indigo-700 mb-1">
                        Descrição
                      </label>
                      <input
                        id="note-description-input"
                        type="text"
                        value={createInput}
                        onChange={(e) => setCreateInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAdd();
                        }}
                        placeholder="Digite o texto da sua nota..."
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 shadow-2xs"
                      />
                    </div>

                    <button
                      id="add-note-button"
                      onClick={handleAdd}
                      disabled={loading}
                      className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-sm font-medium rounded-full shadow-sm transition-all flex items-center justify-center gap-2 active:scale-98"
                    >
                      {loading ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          <span>Adicionar</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Feedback Message */}
                  {message && (
                    <div className="mt-2 text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-md border border-indigo-100 animate-fadeIn">
                      {message}
                    </div>
                  )}
                </div>

                {/* StreamBuilder Notes List */}
                <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                  {currentNotes.length === 0 ? (
                    <div className="h-48 flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                      <StickyNote className="w-8 h-8 stroke-[1.5] mb-2 text-slate-300" />
                      <p className="text-sm">Nenhuma nota cadastrada.</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Adicione sua primeira anotação acima!
                      </p>
                    </div>
                  ) : (
                    currentNotes.map((note) => {
                      const isEditing = editingId === note.id;

                      if (isEditing) {
                        /* INLINE EDIT MODE (Page 9 from PDF) */
                        return (
                          <div
                            key={note.id}
                            className="p-3 bg-indigo-50/70 border-y border-indigo-200 transition-all animate-fadeIn"
                          >
                            <div className="flex items-center gap-2">
                              <div className="flex-1">
                                <label className="block text-[10px] text-indigo-800 font-semibold mb-0.5">
                                  Editar descrição
                                </label>
                                <input
                                  ref={inlineInputRef}
                                  type="text"
                                  value={inlineInput}
                                  onChange={(e) => setInlineInput(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleCommitInlineEdit(note.id);
                                    if (e.key === 'Escape') handleCancelInlineEdit();
                                  }}
                                  className="w-full px-2.5 py-1.5 text-sm bg-white border border-indigo-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-600 shadow-2xs"
                                />
                              </div>
                              <button
                                id={`save-inline-btn-${note.id}`}
                                title="Salvar"
                                onClick={() => handleCommitInlineEdit(note.id)}
                                className="p-1.5 text-emerald-600 hover:bg-emerald-100 rounded-full transition-colors"
                              >
                                <CheckCircle2 className="w-5 h-5" />
                              </button>
                              <button
                                id={`cancel-inline-btn-${note.id}`}
                                title="Cancelar"
                                onClick={handleCancelInlineEdit}
                                className="p-1.5 text-slate-500 hover:bg-slate-200 rounded-full transition-colors"
                              >
                                <X className="w-5 h-5" />
                              </button>
                            </div>
                          </div>
                        );
                      }

                      /* LIST TILE VIEW (Page 10 from PDF) */
                      return (
                        <div
                          key={note.id}
                          className="px-4 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors group cursor-pointer"
                          onClick={() => handleStartInlineEdit(note)}
                        >
                          <div className="flex-1 pr-3">
                            <p className="text-sm font-normal text-slate-800 leading-snug">
                              {note.description}
                            </p>
                            <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400">
                              <span>
                                {new Date(note.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                              {note.updatedAt && (
                                <span className="text-indigo-500">• editado</span>
                              )}
                            </div>
                          </div>
                          <button
                            id={`delete-note-btn-${note.id}`}
                            title="Remover"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteConfirmDocId(note.id);
                            }}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* FLUTTER DRAWER OVERLAY (lib/main.dart Drawer) */}
          {isDrawerOpen && (
            <div className="absolute inset-0 z-30 flex">
              {/* Backdrop */}
              <div
                className="absolute inset-0 bg-black/40 backdrop-blur-2xs transition-opacity"
                onClick={() => setIsDrawerOpen(false)}
              />

              {/* Drawer Content */}
              <div className="relative w-4/5 max-w-[280px] bg-white h-full flex flex-col shadow-2xl z-40 animate-slideRight">
                {/* UserAccountsDrawerHeader */}
                <div className="bg-indigo-700 text-white p-5 pb-6">
                  <div className="w-14 h-14 rounded-full bg-indigo-500/80 border-2 border-white/50 flex items-center justify-center text-white mb-3 shadow-sm">
                    <UserIcon className="w-7 h-7" />
                  </div>
                  <div className="font-semibold text-base leading-tight">
                    {currentUser?.displayName || 'Usuário'}
                  </div>
                  <div className="text-xs text-indigo-200 mt-0.5 font-mono">
                    {currentUser?.email}
                  </div>
                </div>

                {/* Drawer ListTiles */}
                <div className="flex-1 py-2">
                  <button
                    id="drawer-notes-link"
                    onClick={() => {
                      setIsDrawerOpen(false);
                      setActiveScreen('notes');
                    }}
                    className={`w-full px-5 py-3.5 flex items-center gap-4 text-sm font-medium transition-colors ${
                      activeScreen === 'notes'
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <StickyNote className="w-5 h-5 text-indigo-600" />
                    <span>Anotações</span>
                  </button>

                  <div className="my-2 border-t border-slate-100" />

                  <button
                    id="drawer-logout-link"
                    onClick={handleSignOut}
                    className="w-full px-5 py-3.5 flex items-center gap-4 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Sair</span>
                  </button>
                </div>

                <div className="p-4 text-[10px] text-slate-400 border-t border-slate-100 text-center font-mono">
                  UID: {currentUser?.uid}
                </div>
              </div>
            </div>
          )}

          {/* FLUTTER ALERT DIALOG (lib/notes.dart _remove) */}
          {deleteConfirmDocId && (
            <div className="absolute inset-0 z-50 flex items-center justify-center p-5 bg-black/40 backdrop-blur-2xs animate-fadeIn">
              <div className="w-full max-w-xs bg-white rounded-3xl p-6 shadow-2xl border border-slate-100">
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Remover nota</h3>
                <p className="text-sm text-slate-600 mb-6">
                  Tem certeza que deseja remover esta nota?
                </p>

                <div className="flex justify-end gap-2">
                  <button
                    id="dialog-cancel-btn"
                    onClick={() => setDeleteConfirmDocId(null)}
                    className="px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50 rounded-full transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    id="dialog-confirm-remove-btn"
                    onClick={handleConfirmRemove}
                    className="px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-full transition-colors"
                  >
                    Remover
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Device Bottom Home Indicator */}
        <div className="w-full flex justify-center py-2">
          <div className="w-32 h-1 bg-slate-600 rounded-full"></div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
        <Smartphone className="w-3.5 h-3.5 text-indigo-600" />
        <span>Simulador interativo do aplicativo Flutter & Cloud Firestore</span>
      </div>
    </div>
  );
};
