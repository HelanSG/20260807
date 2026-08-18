import React, { useState } from 'react';
import { WidgetTreeNode, AuthUser, TaskItem } from '../types';
import { Network, Activity, Cpu, Layers, ChevronRight, ChevronDown, CheckCircle, Info, Sparkles } from 'lucide-react';

interface FlutterDevToolsProps {
  user: AuthUser | null;
  tasks: TaskItem[];
  isDarkMode: boolean;
}

const sampleWidgetTree: WidgetTreeNode = {
  name: 'MaterialApp (FirebaseApp)',
  type: 'framework',
  properties: {
    title: '"FirebaseApp"',
    theme: 'ThemeData(useMaterial3: true, colorSchemeSeed: 0xFF02569B)',
    debugShowCheckedModeBanner: 'false',
  },
  children: [
    {
      name: 'MultiProvider',
      type: 'state',
      properties: {
        providers: '[AuthService, FirestoreService]',
      },
      children: [
        {
          name: 'ScaffoldMessenger',
          type: 'framework',
          properties: {
            snackBarTheme: 'SnackBarThemeData(behavior: floating)',
          },
          children: [
            {
              name: 'Scaffold',
              type: 'layout',
              properties: {
                backgroundColor: 'colorScheme.surface',
                resizeToAvoidBottomInset: 'true',
              },
              children: [
                {
                  name: 'AppBar (Material 3)',
                  type: 'widget',
                  properties: {
                    title: 'Text("Tarefas & Firestore")',
                    elevation: '0.0',
                    centerTitle: 'true',
                  },
                },
                {
                  name: 'StreamBuilder<List<TaskModel>>',
                  type: 'state',
                  properties: {
                    stream: 'FirestoreService.getTasksStream(userId)',
                    initialData: '[]',
                  },
                  children: [
                    {
                      name: 'ListView.separated',
                      type: 'layout',
                      properties: {
                        physics: 'BouncingScrollPhysics()',
                        padding: 'EdgeInsets.all(16.0)',
                        itemCount: 'tasks.length',
                      },
                      children: [
                        {
                          name: 'Dismissible (Swipe-to-delete)',
                          type: 'widget',
                          properties: {
                            key: 'ValueKey(task.id)',
                            background: 'Container(color: Colors.red)',
                          },
                        },
                        {
                          name: 'Card (TaskTile)',
                          type: 'widget',
                          properties: {
                            elevation: '1.0',
                            shape: 'RoundedRectangleBorder(borderRadius: 16)',
                          },
                        },
                      ],
                    },
                  ],
                },
                {
                  name: 'FloatingActionButton.extended',
                  type: 'widget',
                  properties: {
                    onPressed: '() => _showAddTaskSheet(context)',
                    icon: 'Icon(Icons.add)',
                    label: 'Text("Novo")',
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const FlutterDevTools: React.FC<FlutterDevToolsProps> = ({ user, tasks, isDarkMode }) => {
  const [selectedNode, setSelectedNode] = useState<WidgetTreeNode>(sampleWidgetTree);
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    'MaterialApp (FirebaseApp)': true,
    MultiProvider: true,
    ScaffoldMessenger: true,
    Scaffold: true,
    'StreamBuilder<List<TaskModel>>': true,
  });

  const toggleExpand = (name: string) => {
    setExpandedNodes((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const renderTree = (node: WidgetTreeNode, depth = 0) => {
    const isExpanded = expandedNodes[node.name] ?? false;
    const isSelected = selectedNode.name === node.name;
    const hasChildren = node.children && node.children.length > 0;

    return (
      <div key={node.name} className="select-none text-xs">
        <div
          onClick={() => setSelectedNode(node)}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          className={`flex items-center gap-1.5 py-1 px-2 rounded-lg cursor-pointer transition-all ${
            isSelected
              ? 'bg-[#02569B] text-white font-semibold'
              : isDarkMode
              ? 'hover:bg-slate-800 text-slate-300'
              : 'hover:bg-slate-100 text-slate-700'
          }`}
        >
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(node.name);
              }}
              className="p-0.5 hover:opacity-80"
            >
              {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          ) : (
            <span className="w-4" />
          )}

          <span
            className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
              node.type === 'framework'
                ? 'bg-purple-500/20 text-purple-400'
                : node.type === 'state'
                ? 'bg-amber-500/20 text-amber-400'
                : node.type === 'layout'
                ? 'bg-blue-500/20 text-blue-400'
                : 'bg-emerald-500/20 text-emerald-400'
            }`}
          >
            {node.type}
          </span>

          <span className="truncate font-mono">{node.name}</span>
        </div>

        {hasChildren && isExpanded && (
          <div>
            {node.children!.map((child) => renderTree(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div id="flutter-devtools" className="flex flex-col h-full rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden shadow-xl">
      {/* DevTools Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Network className="w-4 h-4 text-[#54C5F8]" />
          <h3 className="text-xs font-bold font-mono">Flutter DevTools (Widget Inspector)</h3>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-mono text-[11px] text-emerald-400">60.0 FPS</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-mono text-[11px] text-amber-400">Memory: 24.8 MB</span>
          </div>
        </div>
      </div>

      {/* Main DevTools Split Area */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800 overflow-hidden">
        {/* Left: Widget Tree */}
        <div className="p-3 overflow-y-auto flex flex-col">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 px-2 flex items-center justify-between">
            <span>Árvore de Widgets Flutter</span>
            <span className="text-[10px] text-[#54C5F8] font-mono">live inspector</span>
          </div>
          <div className="space-y-0.5 flex-1">{renderTree(sampleWidgetTree)}</div>
        </div>

        {/* Right: Widget Properties & Live State */}
        <div className="p-4 overflow-y-auto space-y-4 bg-slate-900/40">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Propriedades do Widget Selecionado
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="font-mono text-xs font-bold text-[#54C5F8]">
                {selectedNode.name}
              </div>
              <div className="space-y-1.5 pt-2 border-t border-slate-800 text-xs">
                {Object.entries(selectedNode.properties).map(([k, v]) => (
                  <div key={k} className="flex justify-between items-start font-mono text-[11px]">
                    <span className="text-slate-400">{k}:</span>
                    <span className="text-amber-300 font-medium text-right max-w-[200px] truncate">
                      {v}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Live State in Providers */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Estado Ativo no Provider / Riverpod
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">AuthService.currentUser:</span>
                <span className="text-emerald-400">{user ? user.email : 'null (Desconectado)'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Firestore.tasks.length:</span>
                <span className="text-emerald-400">{tasks.length} docs</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Firestore.status:</span>
                <span className="text-emerald-400">Synced (0 pending writes)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
