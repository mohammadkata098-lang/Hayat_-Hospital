import 'dart:convert';
import 'dart:io';
import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:path_provider/path_provider.dart';

const kHospital = 'مشفى الحياة';
const kDeveloper = 'م. اسمك هنا'; // ← اكتب اسمك هون
const kCur = 'ل.س';
const navy = Color(0xFF0A1A3F);
const navyDeep = Color(0xFF060F2B);
const gold = Color(0xFFFFC72C);
const bg = Color(0xFFEEF1F8);
const bold16 = TextStyle(fontSize: 16, fontWeight: FontWeight.w700);

// ───────────── التخزين الدائم (ملف JSON + نسخ الصور) ─────────────
class Store extends ChangeNotifier {
  late File _f;
  late Directory dir;
  final Map<String, List<Map<String, dynamic>>> d = {'spec': [], 'doc': [], 'pat': [], 'apt': []};

  Future<void> init() async {
    final base = await getApplicationDocumentsDirectory();
    dir = Directory('${base.path}/alhayat')..createSync(recursive: true);
    _f = File('${dir.path}/data.json');
    if (_f.existsSync()) {
      final j = jsonDecode(_f.readAsStringSync()) as Map<String, dynamic>;
      for (final k in d.keys) {
        d[k] = (j[k] as List? ?? []).map((e) => Map<String, dynamic>.from(e as Map)).toList();
      }
    } else {
      _seed();
      _f.writeAsStringSync(jsonEncode(d));
    }
  }

  void _seed() {
    d['spec'] = [
      {'id': 'SP1', 'name': 'عظمية', 'room': 'عيادة 101'},
      {'id': 'SP2', 'name': 'قلبية', 'room': 'عيادة 102'},
      {'id': 'SP3', 'name': 'أطفال', 'room': 'عيادة 103'},
    ];
    d['doc'] = [
      {'id': 'D1', 'name': 'أحمد منصور', 'spec': 'SP1', 'phone': '099111222', 'sal': 900000, 'bon': 0, 'ded': 0},
      {'id': 'D2', 'name': 'سارة الخطيب', 'spec': 'SP2', 'phone': '099333444', 'sal': 1000000, 'bon': 0, 'ded': 0},
      {'id': 'D3', 'name': 'رامي حسن', 'spec': 'SP3', 'phone': '099555666', 'sal': 850000, 'bon': 0, 'ded': 0},
    ];
    d['pat'] = [
      {'id': 'P1', 'name': 'خالد علي', 'age': 34, 'doc': 'D1'},
      {'id': 'P2', 'name': 'منى سالم', 'age': 28, 'doc': 'D1'},
      {'id': 'P3', 'name': 'نور الهدى', 'age': 60, 'doc': 'D2'},
    ];
  }

  List<Map<String, dynamic>> l(String k) => d[k]!;

  void add(String k, Map<String, dynamic> m) {
    m['id'] = DateTime.now().microsecondsSinceEpoch.toString();
    d[k]!.add(m);
    save();
  }

  void upd(String k, String id, Map<String, dynamic> m) {
    final i = d[k]!.indexWhere((e) => e['id'] == id);
    if (i >= 0) d[k]![i].addAll(m);
    save();
  }

  void del(String k, String id) {
    d[k]!.removeWhere((e) => e['id'] == id);
    save();
  }

  void save() {
    _f.writeAsStringSync(jsonEncode(d));
    notifyListeners();
  }

  /// يفتح نافذة اختيار صورة من اللابتوب وينسخها لمجلد البرنامج (تتثبت بشكل دائم)
  Future<String?> pickImage() async {
    final r = await FilePicker.platform.pickFiles(type: FileType.image);
    final p = r?.files.single.path;
    if (p == null) return null;
    final dest = '${dir.path}/${DateTime.now().microsecondsSinceEpoch}_${p.split(Platform.pathSeparator).last}';
    File(p).copySync(dest);
    return dest;
  }
}

final store = Store();

// ───────────── أدوات مساعدة ─────────────
int n(dynamic x) => x is num ? x.toInt() : 0;
String fmt(int v) => v.toString().replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',');
String ds(DateTime t) => '${t.year}-${t.month.toString().padLeft(2, '0')}-${t.day.toString().padLeft(2, '0')}';
String monthKey() => ds(DateTime.now()).substring(0, 7);
const dayNames = ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];

