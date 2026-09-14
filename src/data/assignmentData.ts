import { AssignmentStep } from '../types';

export const FIRESTORE_RULES_CODE = `rules_version = '2';
service cloud.firestore {
 match /databases/{database}/documents {
  match /config/{doc} {
   allow read: if true;
   allow write: if false;
  }
  match /users/{userId}/{document=**} {
   allow read, write: if request.auth != null && request.auth.uid == userId;
  }
 }
}`;

export const NOTES_DART_CODE = `import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';

class NotesPage extends StatefulWidget {
  const NotesPage({super.key});

  @override
  State<NotesPage> createState() => _NotesPageState();
}

class _NotesPageState extends State<NotesPage> {
  final createController = TextEditingController();
  String? editingId;
  final inlineController = TextEditingController();
  final inlineFocus = FocusNode();
  bool loading = false;
  String? message;

  CollectionReference<Map<String, dynamic>> get _col {
    final uid = FirebaseAuth.instance.currentUser!.uid;
    return FirebaseFirestore.instance
        .collection('users')
        .doc(uid)
        .collection('notes');
  }

  @override
  void dispose() {
    createController.dispose();
    inlineController.dispose();
    inlineFocus.dispose();
    super.dispose();
  }

  Future<void> _add() async {
    final text = createController.text.trim();
    if (text.isEmpty) {
      setState(() => message = 'Preencha a descrição.');
      return;
    }
    setState(() {
      loading = true;
      message = null;
    });
    try {
      await _col.add({
        'description': text,
        'createdAt': FieldValue.serverTimestamp(),
      });
      createController.clear();
    } catch (e) {
      setState(() => message = 'Erro: $e');
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  void _startInlineEdit(DocumentSnapshot<Map<String, dynamic>> doc) {
    final data = doc.data();
    setState(() {
      editingId = doc.id;
      inlineController.text = (data?['description'] ?? '').toString();
    });
    Future.microtask(() => inlineFocus.requestFocus());
  }

  void _cancelInlineEdit() {
    setState(() {
      editingId = null;
      inlineController.clear();
      inlineFocus.unfocus();
    });
  }

  Future<void> _commitInlineEdit(String docId) async {
    final newText = inlineController.text.trim();
    if (newText.isEmpty) {
      setState(() => message = 'A descrição não pode ser vazia.');
      return;
    }
    try {
      await _col.doc(docId).update({
        'description': newText,
        'updatedAt': FieldValue.serverTimestamp(),
      });
      _cancelInlineEdit();
    } catch (e) {
      setState(() => message = 'Erro ao atualizar: $e');
    }
  }

  Future<void> _remove(String docId) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (_) => AlertDialog(
        title: const Text('Remover nota'),
        content: const Text('Tem certeza que deseja remover esta nota?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancelar'),
          ),
          FilledButton.tonal(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Remover'),
          ),
        ],
      ),
    );
    if (ok == true) {
      await _col.doc(docId).delete();
      if (editingId == docId) _cancelInlineEdit();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notas')),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 460),
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  children: [
                    TextField(
                      controller: createController,
                      decoration: const InputDecoration(labelText: 'Descrição'),
                      onSubmitted: (_) => _add(),
                    ),
                    const SizedBox(height: 16),
                    SizedBox(
                      width: double.infinity,
                      child: FilledButton(
                        onPressed: loading ? null : _add,
                        child: const Text('Adicionar'),
                      ),
                    ),
                  ],
                ),
              ),
              if (loading) const CircularProgressIndicator(),
              if (message != null)
                Padding(
                  padding: const EdgeInsets.only(top: 12),
                  child: Text(
                    message!,
                    style: TextStyle(
                      color: Theme.of(context).colorScheme.primary,
                    ),
                  ),
                ),
              const Divider(),
              Expanded(
                child: StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
                  stream: _col
                      .orderBy('createdAt', descending: true)
                      .snapshots(),
                  builder: (context, snapshot) {
                    if (snapshot.connectionState == ConnectionState.waiting) {
                      return const Center(child: CircularProgressIndicator());
                    }
                    if (snapshot.hasError) {
                      return Center(child: Text('Erro: \${snapshot.error}'));
                    }
                    final docs = snapshot.data?.docs ?? [];
                    if (docs.isEmpty) {
                      return const Center(
                        child: Text('Nenhuma nota cadastrada.'),
                      );
                    }
                    return ListView.separated(
                      itemCount: docs.length,
                      separatorBuilder: (_, __) => const Divider(height: 0),
                      itemBuilder: (context, i) {
                        final doc = docs[i];
                        final data = doc.data();
                        final isEditing = editingId == doc.id;
                        if (isEditing) {
                          return Padding(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 6,
                            ),
                            child: Row(
                              children: [
                                Expanded(
                                  child: TextField(
                                    controller: inlineController,
                                    focusNode: inlineFocus,
                                    autofocus: true,
                                    decoration: const InputDecoration(
                                      labelText: 'Editar descrição',
                                      isDense: true,
                                      border: OutlineInputBorder(),
                                    ),
                                    onSubmitted: (_) =>
                                        _commitInlineEdit(doc.id),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                IconButton(
                                  tooltip: 'Salvar',
                                  onPressed: () => _commitInlineEdit(doc.id),
                                  icon: const Icon(Icons.check_circle_outline),
                                ),
                                IconButton(
                                  tooltip: 'Cancelar',
                                  onPressed: _cancelInlineEdit,
                                  icon: const Icon(Icons.close),
                                ),
                              ],
                            ),
                          );
                        }
                        return ListTile(
                          title: Text((data['description'] ?? '').toString()),
                          onTap: () => _startInlineEdit(doc),
                          trailing: IconButton(
                            icon: const Icon(Icons.delete_outline),
                            tooltip: 'Remover',
                            onPressed: () => _remove(doc.id),
                          ),
                        );
                      },
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}`;

