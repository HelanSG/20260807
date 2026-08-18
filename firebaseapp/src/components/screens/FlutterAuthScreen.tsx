import React, { useState } from 'react';
import { AuthUser } from '../../types';
import { ShieldCheck, Mail, Lock, User, LogIn, LogOut, Key, Copy, Check, Chrome, Sparkles, UserPlus, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FlutterAuthScreenProps {
  user: AuthUser | null;
  onLogin: (email: string, name?: string) => void;
  onLogout: () => void;
  onShowSnackBar: (message: string) => void;
  isDarkMode: boolean;
}

export const FlutterAuthScreen: React.FC<FlutterAuthScreenProps> = ({
  user,
  onLogin,
  onLogout,
  onShowSnackBar,
  isDarkMode,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [copiedUid, setCopiedUid] = useState(false);
  const [showTokenModal, setShowTokenModal] = useState(false);

  const handleEmailAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    const name = authMode === 'register' ? displayName || email.split('@')[0] : 'Usuário Flutter';
    onLogin(email, name);
    onShowSnackBar(`FirebaseAuth: Autenticado como ${email}`);
    confetti({ particleCount: 50, spread: 70, origin: { y: 0.7 } });
  };

  const handleGoogleSignIn = () => {
    onLogin('google.user@gmail.com', 'Google Flutter User');
    onShowSnackBar('FirebaseAuth: Login com Google concluído com sucesso!');
    confetti({ particleCount: 50, spread: 70, origin: { y: 0.7 } });
  };

  const handleAnonymousSignIn = () => {
    onLogin(`anon_${Math.random().toString(36).substring(2, 6)}@firebase.guest`, 'Visitante Anônimo');
    onShowSnackBar('FirebaseAuth: Autenticado anonimamente (Guest Mode)');
  };

  const handleCopyUid = (uid: string) => {
    navigator.clipboard.writeText(uid);
    setCopiedUid(true);
    setTimeout(() => setCopiedUid(false), 2000);
    onShowSnackBar('UID do Firebase copiado para a área de transferência!');
  };

  return (
    <div id="flutter-auth-screen" className="flex flex-col h-full overflow-y-auto p-4 pb-20">
      {user ? (
        /* Logged In User Profile View */
        <div className="space-y-4 animate-in fade-in">
          {/* User Card */}
          <div className={`p-5 rounded-3xl border shadow-sm ${isDarkMode ? 'bg-slate-800/90 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center gap-3.5 mb-4">
              <div className="relative">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName}
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-[#02569B]"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-[#02569B] flex items-center justify-center text-white text-lg font-bold">
                    {user.displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 p-1 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-800" title="Online" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold truncate text-slate-800 dark:text-slate-100">
                    {user.displayName}
                  </h3>
                  {user.emailVerified && (
                    <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" title="E-mail Verificado" />
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-medium rounded-full bg-[#02569B]/10 text-[#02569B] dark:text-[#54C5F8]">
                  Provedor: {user.provider.toUpperCase()}
                </span>
              </div>
            </div>

            {/* User Details & UID */}
            <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-700/60 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Firebase UID:</span>
                <button
                  onClick={() => handleCopyUid(user.uid)}
                  className={`flex items-center gap-1 font-mono text-[11px] px-2 py-1 rounded-lg border transition-all ${
                    copiedUid
                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                      : isDarkMode
                      ? 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {copiedUid ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span className="truncate max-w-[140px]">{user.uid}</span>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Criado em:</span>
                <span className="text-slate-700 dark:text-slate-300">
                  {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Status do Token:</span>
                <span className="px-2 py-0.5 text-[10px] font-medium rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  JWT Ativo (60 min)
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60">
              <button
                onClick={() => setShowTokenModal(true)}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  isDarkMode
                    ? 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-700'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Key className="w-3.5 h-3.5 text-[#FFA000]" />
                Ver ID Token
              </button>

              <button
                onClick={() => {
                  onLogout();
                  onShowSnackBar('FirebaseAuth: Sessão encerrada (Sign Out)');
                }}
                className="py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                Desconectar
              </button>
            </div>
          </div>

          {/* Firebase Stream Visualizer */}
          <div className={`p-4 rounded-2xl border text-xs ${isDarkMode ? 'bg-slate-900/60 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
            <div className="flex items-center gap-2 mb-2 font-semibold text-[#02569B] dark:text-[#54C5F8]">
              <Flame className="w-4 h-4 text-[#FFA000]" />
              StreamBuilder&lt;User?&gt; Ativo
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              O Flutter está escutando <code>FirebaseAuth.instance.authStateChanges()</code>. Qualquer alteração de sessão atualiza os widgets instantaneamente sem recarregar a tela.
            </p>
          </div>
        </div>
      ) : (
        /* Sign In / Register Form */
        <div className="space-y-4 animate-in fade-in">
          {/* Header Banner */}
          <div className="text-center py-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#02569B] to-[#FFA000] flex items-center justify-center text-white mx-auto mb-2 shadow-md shadow-[#02569B]/20">
              <Flame className="w-7 h-7 text-white fill-white" />
            </div>
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Firebase Authentication
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Autenticação segura para aplicativos Flutter
            </p>
          </div>

          {/* Mode Switcher */}
          <div className={`p-1 rounded-xl flex border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
            <button
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                authMode === 'login'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Entrar
            </button>
            <button
              onClick={() => setAuthMode('register')}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                authMode === 'register'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Cadastrar
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleEmailAuth} className="space-y-3">
            {authMode === 'register' && (
              <div>
                <label className="block text-[11px] font-semibold mb-1 text-slate-600 dark:text-slate-400">
                  Nome Completo
                </label>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}>
                  <User className="w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Seu nome"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-transparent outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600 dark:text-slate-400">
                E-mail
              </label>
              <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}>
                <Mail className="w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="exemplo@flutter.dev"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600 dark:text-slate-400">
                Senha
              </label>
              <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}>
                <Lock className="w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#02569B] hover:bg-[#0175C2] text-white text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all mt-2"
            >
              {authMode === 'login' ? (
                <>
                  <LogIn className="w-4 h-4" />
                  Entrar com E-mail
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Criar Conta Firebase
                </>
              )}
            </button>
          </form>

          {/* Social Logins */}
          <div className="space-y-2 pt-2">
            <div className="relative flex items-center justify-center my-2">
              <div className="absolute inset-0 border-t border-slate-200 dark:border-slate-800" />
              <span className={`relative px-3 text-[10px] uppercase font-medium ${isDarkMode ? 'bg-slate-900 text-slate-500' : 'bg-slate-100 text-slate-400'}`}>
                Ou continue com
              </span>
            </div>

            <button
              onClick={handleGoogleSignIn}
              className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                isDarkMode
                  ? 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs'
              }`}
            >
              <Chrome className="w-4 h-4 text-[#4285F4]" />
              Continuar com Google
            </button>

            <button
              onClick={handleAnonymousSignIn}
              className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                isDarkMode
                  ? 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Entrar como Convidado (Anônimo)
            </button>
          </div>
        </div>
      )}

      {/* ID Token Modal */}
      {showTokenModal && user && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className={`w-full max-w-sm rounded-3xl p-5 border shadow-2xl ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'}`}>
            <h3 className="text-sm font-bold flex items-center gap-2 mb-2">
              <Key className="w-4 h-4 text-[#FFA000]" />
              Firebase ID Token (JWT Payload)
            </h3>
            <p className="text-xs text-slate-400 mb-3">
              Obtido com <code>await user.getIdToken()</code>
            </p>

            <pre className="p-3 rounded-xl bg-slate-950 text-emerald-400 text-[10px] font-mono overflow-x-auto leading-relaxed border border-slate-800">
{JSON.stringify(
  {
    iss: `https://securetoken.google.com/firebase-app-flutter`,
    aud: `firebase-app-flutter`,
    auth_time: Math.floor(Date.now() / 1000) - 300,
    user_id: user.uid,
    sub: user.uid,
    email: user.email,
    email_verified: user.emailVerified,
    firebase: {
      identities: { email: [user.email] },
      sign_in_provider: user.provider,
    },
  },
  null,
  2
)}
            </pre>

            <button
              onClick={() => setShowTokenModal(false)}
              className="w-full mt-4 py-2 rounded-xl bg-[#02569B] text-white text-xs font-semibold hover:bg-[#0175C2] transition-all"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
