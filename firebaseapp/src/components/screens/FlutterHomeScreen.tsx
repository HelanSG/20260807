import React, { useState } from 'react';
import { TaskItem, AuthUser } from '../../types';
import { Plus, CheckCircle2, Circle, Trash2, Search, Filter, Sparkles, RefreshCw, Layers, Tag, Calendar } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FlutterHomeScreenProps {
  tasks: TaskItem[];
  user: AuthUser | null;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onAddTask: (task: Omit<TaskItem, 'id' | 'createdAt'>) => void;
  onShowSnackBar: (message: string, actionLabel?: string) => void;
  isDarkMode: boolean;
}

export const FlutterHomeScreen: React.FC<FlutterHomeScreenProps> = ({
  tasks,
  user,
  onToggleTask,
  onDeleteTask,
  onAddTask,
  onShowSnackBar,
  isDarkMode,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // New task form state
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState<TaskItem['category']>('Flutter');
  const [newPriority, setNewPriority] = useState<TaskItem['priority']>('media');

  const categories = ['todos', 'Flutter', 'Firebase', 'Backend', 'Design'];

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'todos' || task.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const completedCount = tasks.filter((t) => t.completed).length;

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      onShowSnackBar('Firestore Stream: Coleção de tarefas sincronizada em tempo real!');
    }, 600);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddTask({
      title: newTitle.trim(),
      description: newDescription.trim() || 'Sem descrição adicional',
      category: newCategory,
      priority: newPriority,
      completed: false,
      userId: user?.uid || 'anonymous',
    });

    setNewTitle('');
    setNewDescription('');
    setIsAddModalOpen(false);
    onShowSnackBar('Documento adicionado no Firestore com sucesso!');
    confetti({ particleCount: 40, spread: 60, origin: { y: 0.8 } });
  };

  const getPriorityBadge = (priority: TaskItem['priority']) => {
    switch (priority) {
      case 'alta':
        return <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">Alta</span>;
      case 'media':
        return <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">Média</span>;
      case 'baixa':
        return <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">Baixa</span>;
    }
  };

  const getCategoryColor = (cat: TaskItem['category']) => {
    switch (cat) {
      case 'Flutter':
        return 'bg-[#02569B]/10 text-[#02569B] dark:text-[#54C5F8] border-[#02569B]/30';
      case 'Firebase':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
      case 'Backend':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30';
      case 'Design':
        return 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/30';
    }
  };

  return (
    <div id="flutter-home-screen" className="flex flex-col h-full overflow-hidden relative">
      {/* Search & Category Filter Header */}
      <div className={`p-4 border-b ${isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
        <div className="flex items-center gap-2 mb-3">
          <div className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-xl text-xs border ${isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-800'}`}>
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar tarefas no Firestore..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent outline-none placeholder-slate-400 text-xs"
            />
          </div>
          <button
            onClick={handleRefresh}
            title="Recarregar Stream"
            className={`p-2 rounded-xl border transition-all ${isRefreshing ? 'animate-spin' : ''} ${isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'}`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-full whitespace-nowrap text-[11px] font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-[#02569B] text-white shadow-sm'
                  : isDarkMode
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat === 'todos' ? 'Todos' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Progress & Stream Stats Bar */}
      <div className={`px-4 py-2 text-[11px] flex items-center justify-between border-b ${isDarkMode ? 'bg-slate-900/50 border-slate-800 text-slate-400' : 'bg-slate-100/70 border-slate-200 text-slate-500'}`}>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>StreamBuilder: <strong>{tasks.length}</strong> documentos</span>
        </div>
        <div className="flex items-center gap-1">
          <span>{completedCount}/{tasks.length} concluídas</span>
          <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden ml-1">
            <div
              className="h-full bg-[#02569B] rounded-full transition-all duration-300"
              style={{ width: `${tasks.length ? (completedCount / tasks.length) * 100 : 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5 pb-20">
        {filteredTasks.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-center p-6 text-slate-400">
            <Layers className="w-10 h-10 mb-2 opacity-40 text-[#02569B]" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Nenhum documento encontrado</p>
            <p className="text-xs text-slate-400 mt-1">Adicione uma nova tarefa ou altere o filtro de categoria.</p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`group p-3.5 rounded-2xl border transition-all duration-200 ${
                task.completed
                  ? isDarkMode
                    ? 'bg-slate-900/40 border-slate-800/80 opacity-70'
                    : 'bg-slate-50 border-slate-200/80 opacity-75'
                  : isDarkMode
                  ? 'bg-slate-800/90 border-slate-700/80 shadow-sm hover:border-[#02569B]/50'
                  : 'bg-white border-slate-200/90 shadow-sm hover:border-[#02569B]/50'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  onClick={() => {
                    onToggleTask(task.id);
                    onShowSnackBar(
                      task.completed ? 'Tarefa marcada como pendente' : 'Tarefa concluída com sucesso!'
                    );
                  }}
                  className="mt-0.5 text-slate-400 hover:text-[#02569B] transition-colors"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-500/20" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 hover:text-[#02569B]" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={`px-2 py-0.5 text-[10px] font-medium rounded-md border ${getCategoryColor(task.category)}`}>
                      {task.category}
                    </span>
                    {getPriorityBadge(task.priority)}
                  </div>
                  <h4
                    className={`text-xs font-semibold leading-snug break-words ${
                      task.completed
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : isDarkMode
                        ? 'text-slate-100'
                        : 'text-slate-800'
                    }`}
                  >
                    {task.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {task.description}
                  </p>
                </div>

                <button
                  onClick={() => {
                    onDeleteTask(task.id);
                    onShowSnackBar('Documento excluído do Firestore');
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-500 transition-all rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  title="Excluir documento"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Flutter Floating Action Button (FAB) */}
      <button
        id="flutter-fab-add"
        onClick={() => setIsAddModalOpen(true)}
        className="absolute right-4 bottom-4 p-3.5 rounded-2xl bg-[#02569B] hover:bg-[#0175C2] text-white shadow-lg shadow-[#02569B]/30 hover:scale-105 active:scale-95 transition-all flex items-center justify-center z-10"
        title="Novo Documento Firestore"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Flutter Material 3 Bottom Sheet / Add Modal */}
      {isAddModalOpen && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-end justify-center z-30 animate-in fade-in">
          <div className={`w-full max-h-[85%] rounded-t-3xl p-5 border-t shadow-2xl flex flex-col overflow-y-auto ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'}`}>
            <div className="w-12 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4" />
            
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FFA000]" />
                Novo Documento Firestore
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                Cancelar
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-400">
                  Título da Tarefa / Recurso
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Integrar Push Notifications com FCM"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl text-xs border outline-none focus:border-[#02569B] ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-400">
                  Descrição detalhada
                </label>
                <textarea
                  rows={2}
                  placeholder="Instruções ou detalhes técnicos do documento..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl text-xs border outline-none focus:border-[#02569B] ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-400">
                    Categoria
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as TaskItem['category'])}
                    className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                  >
                    <option value="Flutter">Flutter</option>
                    <option value="Firebase">Firebase</option>
                    <option value="Backend">Backend</option>
                    <option value="Design">Design</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1 text-slate-600 dark:text-slate-400">
                    Prioridade
                  </label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as TaskItem['priority'])}
                    className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}
                  >
                    <option value="baixa">Baixa</option>
                    <option value="media">Média</option>
                    <option value="alta">Alta</option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#02569B] hover:bg-[#0175C2] text-white text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Salvar no Firestore (addDoc)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