export const MAIN_DART_CODE = `import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'firebase_options.dart';
import 'login.dart';
import 'welcome.dart';
import 'notes.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  // This widget is the root of your application.
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Firebase App',
      theme: ThemeData(primarySwatch: Colors.indigo),
      home: const AuthGate(),
    );
  }
}

class AuthGate extends StatelessWidget {
  const AuthGate({super.key});

  @override
  Widget build(BuildContext context) {
    return StreamBuilder<User?>(
      stream: FirebaseAuth.instance.authStateChanges(),
      builder: (_, snap) {
        if (snap.connectionState == ConnectionState.waiting) {
          return const Scaffold(
            body: Center(child: CircularProgressIndicator()),
          );
        }
        final user = snap.data;
        return user == null ? const LoginPage() : const HomePage();
      },
    );
  }
}

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    final user = FirebaseAuth.instance.currentUser;
    return Scaffold(
      appBar: AppBar(title: const Text("Home")),
      drawer: Drawer(
        child: ListView(
          padding: EdgeInsets.zero,
          children: [
            UserAccountsDrawerHeader(
              accountName: Text(user?.displayName ?? "Usuário"),
              accountEmail: Text(user?.email ?? ""),
              currentAccountPicture: const CircleAvatar(
                child: Icon(Icons.person),
              ),
            ),
            ListTile(
              leading: const Icon(Icons.note),
              title: const Text('Anotações'),
              onTap: () async {
                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => const NotesPage()),
                );
              },
            ),
            ListTile(
              leading: const Icon(Icons.logout),
              title: const Text('Sair'),
              onTap: () async {
                await FirebaseAuth.instance.signOut();
              },
            ),
          ],
        ),
      ),
      body: const Center(child: WelcomeMessage()),
    );
  }
}`;

export const ASSIGNMENT_STEPS: AssignmentStep[] = [
  {
    number: 1,
    title: 'Altere as regras do Firestore',
    description: 'Atualize as regras de segurança no Console do Firebase para permitir leitura pública da coleção config e isolar o acesso à coleção de anotações por usuário autenticado (request.auth.uid == userId).',
    type: 'rules',
    filePath: 'firestore.rules',
    codeSnippet: FIRESTORE_RULES_CODE,
    notes: [
      'Garante que apenas o usuário autenticado acesse /users/{userId}/notes/**',
      'A coleção pública /config/{doc} permite somente leitura (allow read: if true, write: if false)',
      'Regra testada e validada em tempo real pelo simulador'
    ]
  },
  {
    number: 2,
    title: 'Crie uma nova branch chamada semana5',
    description: 'Crie a branch de trabalho para o desenvolvimento das funcionalidades da Semana 5 da disciplina.',
    type: 'git',
    command: 'git branch semana5',
    notes: [
      'Cria a ramificação a partir da branch atual do projeto',
      'Ou use o comando combinado: git checkout -b semana5'
    ]
  },
  {
    number: 3,
    title: 'Faça o checkout na nova branch',
    description: 'Mude o apontamento de trabalho local para a branch recém-criada semana5.',
    type: 'git',
    command: 'git checkout semana5',
    notes: [
      'Verifique com `git branch` se * semana5 está ativa'
    ]
  },
  {
    number: 4,
    title: 'Crie o arquivo lib/notes.dart',
    description: 'Implemente o CRUD em tempo real de anotações usando StreamBuilder, TextEditingController, edição inline com auto-foco e diálogo de confirmação de exclusão.',
    type: 'dart_code',
    filePath: 'lib/notes.dart',
    codeSnippet: NOTES_DART_CODE,
    notes: [
      'Usa collection users/{uid}/notes no Firestore',
      'Ordena notas decrescentes por createdAt (FieldValue.serverTimestamp())',
      'Edição inline com validação e salvamento de updatedAt',
      'Exclusão com diálogo de confirmação AlertDialog'
    ]
  },
  {
    number: 5,
    title: 'Altere o arquivo lib/main.dart',
    description: 'Configure o MaterialApp com tema Indigo, AuthGate monitorando o stream authStateChanges, e HomePage com menu Drawer contendo cabeçalho do usuário, navegação para Anotações e botão Sair.',
    type: 'dart_code',
    filePath: 'lib/main.dart',
    codeSnippet: MAIN_DART_CODE,
    notes: [
      'AuthGate exibe LoginPage se user == null ou HomePage se autenticado',
      'Drawer com UserAccountsDrawerHeader exibindo displayName e email',
      'Navegação push para MaterialPageRoute com NotesPage'
    ]
  },
  {
    number: 6,
    title: 'Submeta a branch para o servidor',
    description: 'Adicione os arquivos alterados, registre o commit com a mensagem "Semana 5" e envie para o repositório remoto.',
    type: 'submission',
    command: `git add .
git commit -m "Semana 5"
git push origin semana5`,
    notes: [
      'Executa git add de todos os arquivos do projeto',
      'Cria o commit com a mensagem padronizada exigida',
      'Envia a branch para a origem remota'
    ]
  },
  {
    number: 7,
    title: 'Envie o link da branch para avaliação',
    description: 'Copie e submeta o link público da branch semana5 no repositório GitHub para a avaliação do professor.',
    type: 'submission',
    command: 'https://github.com/walberbeltrame/FirebaseApp/tree/semana5',
    notes: [
      'Link oficial de entrega no GitHub',
      'Contém o código da Semana 5 com Firestore e Flutter integrados'
    ]
  }
];