String emojiFor(String name) {
  const m = {'عظم': '🦴', 'قلب': '❤️', 'أطفال': '🧸', 'سن': '🦷', 'عيون': '👁️', 'أعصاب': '🧠', 'جلد': '🧴', 'نسائ': '🤰', 'جراح': '🩺'};
  for (final e in m.entries) {
    if (name.contains(e.key)) return e.value;
  }
  return '🏥';
}

List<List<String>> opts(String k) => [for (final e in store.l(k)) ['${e['id']}', '${e['name']}']];

Widget card(Widget child, {double p = 16}) => Container(
      padding: EdgeInsets.all(p),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [BoxShadow(color: navy.withOpacity(.08), blurRadius: 18, offset: const Offset(0, 6))],
      ),
      child: child,
    );

Widget pic(dynamic path, {double s = 56, IconData icon = Icons.person_rounded, String? emoji}) {
  final String? p = path is String ? path : null;
  final ok = p != null && File(p).existsSync();
  return Container(
    width: s,
    height: s,
    alignment: Alignment.center,
    decoration: BoxDecoration(
      color: navy,
      borderRadius: BorderRadius.circular(s / 4),
      image: ok ? DecorationImage(image: FileImage(File(p!)), fit: BoxFit.cover) : null,
    ),
    child: ok ? null : (emoji != null ? Text(emoji, style: TextStyle(fontSize: s * .5)) : Icon(icon, color: gold, size: s * .5)),
  );
}

Widget pageBody(String title, Widget child, {Widget? action}) => Padding(
      padding: const EdgeInsets.all(32),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Text(title, style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800)),
          const Spacer(),
          if (action != null) action,
        ]),
        const SizedBox(height: 20),
        Expanded(child: child),
      ]),
    );

Widget addBtn(String t, VoidCallback f) => FilledButton.icon(
      onPressed: f,
      style: FilledButton.styleFrom(backgroundColor: navy, foregroundColor: Colors.white, padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16)),
      icon: const Icon(Icons.add_rounded, color: gold),
      label: Text(t),
    );

Widget acts(VoidCallback e, VoidCallback d) => Row(mainAxisSize: MainAxisSize.min, children: [
      IconButton(onPressed: e, icon: const Icon(Icons.edit_rounded, size: 20)),
      IconButton(onPressed: d, icon: const Icon(Icons.delete_outline_rounded, size: 20)),
    ]);

void askDel(BuildContext c, String k, Map m, String what, {String? block}) {
  if (block != null) {
    ScaffoldMessenger.of(c).showSnackBar(SnackBar(content: Text(block)));
    return;
  }
  showDialog(
    context: c,
    builder: (d) => AlertDialog(
      title: Text('حذف $what'),
      content: Text('متأكد من حذف "${m['name']}"؟ ما بيمكن التراجع.'),
      actions: [
        TextButton(onPressed: () => Navigator.pop(d), child: const Text('إلغاء')),
        FilledButton(
          style: FilledButton.styleFrom(backgroundColor: navy),
          onPressed: () {
            store.del(k, '${m['id']}');
            Navigator.pop(d);
          },
          child: const Text('حذف'),
        ),
      ],
    ),
  );
}

class F {
  final String k, label;
  final bool num, req;
  final List<List<String>>? opts;
  F(this.k, this.label, {this.num = false, this.req = true, this.opts});
}

