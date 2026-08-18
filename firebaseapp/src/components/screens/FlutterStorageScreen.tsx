import React, { useState } from 'react';
import { StorageFile, AuthUser } from '../../types';
import { HardDrive, UploadCloud, FileText, Image as ImageIcon, Trash2, Copy, Check, ExternalLink, Eye, X, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FlutterStorageScreenProps {
  files: StorageFile[];
  user: AuthUser | null;
  onUploadFile: (file: Omit<StorageFile, 'id' | 'uploadedAt'>) => void;
  onDeleteFile: (id: string) => void;
  onShowSnackBar: (message: string) => void;
  isDarkMode: boolean;
}

export const FlutterStorageScreen: React.FC<FlutterStorageScreenProps> = ({
  files,
  user,
  onUploadFile,
  onDeleteFile,
  onShowSnackBar,
  isDarkMode,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sampleImages = [
    { name: 'flutter_logo_m3.png', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80', size: 184320, type: 'image/png' },
    { name: 'firebase_dashboard.jpg', url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80', size: 450560, type: 'image/jpeg' },
    { name: 'profile_avatar_2026.png', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80', size: 312000, type: 'image/png' },
  ];

  const handleSimulateUpload = (sampleIndex = 0) => {
    const sample = sampleImages[sampleIndex % sampleImages.length];
    setIsUploading(true);
    setUploadProgress(10);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          setTimeout(() => {
            setIsUploading(false);
            setUploadProgress(0);
            const uid = user?.uid || 'guest';
            onUploadFile({
              name: `${Date.now()}_${sample.name}`,
              size: sample.size,
              type: sample.type,
              downloadUrl: sample.url,
              path: `users/${uid}/uploads/${sample.name}`,
              userId: uid,
            });
            onShowSnackBar(`FirebaseStorage: Upload concluído (${sample.name})`);
            confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
          }, 300);
          return 100;
        }
        return prev + 25;
      });
    }, 150);
  };

  const handleCopyUrl = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    onShowSnackBar('Download URL copiada para a área de transferência!');
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  return (
    <div id="flutter-storage-screen" className="flex flex-col h-full overflow-y-auto p-4 pb-20">
      {/* Storage Bucket Info */}
      <div className={`p-4 rounded-2xl border mb-4 ${isDarkMode ? 'bg-slate-900/70 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
        <div className="flex items-center gap-2 mb-1 text-xs font-bold text-[#02569B] dark:text-[#54C5F8]">
          <HardDrive className="w-4 h-4 text-[#FFA000]" />
          gs://firebase-app-flutter.appspot.com
        </div>
        <p className="text-[11px] text-slate-400">
          Armazenamento de arquivos, fotos de perfil e documentos em nuvem do Firebase.
        </p>
      </div>

      {/* Upload Box */}
      <div
        className={`p-5 rounded-3xl border-2 border-dashed text-center transition-all ${
          isDarkMode
            ? 'bg-slate-800/50 border-slate-700 hover:border-[#02569B]'
            : 'bg-white border-slate-200 hover:border-[#02569B]'
        }`}
      >
        <UploadCloud className="w-9 h-9 mx-auto text-[#02569B] mb-2" />
        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">
          Upload via FirebaseStorage.instance.ref()
        </h4>
        <p className="text-[11px] text-slate-400 mt-0.5 mb-3">
          Simule o envio de imagens com barra de progresso reativa
        </p>

        {isUploading ? (
          <div className="space-y-2 max-w-xs mx-auto">
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>Enviando bytes...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#02569B] to-[#FFA000] transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => handleSimulateUpload(0)}
              className="px-3 py-1.5 rounded-xl bg-[#02569B] hover:bg-[#0175C2] text-white text-xs font-semibold shadow-xs transition-all flex items-center gap-1.5"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Enviar Foto
            </button>
            <button
              onClick={() => handleSimulateUpload(1)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Enviar Documento
            </button>
          </div>
        )}
      </div>

      {/* Uploaded Files Section */}
      <div className="mt-5">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Arquivos no Bucket ({files.length})
          </h4>
        </div>

        <div className="space-y-2">
          {files.map((file) => (
            <div
              key={file.id}
              className={`p-3 rounded-2xl border flex items-center gap-3 transition-all ${
                isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              {file.type.startsWith('image/') ? (
                <div
                  onClick={() => setPreviewImage(file.downloadUrl)}
                  className="w-10 h-10 rounded-xl overflow-hidden cursor-pointer relative group flex-shrink-0 border border-slate-200 dark:border-slate-700"
                >
                  <img src={file.downloadUrl} alt={file.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Eye className="w-3.5 h-3.5 text-white" />
                  </div>
                </div>
              ) : (
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <h5 className="text-xs font-semibold truncate text-slate-800 dark:text-slate-100">
                  {file.name}
                </h5>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                  <span>{formatFileSize(file.size)}</span>
                  <span>•</span>
                  <span className="truncate max-w-[120px] font-mono">{file.path}</span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleCopyUrl(file.downloadUrl, file.id)}
                  title="Copiar URL de Download"
                  className={`p-1.5 rounded-lg border text-xs transition-all ${
                    copiedId === file.id
                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                      : isDarkMode
                      ? 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {copiedId === file.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => {
                    onDeleteFile(file.id);
                    onShowSnackBar('Arquivo excluído do Storage');
                  }}
                  title="Excluir arquivo"
                  className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Image Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className={`relative max-w-sm w-full rounded-3xl overflow-hidden border shadow-2xl ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-3 right-3 p-1.5 rounded-full bg-black/60 text-white hover:bg-black transition-all z-10"
            >
              <X className="w-4 h-4" />
            </button>
            <img src={previewImage} alt="Visualização" className="w-full max-h-80 object-cover" />
            <div className="p-4 text-center">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Visualização de Arquivo do Cloud Storage
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
