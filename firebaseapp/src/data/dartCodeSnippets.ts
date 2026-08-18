export interface DartCodeFile {
  id: string;
  name: string;
  path: string;
  language: string;
  description: string;
  code: string;
}

export const dartCodeSnippets: DartCodeFile[] = [
  {
    id: 'pubspec',
    name: 'pubspec.yaml',
    path: 'pubspec.yaml',
    language: 'yaml',
    description: 'Dependências oficiais do Flutter e Firebase (FlutterFire)',
    code: `name: firebase_app
description: "Aplicativo Flutter moderno com integração Firebase completa."
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.3.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  
  # Pacotes oficiais do FlutterFire
  firebase_core: ^3.6.0
  firebase_auth: ^5.3.1
  cloud_firestore: ^5.4.4
  firebase_storage: ^12.3.2
  firebase_analytics: ^11.3.3
  firebase_remote_config: ^5.1.3
  
  # Gerenciamento de Estado & UI
  provider: ^6.1.2
  google_fonts: ^6.2.1
  image_picker: ^1.1.2
  intl: ^0.19.0
  flutter_animate: ^4.5.0
  cupertino_icons: ^1.0.8

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^4.0.0

flutter:
  uses-material-design: true
  assets:
    - assets/images/
`,
  },
  {
    id: 'main',
    name: 'main.dart',
    path: 'lib/main.dart',
    language: 'dart',
    description: 'Ponto de entrada do Flutter com inicialização do Firebase e MultiProvider',
    code: `import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:provider/provider.dart';
import 'firebase_options.dart';
import 'services/auth_service.dart';
import 'services/firestore_service.dart';
import 'screens/auth_wrapper.dart';

void main() async {
  // 1. Garante que os widgets do Flutter estejam vinculados antes de chamadas assíncronas
  WidgetsFlutterBinding.ensureInitialized();
  
  // 2. Inicializa o Firebase com as opções geradas pelo FlutterFire CLI
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );
  
  runApp(const FirebaseApp());
}

class FirebaseApp extends StatelessWidget {
  const FirebaseApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthService()),
        Provider(create: (_) => FirestoreService()),
      ],
      child: MaterialApp(
        title: 'FirebaseApp',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          useMaterial3: true,
          colorScheme: ColorScheme.fromSeed(
            seedColor: const Color(0xFF02569B), // Flutter Blue
            brightness: Brightness.light,
          ),
          appBarTheme: const AppBarTheme(
            centerTitle: true,
            elevation: 0,
          ),
        ),
        darkTheme: ThemeData(
          useMaterial3: true,
          colorScheme: ColorScheme.fromSeed(
            seedColor: const Color(0xFF02569B),
            brightness: Brightness.dark,
          ),
        ),
        themeMode: ThemeMode.system,
        home: const AuthWrapper(),
      ),
    );
  }
}
`,
  },
  {
    id: 'firebase_options',
    name: 'firebase_options.dart',
    path: 'lib/firebase_options.dart',
    language: 'dart',
    description: 'Configurações de plataforma geradas pelo comando `flutterfire configure`',
    code: `// Gerado automaticamente pelo FlutterFire CLI.
// flutterfire configure
import 'package:firebase_core/firebase_core.dart' show FirebaseOptions;
import 'package:flutter/foundation.dart'
    show defaultTargetPlatform, kIsWeb, TargetPlatform;

class DefaultFirebaseOptions {
  static FirebaseOptions get currentPlatform {
    if (kIsWeb) {
      return web;
    }
    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        return android;
      case TargetPlatform.iOS:
        return ios;
      default:
        throw UnsupportedError(
          'DefaultFirebaseOptions não estão configuradas para esta plataforma.',
        );
    }
  }

  static const FirebaseOptions web = FirebaseOptions(
    apiKey: 'AIzaSyA_sample_web_key_99341',
    appId: '1:693441427913:web:46m2apyzt7zdh475llcpz2',
    messagingSenderId: '693441427913',
    projectId: 'firebase-app-flutter',
    authDomain: 'firebase-app-flutter.firebaseapp.com',
    storageBucket: 'firebase-app-flutter.appspot.com',
  );

  static const FirebaseOptions android = FirebaseOptions(
    apiKey: 'AIzaSyA_sample_android_key_99342',
    appId: '1:693441427913:android:98ab23c4d5e6',
    messagingSenderId: '693441427913',
    projectId: 'firebase-app-flutter',
    storageBucket: 'firebase-app-flutter.appspot.com',
  );

  static const FirebaseOptions ios = FirebaseOptions(
    apiKey: 'AIzaSyA_sample_ios_key_99343',
    appId: '1:693441427913:ios:12ab34cd56ef',
    messagingSenderId: '693441427913',
    projectId: 'firebase-app-flutter',
    storageBucket: 'firebase-app-flutter.appspot.com',
    iosBundleId: 'com.example.firebaseApp',
  );
}
`,
  },
  {
    id: 'auth_service',
    name: 'auth_service.dart',
    path: 'lib/services/auth_service.dart',
    language: 'dart',
    description: 'Serviço de Autenticação Firebase (Login, Registro, Google & Stream)',
    code: `import 'package:flutter/foundation.dart';
import 'package:firebase_auth/firebase_auth.dart';

class AuthService extends ChangeNotifier {
  final FirebaseAuth _auth = FirebaseAuth.instance;

  // Stream reativa para ouvir mudanças de estado do usuário
  Stream<User?> get authStateChanges => _auth.authStateChanges();

  User? get currentUser => _auth.currentUser;

  // Login com E-mail e Senha
  Future<UserCredential> signInWithEmail(String email, String password) async {
    try {
      final credential = await _auth.signInWithEmailAndPassword(
        email: email.trim(),
        password: password,
      );
      notifyListeners();
      return credential;
    } on FirebaseAuthException catch (e) {
      throw _handleAuthException(e);
    }
  }

  // Cadastro de novo usuário
  Future<UserCredential> signUpWithEmail(String email, String password, String name) async {
    try {
      final credential = await _auth.createUserWithEmailAndPassword(
        email: email.trim(),
        password: password,
      );
      await credential.user?.updateDisplayName(name);
      await credential.user?.reload();
      notifyListeners();
      return credential;
    } on FirebaseAuthException catch (e) {
      throw _handleAuthException(e);
    }
  }

  // Logout
  Future<void> signOut() async {
    await _auth.signOut();
    notifyListeners();
  }

  String _handleAuthException(FirebaseAuthException e) {
    switch (e.code) {
      case 'user-not-found':
        return 'Nenhum usuário encontrado com este e-mail.';
      case 'wrong-password':
        return 'Senha incorreta.';
      case 'email-already-in-use':
        return 'Este e-mail já está cadastrado.';
      case 'weak-password':
        return 'A senha deve ter pelo menos 6 caracteres.';
      default:
        return e.message ?? 'Erro desconhecido na autenticação.';
    }
  }
}
`,
  },
  {
    id: 'firestore_service',
    name: 'firestore_service.dart',
    path: 'lib/services/firestore_service.dart',
    language: 'dart',
    description: 'Serviço CRUD em tempo real com Cloud Firestore e serialização tipada',
    code: `import 'package:cloud_firestore/cloud_firestore.dart';
import '../models/task_model.dart';

class FirestoreService {
  final FirebaseFirestore _db = FirebaseFirestore.instance;

  // Coleção com conversor tipado comConverter<TaskModel>
  CollectionReference<TaskModel> get _tasksRef => _db
      .collection('tasks')
      .withConverter<TaskModel>(
        fromFirestore: (snapshot, _) => TaskModel.fromFirestore(snapshot),
        toFirestore: (task, _) => task.toFirestore(),
      );

  // Stream em tempo real ordenada por data de criação
  Stream<List<TaskModel>> getTasksStream(String userId) {
    return _tasksRef
        .where('userId', isEqualTo: userId)
        .orderBy('createdAt', descending: true)
        .snapshots()
        .map((snapshot) => snapshot.docs.map((doc) => doc.data()).toList());
  }

  // Adicionar novo documento
  Future<void> addTask(TaskModel task) async {
    await _tasksRef.add(task);
  }

  // Atualizar status da tarefa
  Future<void> toggleTaskCompleted(String taskId, bool isCompleted) async {
    await _db.collection('tasks').doc(taskId).update({
      'completed': isCompleted,
      'updatedAt': FieldValue.serverTimestamp(),
    });
  }

  // Deletar documento
  Future<void> deleteTask(String taskId) async {
    await _db.collection('tasks').doc(taskId).delete();
  }
}
`,
  },
  {
    id: 'task_model',
    name: 'task_model.dart',
    path: 'lib/models/task_model.dart',
    language: 'dart',
    description: 'Modelo de dados Dart com métodos fromFirestore e toFirestore',
    code: `import 'package:cloud_firestore/cloud_firestore.dart';

class TaskModel {
  final String id;
  final String title;
  final String description;
  final String category;
  final String priority;
  final bool completed;
  final String userId;
  final DateTime createdAt;

  TaskModel({
    required this.id,
    required this.title,
    required this.description,
    required this.category,
    required this.priority,
    this.completed = false,
    required this.userId,
    required this.createdAt,
  });

  factory TaskModel.fromFirestore(DocumentSnapshot<Map<String, dynamic>> doc) {
    final data = doc.data() ?? {};
    return TaskModel(
      id: doc.id,
      title: data['title'] ?? '',
      description: data['description'] ?? '',
      category: data['category'] ?? 'Flutter',
      priority: data['priority'] ?? 'media',
      completed: data['completed'] ?? false,
      userId: data['userId'] ?? '',
      createdAt: (data['createdAt'] as Timestamp?)?.toDate() ?? DateTime.now(),
    );
  }

  Map<String, dynamic> toFirestore() {
    return {
      'title': title,
      'description': description,
      'category': category,
      'priority': priority,
      'completed': completed,
      'userId': userId,
      'createdAt': Timestamp.fromDate(createdAt),
    };
  }
}
`,
  },
  {
    id: 'storage_service',
    name: 'storage_service.dart',
    path: 'lib/services/storage_service.dart',
    language: 'dart',
    description: 'Upload e download de arquivos com Firebase Storage',
    code: `import 'dart:io';
import 'package:firebase_storage/firebase_storage.dart';

class StorageService {
  final FirebaseStorage _storage = FirebaseStorage.instance;

  // Faz upload do arquivo e retorna a URL pública de download
  Future<String> uploadFile({
    required File file,
    required String userId,
    required String fileName,
  }) async {
    final ref = _storage.ref().child('users/$userId/uploads/$fileName');
    final uploadTask = ref.putFile(
      file,
      SettableMetadata(
        contentType: 'image/jpeg',
        customMetadata: {'uploadedBy': userId},
      ),
    );

    final snapshot = await uploadTask.whenComplete(() {});
    final downloadUrl = await snapshot.ref.getDownloadURL();
    return downloadUrl;
  }

  // Deletar arquivo
  Future<void> deleteFile(String path) async {
    await _storage.ref(path).delete();
  }
}
`,
  },
  {
    id: 'firestore_rules',
    name: 'firestore.rules',
    path: 'firestore.rules',
    language: 'plaintext',
    description: 'Regras de Segurança do Firestore para proteção de dados por usuário',
    code: `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Regra para coleção de tarefas
    match /tasks/{taskId} {
      allow read, update, delete: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    
    // Regra para perfil do usuário
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
`,
  },
];