/// نافذة إضافة/تعديل عامة. الصورة (image:true) بتظهر وقت الإضافة فقط وبتتثبت بعدها.
Future<void> formDialog(BuildContext ctx, String title, List<F> fs, void Function(Map<String, dynamic>) onSave,
    {Map<String, dynamic>? init, bool image = false}) async {
  final m = Map<String, dynamic>.from(init ?? {});
  final ctrls = {for (final f in fs) f.k: TextEditingController(text: f.opts == null ? '${m[f.k] ?? ''}' : '')};
  String? err;
  await showDialog(
    context: ctx,
    builder: (_) => StatefulBuilder(
      builder: (c, set) => AlertDialog(
        title: Text(title),
        content: SizedBox(
          width: 400,
          child: SingleChildScrollView(
            child: Column(mainAxisSize: MainAxisSize.min, children: [
              if (image) ...[
                InkWell(
                  onTap: () async {
                    final p = await store.pickImage();
                    if (p != null) set(() => m['img'] = p);
                  },
                  child: pic(m['img'], s: 96, icon: Icons.add_a_photo_rounded),
                ),
                const SizedBox(height: 6),
                const Text('اضغط لاختيار صورة من جهازك. الصورة بتتثبت وقت الإضافة وما بتتغير بعدين.',
                    textAlign: TextAlign.center, style: TextStyle(fontSize: 12)),
                const SizedBox(height: 12),
              ],
              for (final f in fs)
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: f.opts != null
                      ? DropdownButtonFormField<String>(
                          value: f.opts!.any((o) => o[0] == m[f.k]) ? m[f.k] as String : null,
                          decoration: InputDecoration(labelText: f.label, border: const OutlineInputBorder()),
                          items: [for (final o in f.opts!) DropdownMenuItem(value: o[0], child: Text(o[1]))],
                          onChanged: (v) => m[f.k] = v,
                        )
                      : TextField(
                          controller: ctrls[f.k],
                          keyboardType: f.num ? TextInputType.number : null,
                          decoration: InputDecoration(labelText: f.label, border: const OutlineInputBorder()),
                        ),
                ),
              if (err != null) Text(err!, style: const TextStyle(color: Colors.red)),
            ]),
          ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(c), child: const Text('إلغاء')),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: navy),
            onPressed: () {
              for (final f in fs) {
                if (f.opts == null) {
                  final t = ctrls[f.k]!.text.trim();
                  if (f.req && t.isEmpty) return set(() => err = 'عبّي كل الحقول المطلوبة');
                  m[f.k] = f.num ? (int.tryParse(t) ?? 0) : t;
                } else if (f.req && m[f.k] == null) {
                  return set(() => err = 'عبّي كل الحقول المطلوبة');
                }
              }
              onSave(m);
              Navigator.pop(c);
            },
            child: const Text('حفظ'),
          ),
        ],
      ),
    ),
  );
}

// ───────────── التشغيل ─────────────
Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await store.init();
  runApp(const App());
}

class App extends StatefulWidget {
  const App({super.key});
  @override
  State<App> createState() => _AppState();
}

class _AppState extends State<App> {
  String? user;
  @override
  Widget build(BuildContext context) => MaterialApp(
        debugShowCheckedModeBanner: false,
        title: kHospital,
        theme: ThemeData(
          colorScheme: ColorScheme.fromSeed(seedColor: navy, primary: navy, secondary: gold),
          scaffoldBackgroundColor: bg,
          textTheme: GoogleFonts.cairoTextTheme().apply(bodyColor: navy, displayColor: navy),
          useMaterial3: true,
        ),
        builder: (c, child) => Directionality(textDirection: TextDirection.rtl, child: child!),
        home: user == null
            ? LoginPage(onOk: (u) => setState(() => user = u))
            : Shell(user: user!, onLogout: () => setState(() => user = null)),
      );
}

// ───────────── شاشة تسجيل الدخول ─────────────
class LoginPage extends StatefulWidget {
  final void Function(String) onOk;
  const LoginPage({super.key, required this.onOk});
  @override
  State<LoginPage> createState() => _LoginState();
}

class _LoginState extends State<LoginPage> {
  final u = TextEditingController(), p = TextEditingController();
  String? err;
  bool hide = true;

