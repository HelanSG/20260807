import React, { useState } from 'react';
import {
  CheckCircle,
  Copy,
  ExternalLink,
  FileCode,
  Terminal,
  Shield,
  GitBranch,
  Send,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { ASSIGNMENT_STEPS } from '../data/assignmentData';

interface StepsGuideProps {
  onSelectStepFile?: (filePath: string) => void;
}

export const StepsGuide: React.FC<StepsGuideProps> = ({ onSelectStepFile }) => {
  const [completedSteps, setCompletedSteps] = useState<number[]>([1, 2, 3, 4, 5, 6, 7]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [expandedStep, setExpandedStep] = useState<number | null>(1);

  const toggleStep = (num: number) => {
    setCompletedSteps((prev) =>
      prev.includes(num) ? prev.filter((s) => s !== num) : [...prev, num]
    );
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'rules':
        return <Shield className="w-4 h-4 text-emerald-600" />;
      case 'git':
        return <GitBranch className="w-4 h-4 text-blue-600" />;
      case 'dart_code':
        return <FileCode className="w-4 h-4 text-indigo-600" />;
      case 'submission':
        return <Send className="w-4 h-4 text-purple-600" />;
      default:
        return <Terminal className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Overview Card */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Roteiro Prático: Aplicações Real Time
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Serviços para sincronização • UNAC / IFES • Atividade Semana 5
            </p>
          </div>
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-full border border-emerald-200 text-xs font-medium">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>{completedSteps.length} de 7 requisitos cumpridos</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
          <div
            className="bg-indigo-600 h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${(completedSteps.length / 7) * 100}%` }}
          />
        </div>
      </div>

      {/* Steps List */}
      <div className="space-y-3">
        {ASSIGNMENT_STEPS.map((step) => {
          const isDone = completedSteps.includes(step.number);
          const isExpanded = expandedStep === step.number;

          return (
            <div
              key={step.number}
              className={`bg-white rounded-xl border transition-all duration-200 shadow-2xs ${
                isDone ? 'border-slate-200' : 'border-amber-200 bg-amber-50/20'
              }`}
            >
              {/* Step Header */}
              <div
                className="p-4 flex items-start gap-3 cursor-pointer select-none"
                onClick={() => setExpandedStep(isExpanded ? null : step.number)}
              >
                {/* Completion Toggle */}
                <button
                  id={`toggle-step-${step.number}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleStep(step.number);
                  }}
                  className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                    isDone
                      ? 'bg-emerald-600 text-white'
                      : 'border-2 border-slate-300 hover:border-indigo-600'
                  }`}
                >
                  {isDone && <Check className="w-3.5 h-3.5" />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                      Passo {step.number}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                      {getStepIcon(step.type)}
                      <span>{step.title}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <button
                  type="button"
                  className="text-slate-400 hover:text-slate-600 p-1"
                  aria-label="Expandir ou recolher"
                >
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Step Expanded Content */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-100 text-xs text-slate-700 space-y-3">
                  {/* Notes bullets */}
                  {step.notes && step.notes.length > 0 && (
                    <ul className="space-y-1.5 list-disc list-inside text-slate-600 bg-slate-50/80 p-3 rounded-lg border border-slate-100">
                      {step.notes.map((note, i) => (
                        <li key={i} className="leading-normal">
                          {note}
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Command or Code Box */}
                  {(step.command || step.codeSnippet) && (
                    <div className="relative group rounded-lg overflow-hidden border border-slate-800 bg-slate-950 font-mono text-[11px] text-slate-200">
                      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[10px] text-slate-400">
                        <span>{step.filePath || 'Terminal / Git'}</span>
                        <div className="flex items-center gap-2">
                          {step.filePath && onSelectStepFile && (
                            <button
                              id={`open-file-btn-${step.number}`}
                              type="button"
                              onClick={() => onSelectStepFile(step.filePath!)}
                              className="text-indigo-400 hover:text-indigo-300 underline font-sans flex items-center gap-1"
                            >
                              <span>Ver no editor</span>
                            </button>
                          )}
                          <button
                            id={`copy-step-btn-${step.number}`}
                            type="button"
                            onClick={() =>
                              copyToClipboard(
                                step.command || step.codeSnippet || '',
                                step.number
                              )
                            }
                            className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                          >
                            {copiedIndex === step.number ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span className="text-emerald-400">Copiado!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copiar</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                      <pre className="p-3 overflow-x-auto max-h-48 leading-relaxed whitespace-pre font-mono">
                        {step.command || step.codeSnippet}
                      </pre>
                    </div>
                  )}

                  {/* Step 7 External Link */}
                  {step.number === 7 && (
                    <div className="flex items-center justify-between bg-indigo-50 border border-indigo-100 p-3 rounded-lg">
                      <div className="text-xs text-indigo-900">
                        <span className="font-semibold">Link de envio do professor:</span>
                        <div className="font-mono text-[11px] text-indigo-700 break-all mt-0.5">
                          https://github.com/walberbeltrame/FirebaseApp/tree/semana5
                        </div>
                      </div>
                      <a
                        href="https://github.com/walberbeltrame/FirebaseApp/tree/semana5"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-medium shrink-0 ml-2"
                      >
                        <span>Abrir</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
