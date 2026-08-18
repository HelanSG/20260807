import React, { useState } from 'react';
import { Terminal, Check, Copy, Sparkles, BookOpen, ExternalLink, Flame, Smartphone, Layers } from 'lucide-react';

interface FlutterFireGuideProps {
  onShowSnackBar?: (msg: string) => void;
}

export const FlutterFireGuide: React.FC<FlutterFireGuideProps> = ({ onShowSnackBar }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const steps = [
    {
      title: '1. Criar o Projeto Flutter',
      description: 'Crie uma nova aplicação Flutter com suporte a Android, iOS e Web.',
      command: 'flutter create --org com.example firebase_app\ncd firebase_app',
    },
    {
      title: '2. Instalar o FlutterFire CLI & Firebase Tools',
      description: 'Instale as ferramentas oficiais do Firebase para configuração automática das chaves de API e arquivos nativos.',
      command: 'npm install -g firebase-tools\nfirebase login\ndart pub global activate flutterfire_cli',
    },
    {
      title: '3. Configurar o Projeto Firebase',
      description: 'Vincule seu projeto Flutter ao Firebase. Isso gera automaticamente o arquivo `lib/firebase_options.dart`.',
      command: 'flutterfire configure --project=firebase-app-flutter',
    },
    {
      title: '4. Adicionar os Pacotes do FlutterFire',
      description: 'Adicione os plugins oficiais do Firebase ao seu `pubspec.yaml`.',
      command: 'flutter pub add firebase_core firebase_auth cloud_firestore firebase_storage provider',
    },
    {
      title: '5. Executar o Aplicativo Flutter',
      description: 'Inicie o app no emulador Android, simulador iOS ou navegador Web com Hot Reload.',
      command: 'flutter run -d chrome  # ou: flutter run -d android',
    },
  ];

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
    if (onShowSnackBar) {
      onShowSnackBar('Comando copiado para a área de transferência!');
    }
  };

  return (
    <div id="flutterfire-guide" className="flex flex-col h-full rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 overflow-y-auto p-5 shadow-xl space-y-6">
      {/* Header Banner */}
      <div className="flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-[#02569B]/30 via-slate-900 to-amber-500/20 border border-slate-800">
        <div className="w-12 h-12 rounded-2xl bg-[#02569B] flex items-center justify-center text-white flex-shrink-0 shadow-md">
          <Flame className="w-7 h-7 text-[#FFA000] fill-[#FFA000]" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            Guia Completo: Flutter com Firebase (FlutterFire)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Passo a passo oficial para compilar e rodar este projeto Flutter na sua máquina ou emulador.
          </p>
        </div>
      </div>

      {/* Steps List */}
      <div className="space-y-4">
        {steps.map((step, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2.5 transition-all hover:border-slate-700"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#02569B] text-white flex items-center justify-center text-[10px]">
                  {idx + 1}
                </span>
                {step.title}
              </h4>
            </div>

            <p className="text-xs text-slate-400">{step.description}</p>

            <div className="relative group">
              <pre className="p-3 rounded-xl bg-slate-950 text-emerald-400 font-mono text-xs overflow-x-auto border border-slate-800/80">
                {step.command}
              </pre>
              <button
                onClick={() => handleCopy(step.command, idx)}
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs flex items-center gap-1 transition-all"
                title="Copiar comando"
              >
                {copiedIndex === idx ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-[10px] text-emerald-400">Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span className="text-[10px]">Copiar</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Architecture Best Practices */}
      <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-3">
        <h4 className="text-xs font-bold text-slate-300 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#54C5F8]" />
          Dicas de Boas Práticas no Flutter com Firebase
        </h4>
        <ul className="text-xs text-slate-400 space-y-1.5 list-disc pl-4 leading-relaxed">
          <li>
            <strong>StreamBuilder vs FutureBuilder</strong>: Sempre prefira <code>StreamBuilder</code> com <code>collection.snapshots()</code> para manter os dados sincronizados em tempo real sem polling.
          </li>
          <li>
            <strong>withConverter&lt;T&gt;</strong>: Utilize o método <code>withConverter</code> do Firestore para mapear documentos diretamente em classes de modelo Dart fortemente tipadas.
          </li>
          <li>
            <strong>Regras de Segurança</strong>: Nunca publique em produção com regras abertas (<code>allow read, write: if true;</code>). Sempre restrinja o acesso com base no <code>request.auth.uid</code>.
          </li>
        </ul>
      </div>
    </div>
  );
};