  void go() {
    const users = {'admin': '1234', 'doctor': 'doc2024'};
    final name = u.text.trim();
    if (users[name] == p.text) {
      widget.onOk(name);
    } else {
      setState(() => err = 'اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  }

  InputDecoration deco(String l, IconData i, {Widget? suffix}) => InputDecoration(
        labelText: l,
        suffixIcon: suffix,
        prefixIcon: Padding(
          padding: const EdgeInsets.all(8),
          child: Container(
            decoration: BoxDecoration(color: navy, borderRadius: BorderRadius.circular(8)),
            child: Icon(i, color: gold, size: 18),
          ),
        ),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
      );

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Stack(fit: StackFit.expand, children: [
          Image.asset(
            'assets/images/hospital_bg.jpg',
            fit: BoxFit.cover,
            errorBuilder: (_, __, ___) => Container(
              decoration: const BoxDecoration(
                gradient: LinearGradient(colors: [navyDeep, navy, Color(0xFF16398F)], begin: Alignment.topRight, end: Alignment.bottomLeft),
              ),
            ),
          ),
          Container(
            decoration: BoxDecoration(
              gradient: LinearGradient(begin: Alignment.centerRight, end: Alignment.centerLeft, colors: [navyDeep.withOpacity(.93), navy.withOpacity(.55)]),
            ),
          ),
          Row(children: [
            Expanded(
              flex: 5,
              child: Padding(
                padding: const EdgeInsets.all(64),
                child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                  const Icon(Icons.local_hospital_rounded, color: gold, size: 72),
                  const SizedBox(height: 16),
                  const Text(kHospital, style: TextStyle(color: Colors.white, fontSize: 68, fontWeight: FontWeight.w900, height: 1.1)),
                  const SizedBox(height: 14),
                  Container(width: 96, height: 5, color: gold),
                  const SizedBox(height: 18),
                  const Text('نظام إدارة المرضى والأطباء والمواعيد', style: TextStyle(color: Colors.white70, fontSize: 20)),
                ]),
              ),
            ),
            Expanded(
              flex: 4,
              child: Center(
                child: SizedBox(
                  width: 400,
                  child: card(
                    p: 32,
                    Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                      const Text('تسجيل الدخول', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800)),
                      const SizedBox(height: 22),
                      TextField(controller: u, decoration: deco('اسم المستخدم', Icons.person_rounded)),
                      const SizedBox(height: 14),
                      TextField(
                        controller: p,
                        obscureText: hide,
                        onSubmitted: (_) => go(),
                        decoration: deco('كلمة المرور', Icons.lock_rounded,
                            suffix: IconButton(onPressed: () => setState(() => hide = !hide), icon: Icon(hide ? Icons.visibility_rounded : Icons.visibility_off_rounded))),
                      ),
                      if (err != null) Padding(padding: const EdgeInsets.only(top: 10), child: Text(err!, style: const TextStyle(color: Colors.red))),
                      const SizedBox(height: 22),
                      FilledButton(
                        onPressed: go,
                        style: FilledButton.styleFrom(backgroundColor: navy, foregroundColor: gold, padding: const EdgeInsets.symmetric(vertical: 18)),
                        child: const Text('دخول', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800)),
                      ),
                    ]),
                  ),
                ),
              ),
            ),
          ]),
          Positioned(
            bottom: 24,
            right: 64,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
              decoration: BoxDecoration(color: Colors.white.withOpacity(.1), borderRadius: BorderRadius.circular(14), border: Border.all(color: gold.withOpacity(.6))),
              child: const Row(mainAxisSize: MainAxisSize.min, children: [
                Icon(Icons.code_rounded, color: gold),
                SizedBox(width: 10),
                Text('تصميم وبرمجة: $kDeveloper  |  مهندس معلوماتية', style: TextStyle(color: Colors.white, fontSize: 15)),
              ]),
            ),
          ),
        ]),
      );
}

// ───────────── الإطار العام والقائمة الجانبية ─────────────
class Shell extends StatefulWidget {
  final String user;
  final VoidCallback onLogout;
  const Shell({super.key, required this.user, required this.onLogout});
  @override
  State<Shell> createState() => _ShellState();
}

