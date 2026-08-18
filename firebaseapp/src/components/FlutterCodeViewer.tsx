import React, { useState } from 'react';
import { dartCodeSnippets, DartCodeFile } from '../data/dartCodeSnippets';
import { Code2, Copy, Check, FileCode, Download, ExternalLink, Sparkles } from 'lucide-react';

interface FlutterCodeViewerProps {
  onShowNotification?: (msg: string) => void;
}

export const FlutterCodeViewer: React.FC<FlutterCodeViewerProps> = ({ onShowNotification }) => {
  const [selectedFileId, setSelectedFileId] = useState<string>('main');
  const [copied, setCopied] = useState(false);

  const currentFile = dartCodeSnippets.find((f) => f.id === selectedFileId) || dartCodeSnippets[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    if (onShowNotification) {
      onShowNotification(`Código de "${currentFile.name}" copiado com sucesso!`);
    }
  };

  const handleDownloadFile = () => {
    const blob = new Blob([currentFile.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = currentFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div id="flutter-code-viewer" className="flex flex-col h-full bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
      {/* File Tabs Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 overflow-x-auto">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {dartCodeSnippets.map((file) => (
            <button
              key={file.id}
              onClick={() => setSelectedFileId(file.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono transition-all whitespace-nowrap ${
                selectedFileId === file.id
                  ? 'bg-[#02569B] text-white font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>{file.name}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 pl-3 flex-shrink-0">
          <button
            onClick={handleCopy}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              copied
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copiado!' : 'Copiar'}</span>
          </button>

          <button
            onClick={handleDownloadFile}
            title="Baixar arquivo .dart"
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Path & Description Banner */}
      <div className="px-4 py-2 bg-slate-900/60 border-b border-slate-800/60 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="text-slate-500 font-mono">Caminho:</span>
          <span className="font-mono text-[#54C5F8]">{currentFile.path}</span>
        </div>
        <span className="text-slate-400 text-[11px] truncate max-w-md hidden sm:inline">
          {currentFile.description}
        </span>
      </div>

      {/* Code Viewer Body */}
      <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed bg-[#0b0f19]">
        <pre className="text-slate-200">
          <code>
            {currentFile.code.split('\n').map((line, index) => (
              <div key={index} className="table-row hover:bg-slate-900/50 py-0.5">
                <span className="table-cell pr-4 text-right select-none text-slate-600 w-8 text-[11px]">
                  {index + 1}
                </span>
                <span className="table-cell whitespace-pre font-mono">
                  {formatDartSyntax(line)}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>

      {/* Footer Info */}
      <div className="px-4 py-2 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Flutter 3.29 & Dart 3.x Null-Safety</span>
        </div>
        <span>{currentFile.code.split('\n').length} linhas</span>
      </div>
    </div>
  );
};

// Simple syntax styler for clean readable Dart code
function formatDartSyntax(line: string) {
  if (line.trim().startsWith('//') || line.trim().startsWith('#')) {
    return <span className="text-slate-500 italic">{line}</span>;
  }
  if (line.includes('import ') || line.includes('package:')) {
    return <span className="text-amber-300">{line}</span>;
  }
  if (line.includes('class ') || line.includes('extends ') || line.includes('implements ')) {
    return <span className="text-[#54C5F8] font-semibold">{line}</span>;
  }
  if (line.includes('Future<') || line.includes('Stream<') || line.includes('Widget ') || line.includes('void ')) {
    return <span className="text-emerald-400">{line}</span>;
  }
  if (line.includes('@override')) {
    return <span className="text-purple-400">{line}</span>;
  }
  return <span>{line}</span>;
}
