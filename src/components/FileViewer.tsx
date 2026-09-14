import React, { useState } from 'react';
import {
  FileCode,
  Copy,
  Check,
  Download,
  Shield,
  Code2
} from 'lucide-react';
import {
  NOTES_DART_CODE,
  MAIN_DART_CODE,
  FIRESTORE_RULES_CODE
} from '../data/assignmentData';

const WELCOME_DART_CODE = `import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';

class WelcomeMessage extends StatelessWidget {
  const WelcomeMessage({super.key});

  @override
  Widget build(BuildContext context) {
    final user = FirebaseAuth.instance.currentUser;
    return Padding(
      padding: const EdgeInsets.all(24.0),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Icon(
            Icons.cloud_done_rounded,
            size: 72,
            color: Colors.indigo,
          ),
          const SizedBox(height: 16),
          Text(
            'Bem-vindo, \${user?.displayName ?? user?.email ?? "Usuário"}!',
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                  fontWeight: FontWeight.bold,
                  color: Colors.indigo.shade900,
                ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 8),
          Text(
            'Abra o menu lateral (Drawer) para acessar suas Anotações sincronizadas em tempo real com o Cloud Firestore.',
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: Colors.black54,
                ),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }
}`;

const LOGIN_DART_CODE = `import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final emailController = TextEditingController();
  final passwordController = TextEditingController();
  bool loading = false;
  String? errorMessage;

  @override
  void dispose() {
    emailController.dispose();
    passwordController.dispose();
    super.dispose();
  }

  Future<void> _signIn() async {
    final email = emailController.text.trim();
    final password = passwordController.text.trim();

    if (email.isEmpty || password.isEmpty) {
      setState(() => errorMessage = 'Informe e-mail e senha.');
      return;
    }

    setState(() {
      loading = true;
      errorMessage = null;
    });

    try {
      await FirebaseAuth.instance.signInWithEmailAndPassword(
        email: email,
        password: password,
      );
    } on FirebaseAuthException catch (e) {
      setState(() => errorMessage = e.message ?? 'Erro ao autenticar.');
    } catch (e) {
      setState(() => errorMessage = 'Erro: $e');
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Login')),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 380),
          child: Padding(
            padding: const EdgeInsets.all(24.0),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Icon(Icons.lock_person_rounded, size: 64, color: Colors.indigo),
                const SizedBox(height: 24),
                TextField(
                  controller: emailController,
                  keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(
                    labelText: 'E-mail',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: passwordController,
                  obscureText: true,
                  decoration: const InputDecoration(
                    labelText: 'Senha',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 16),
                if (errorMessage != null)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: Text(errorMessage!, style: const TextStyle(color: Colors.red)),
                  ),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton(
                    onPressed: loading ? null : _signIn,
                    child: loading
                        ? const SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                          )
                        : const Text('Entrar'),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}`;

interface FileItem {
  name: string;
  path: string;
  type: 'rules' | 'dart';
  content: string;
}

const FILES: FileItem[] = [
  {
    name: 'notes.dart',
    path: 'lib/notes.dart',
    type: 'dart',
    content: NOTES_DART_CODE,
  },
  {
    name: 'main.dart',
    path: 'lib/main.dart',
    type: 'dart',
    content: MAIN_DART_CODE,
  },
  {
    name: 'firestore.rules',
    path: 'firestore.rules',
    type: 'rules',
    content: FIRESTORE_RULES_CODE,
  },
  {
    name: 'welcome.dart',
    path: 'lib/welcome.dart',
    type: 'dart',
    content: WELCOME_DART_CODE,
  },
  {
    name: 'login.dart',
    path: 'lib/login.dart',
    type: 'dart',
    content: LOGIN_DART_CODE,
  },
];

interface FileViewerProps {
  initialFilePath?: string;
}

export const FileViewer: React.FC<FileViewerProps> = ({ initialFilePath }) => {
  const [selectedPath, setSelectedPath] = useState<string>(
    initialFilePath || 'lib/notes.dart'
  );
  const [copied, setCopied] = useState(false);

  const currentFile =
    FILES.find((f) => f.path === selectedPath) || FILES[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([currentFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = currentFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const lines = currentFile.content.split('\n');

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-sm flex flex-col h-[740px]">
      {/* File Tabs Header */}
      <div className="bg-slate-950 px-3 pt-3 flex items-center gap-1 border-b border-slate-800 overflow-x-auto select-none">
        {FILES.map((file) => {
          const isActive = file.path === currentFile.path;
          return (
            <button
              key={file.path}
              id={`file-tab-${file.name.replace('.', '-')}`}
              onClick={() => setSelectedPath(file.path)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-t-lg text-xs font-mono transition-colors shrink-0 ${
                isActive
                  ? 'bg-slate-900 text-indigo-300 font-semibold border-t-2 border-indigo-500'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              {file.type === 'rules' ? (
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <FileCode className="w-3.5 h-3.5 text-indigo-400" />
              )}
              <span>{file.path}</span>
            </button>
          );
        })}
      </div>

      {/* Action Bar */}
      <div className="px-4 py-2 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-indigo-400" />
          <span className="font-mono text-slate-300">{currentFile.path}</span>
          <span className="text-[11px] text-slate-500">({lines.length} linhas)</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="download-file-btn"
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md font-sans text-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Baixar Arquivo</span>
          </button>
          <button
            id="copy-file-btn"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md font-sans text-xs font-medium transition-colors shadow-sm"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" />
                <span>Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar Código</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Editor Body */}
      <div className="flex-1 overflow-auto p-4 font-mono text-xs text-slate-200 leading-relaxed">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx} className="hover:bg-slate-800/40 leading-5">
                <td className="w-10 select-none text-right pr-4 text-slate-600 font-mono text-[11px]">
                  {idx + 1}
                </td>
                <td className="whitespace-pre pl-1 text-slate-300 font-mono">
                  {line}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