class _ShellState extends State<Shell> {
  int i = 0;
  static const nav = [
    (Icons.home_rounded, 'الرئيسية'),
    (Icons.medical_services_rounded, 'التخصصات'),
    (Icons.badge_rounded, 'الأطباء'),
    (Icons.groups_rounded, 'المرضى'),
    (Icons.event_available_rounded, 'المواعيد'),
    (Icons.account_balance_wallet_rounded, 'المحاسبة'),
  ];

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: store,
        builder: (context, _) {
          final pages = [const HomePage(), const SpecPage(), const DocPage(), const PatPage(), const AptPage(), const AccPage()];
          return Scaffold(
            body: Row(children: [
              Container(
                width: 230,
                color: navy,
                child: Column(children: [
                  const SizedBox(height: 30),
                  const Icon(Icons.local_hospital_rounded, color: gold, size: 46),
                  const SizedBox(height: 8),
                  const Text(kHospital, style: TextStyle(color: Colors.white, fontSize: 21, fontWeight: FontWeight.w800)),
                  const SizedBox(height: 28),
                  for (var k = 0; k < nav.length; k++)
                    InkWell(
                      onTap: () => setState(() => i = k),
                      child: Container(
                        margin: const EdgeInsets.symmetric(horizontal: 14, vertical: 3),
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 13),
                        decoration: BoxDecoration(
                          color: i == k ? gold.withOpacity(.16) : Colors.transparent,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: i == k ? gold : Colors.transparent),
                        ),
                        child: Row(children: [
                          Icon(nav[k].$1, color: gold),
                          const SizedBox(width: 12),
                          Text(nav[k].$2, style: const TextStyle(color: Colors.white, fontSize: 16)),
                        ]),
                      ),
                    ),
                  const Spacer(),
                  ListTile(
                    onTap: widget.onLogout,
                    leading: const Icon(Icons.logout_rounded, color: gold),
                    title: Text('خروج (${widget.user})', style: const TextStyle(color: Colors.white)),
                  ),
                  const Padding(padding: EdgeInsets.only(bottom: 16), child: Text(kDeveloper, style: TextStyle(color: Colors.white54, fontSize: 12))),
                ]),
              ),
              Expanded(child: pages[i]),
            ]),
          );
        },
      );
}

// ───────────── الرئيسية: جولة بصور المشفى ─────────────
const facilities = [
  ('clinics', 'العيادات الخارجية', Icons.local_hospital_rounded),
  ('surgery', 'غرف العمليات', Icons.healing_rounded),
  ('icu', 'العناية المركزة', Icons.monitor_heart_rounded),
  ('radiology', 'الأشعة والتصوير', Icons.radar_rounded),
  ('lab', 'المخبر', Icons.science_rounded),
  ('pharmacy', 'الصيدلية', Icons.medication_rounded),
  ('devices', 'الأجهزة الطبية', Icons.precision_manufacturing_rounded),
  ('reception', 'الاستقبال', Icons.support_agent_rounded),
];

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  Widget stat(IconData ic, String v, String l) => SizedBox(
        width: 230,
        child: card(Row(children: [
          Container(padding: const EdgeInsets.all(12), decoration: BoxDecoration(color: navy, borderRadius: BorderRadius.circular(12)), child: Icon(ic, color: gold)),
          const SizedBox(width: 14),
          Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(v, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w800)),
            Text(l),
          ]),
        ])),
      );

  @override
  Widget build(BuildContext context) {
    final today = store.l('apt').where((a) => a['date'] == ds(DateTime.now())).length;
    return SingleChildScrollView(
      padding: const EdgeInsets.all(32),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(36),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(24),
            gradient: const LinearGradient(colors: [navyDeep, navy, Color(0xFF16398F)]),
          ),
          child: Row(children: [
            const Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text('أهلاً بك في $kHospital', style: TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.w900)),
                SizedBox(height: 8),
                Text('كل أقسام المشفى وأجهزته وكوادره بمكان واحد', style: TextStyle(color: Colors.white70, fontSize: 17)),
              ]),
            ),
            Icon(Icons.local_hospital_rounded, color: gold.withOpacity(.9), size: 90),
          ]),
        ),
        const SizedBox(height: 22),
        Wrap(spacing: 16, runSpacing: 16, children: [
          stat(Icons.medical_services_rounded, '${store.l('spec').length}', 'تخصص'),
          stat(Icons.badge_rounded, '${store.l('doc').length}', 'طبيب'),
          stat(Icons.groups_rounded, '${store.l('pat').length}', 'مريض'),
          stat(Icons.event_available_rounded, '$today', 'موعد اليوم'),
        ]),
        const SizedBox(height: 30),
        const Text('جولة في المشفى', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
        const SizedBox(height: 14),
        Wrap(spacing: 16, runSpacing: 16, children: [
          for (final f in facilities)
            SizedBox(
              width: 300,
              height: 200,
              child: ClipRRect(
                borderRadius: BorderRadius.circular(18),
                child: Stack(fit: StackFit.expand, children: [
                  Image.asset(
                    'assets/images/${f.$1}.jpg',
                    fit: BoxFit.cover,
                    errorBuilder: (_, __, ___) => Container(
                      decoration: const BoxDecoration(gradient: LinearGradient(colors: [navy, Color(0xFF16398F)], begin: Alignment.topRight, end: Alignment.bottomLeft)),
                      child: Icon(f.$3, color: gold.withOpacity(.85), size: 64),
                    ),
                  ),
                  Positioned(
                    bottom: 0,
                    left: 0,
                    right: 0,
                    child: Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(gradient: LinearGradient(begin: Alignment.bottomCenter, end: Alignment.topCenter, colors: [navyDeep.withOpacity(.9), Colors.transparent])),
                      child: Row(children: [
                        Icon(f.$3, color: gold, size: 20),
                        const SizedBox(width: 8),
                        Text(f.$2, style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w700)),
                      ]),
                    ),
                  ),
                ]),
              ),
            ),
        ]),
      ]),
    );
  }
}

// ───────────── التخصصات ─────────────
class SpecPage extends StatelessWidget {
  const SpecPage({super.key});
  @override
  Widget build(BuildContext context) {
    final f = [F('name', 'اسم التخصص'), F('room', 'العيادة (مثال: عيادة 101)')];
    return pageBody(
      'التخصصات والعيادات',
      SingleChildScrollView(
        child: Wrap(spacing: 16, runSpacing: 16, children: [
          for (final s in store.l('spec'))
            SizedBox(
              width: 240,
              child: card(Column(children: [
                pic(s['img'], s: 96, emoji: emojiFor('${s['name']}')),
                const SizedBox(height: 12),
                Text('${s['name']}', style: bold16),
                Text('${s['room']}'),
                const SizedBox(height: 6),
                Text('${store.l('doc').where((d) => d['spec'] == s['id']).length} أطباء'),
                acts(
                  () => formDialog(context, 'تعديل التخصص', f, (m) => store.upd('spec', s['id'], m), init: s),
                  () => askDel(context, 'spec', s, 'التخصص',
                      block: store.l('doc').any((d) => d['spec'] == s['id']) ? 'فيه أطباء بهالتخصص، احذفهم أو انقلهم أول.' : null),
                ),
              ])),
            ),
        ]),
      ),
      action: addBtn('إضافة تخصص', () => formDialog(context, 'تخصص جديد', f, (m) => store.add('spec', m), image: true)),
    );
  }
}

// ───────────── الأطباء ─────────────
class DocPage extends StatelessWidget {
  const DocPage({super.key});
  @override
  Widget build(BuildContext context) {
    final f = [F('name', 'اسم الدكتور'), F('spec', 'التخصص', opts: opts('spec')), F('phone', 'الهاتف'), F('sal', 'الراتب الأساسي', num: true)];
    return pageBody(
      'الأطباء',
      SingleChildScrollView(
        child: Wrap(spacing: 16, runSpacing: 16, children: [
          for (final d in store.l('doc'))
            SizedBox(
              width: 380,
              child: card(Row(children: [
                pic(d['img'], s: 72),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text('د. ${d['name']}', style: bold16),
                    Text(store.l('spec').where((s) => s['id'] == d['spec']).map((s) => '${s['name']} (${s['room']})').join()),
                    Text('${d['phone']}'),
                    Text('${store.l('pat').where((p) => p['doc'] == d['id']).length} مريض'),
                  ]),
                ),
                acts(
                  () => formDialog(context, 'تعديل الطبيب', f, (m) => store.upd('doc', d['id'], m), init: d),
                  () => askDel(context, 'doc', d, 'الطبيب', block: store.l('pat').any((p) => p['doc'] == d['id']) ? 'عنده مرضى مسجلين، ما بيتحذف.' : null),
                ),
              ])),
            ),
        ]),
      ),
      action: addBtn('إضافة طبيب', () {
        if (store.l('spec').isEmpty) {
          ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('أضف تخصصاً أولاً')));
          return;
        }
        formDialog(context, 'طبيب جديد', f, (m) {
          m.addAll({'bon': 0, 'ded': 0});
          store.add('doc', m);
        }, image: true);
      }),
    );
  }
}

// ───────────── المرضى ─────────────
class PatPage extends StatelessWidget {
  const PatPage({super.key});
  @override
  Widget build(BuildContext context) {
    final f = [F('name', 'اسم المريض'), F('age', 'العمر', num: true), F('doc', 'الطبيب المعالج', opts: opts('doc'))];
    return pageBody(
      'المرضى',
      SingleChildScrollView(
        child: Wrap(spacing: 16, runSpacing: 16, children: [
          for (final p in store.l('pat'))
            SizedBox(
              width: 380,
              child: card(Row(children: [
                pic(p['img'], s: 72),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text('${p['name']}', style: bold16),
                    Text('العمر: ${p['age']}'),
                    Text('الطبيب: د. ${store.l('doc').where((d) => d['id'] == p['doc']).map((d) => d['name']).join()}'),
                  ]),
                ),
                acts(
                  () => formDialog(context, 'تعديل المريض', f, (m) => store.upd('pat', p['id'], m), init: p),
                  () => askDel(context, 'pat', p, 'المريض'),
                ),
              ])),
            ),
        ]),
      ),
      action: addBtn('تسجيل مريض', () {
        if (store.l('doc').isEmpty) {
          ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('أضف طبيباً أولاً')));
          return;
        }
        formDialog(context, 'مريض جديد', f, (m) => store.add('pat', m), image: true);
      }),
    );
  }
}

// ───────────── المواعيد ─────────────
class AptPage extends StatefulWidget {
  const AptPage({super.key});
  @override
  State<AptPage> createState() => _AptState();
}

class _AptState extends State<AptPage> {
  int day = 0;
  String? docId;
  final times = [for (var h = 9; h < 17; h++) for (final m in ['00', '30']) '${h.toString().padLeft(2, '0')}:$m'];

  @override
  Widget build(BuildContext context) {
    final docs = store.l('doc');
    if (docs.isEmpty) return pageBody('المواعيد', const Center(child: Text('أضف طبيباً أولاً')));
    if (!docs.any((d) => d['id'] == docId)) docId = docs.first['id'];
    final now = DateTime.now();
    final dates = [for (var i = 0; i < 14; i++) now.add(Duration(days: i))];
    final date = ds(dates[day]);
    final booked = {
      for (final a in store.l('apt'))
        if (a['doc'] == docId && a['date'] == date) a['time']: a,
    };
    return pageBody(
      'المواعيد',
      SingleChildScrollView(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          SizedBox(
            height: 88,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: dates.length,
              separatorBuilder: (_, __) => const SizedBox(width: 10),
              itemBuilder: (_, i) {
                final sel = i == day;
                return InkWell(
                  onTap: () => setState(() => day = i),
                  borderRadius: BorderRadius.circular(16),
                  child: Container(
                    width: 84,
                    decoration: BoxDecoration(color: sel ? navy : Colors.white, borderRadius: BorderRadius.circular(16)),
                    child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                      Text(dayNames[dates[i].weekday - 1], style: TextStyle(fontSize: 13, color: sel ? Colors.white : navy)),
                      Text('${dates[i].day}', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: sel ? gold : navy)),
                    ]),
                  ),
                );
              },
            ),
          ),
          const SizedBox(height: 16),
          Wrap(spacing: 10, children: [
            for (final d in docs)
              ChoiceChip(
                label: Text('د. ${d['name']}'),
                selected: d['id'] == docId,
                selectedColor: navy,
                labelStyle: TextStyle(color: d['id'] == docId ? Colors.white : navy),
                checkmarkColor: gold,
                onSelected: (_) => setState(() => docId = d['id']),
              ),
          ]),
          const SizedBox(height: 8),
          Text('${booked.length} موعد محجوز من ${times.length}'),
          const SizedBox(height: 14),
          Wrap(spacing: 12, runSpacing: 12, children: [
            for (final t in times)
              InkWell(
                borderRadius: BorderRadius.circular(14),
                onTap: () {
                  final a = booked[t];
                  if (a == null) {
                    formDialog(context, 'حجز موعد $t', [F('pat', 'المريض', opts: opts('pat')), F('why', 'سبب الزيارة', req: false)], (m) {
                      m.addAll({'doc': docId, 'date': date, 'time': t, 'st': 'محجوز'});
                      store.add('apt', m);
                    });
                  } else {
                    showDialog(
                      context: context,
                      builder: (d) => AlertDialog(
                        title: Text('موعد $t'),
                        content: Text('${store.l('pat').where((p) => p['id'] == a['pat']).map((p) => p['name']).join()}\n${a['why'] ?? ''}'),
                        actions: [
                          TextButton(
                            onPressed: () {
                              store.del('apt', '${a['id']}');
                              Navigator.pop(d);
                            },
                            child: const Text('إلغاء الموعد'),
                          ),
                          FilledButton(
                            style: FilledButton.styleFrom(backgroundColor: navy),
                            onPressed: () {
                              store.upd('apt', '${a['id']}', {'st': 'تمت'});
                              Navigator.pop(d);
                            },
                            child: const Text('تمت الزيارة'),
                          ),
                        ],
                      ),
                    );
                  }
                },
                child: Container(
                  width: 150,
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: booked[t] == null ? Colors.white : gold,
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: booked[t] == null ? navy.withOpacity(.15) : gold),
                  ),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Row(children: [
                      Icon(booked[t]?['st'] == 'تمت' ? Icons.check_circle_rounded : Icons.schedule_rounded, size: 18, color: booked[t] == null ? gold : navy),
                      const SizedBox(width: 6),
                      Text(t, style: bold16),
                    ]),
                    const SizedBox(height: 4),
                    Text(
                      booked[t] == null ? 'متاح' : store.l('pat').where((p) => p['id'] == booked[t]!['pat']).map((p) => '${p['name']}').join(),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ]),
                ),
              ),
          ]),
        ]),
      ),
    );
  }
}

// ───────────── المحاسبة والرواتب ─────────────
class AccPage extends StatelessWidget {
  const AccPage({super.key});
  int net(Map d) => n(d['sal']) + n(d['bon']) - n(d['ded']);

  Widget stat(String l, int v, IconData ic) => SizedBox(
        width: 260,
        child: card(Row(children: [
          Container(padding: const EdgeInsets.all(12), decoration: BoxDecoration(color: navy, borderRadius: BorderRadius.circular(12)), child: Icon(ic, color: gold)),
          const SizedBox(width: 14),
          Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(l),
            Text('${fmt(v)} $kCur', style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w800)),
          ]),
        ])),
      );

  @override
  Widget build(BuildContext context) {
    final docs = store.l('doc');
    final mon = monthKey();
    final total = docs.fold<int>(0, (s, d) => s + net(d));
    final paid = docs.where((d) => d['paid'] == mon).fold<int>(0, (s, d) => s + net(d));
    return pageBody(
      'المحاسبة والرواتب ($mon)',
      SingleChildScrollView(
        child: Column(children: [
          Wrap(spacing: 16, runSpacing: 16, children: [
            stat('إجمالي الرواتب', total, Icons.payments_rounded),
            stat('تم صرفه', paid, Icons.check_circle_rounded),
            stat('المتبقي', total - paid, Icons.hourglass_bottom_rounded),
          ]),
          const SizedBox(height: 20),
          for (final d in docs)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: card(Row(children: [
                pic(d['img'], s: 52),
                const SizedBox(width: 14),
                Expanded(flex: 3, child: Text('د. ${d['name']}', style: bold16)),
                Expanded(flex: 2, child: Text('أساسي: ${fmt(n(d['sal']))}')),
                Expanded(flex: 2, child: Text('مكافآت: ${fmt(n(d['bon']))}')),
                Expanded(flex: 2, child: Text('خصومات: ${fmt(n(d['ded']))}')),
                Expanded(flex: 2, child: Text('الصافي: ${fmt(net(d))} $kCur', style: bold16)),
                Chip(
                  label: Text(d['paid'] == mon ? 'مصروف' : 'غير مصروف', style: TextStyle(color: d['paid'] == mon ? navy : Colors.white)),
                  backgroundColor: d['paid'] == mon ? gold : navy,
                ),
                IconButton(
                  tooltip: 'تعديل الراتب',
                  onPressed: () => formDialog(
                    context,
                    'تعديل راتب د. ${d['name']}',
                    [F('sal', 'الراتب الأساسي', num: true), F('bon', 'مكافآت', num: true), F('ded', 'خصومات', num: true)],
                    (m) => store.upd('doc', d['id'], m),
                    init: d,
                  ),
                  icon: const Icon(Icons.edit_rounded),
                ),
                IconButton(
                  tooltip: d['paid'] == mon ? 'إلغاء الصرف' : 'صرف الراتب',
                  onPressed: () => store.upd('doc', d['id'], {'paid': d['paid'] == mon ? '' : mon}),
                  icon: Icon(d['paid'] == mon ? Icons.undo_rounded : Icons.price_check_rounded),
                ),
              ])),
            ),
        ]),
      ),
    );
  }
}
