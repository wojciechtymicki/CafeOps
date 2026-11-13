import 'package:flutter/material.dart';

import 'specimen.dart';
import 'theme/app_theme.dart';

void main() => runApp(const SpecimenApp());

class SpecimenApp extends StatefulWidget {
  const SpecimenApp({super.key});

  @override
  State<SpecimenApp> createState() => _SpecimenAppState();
}

class _SpecimenAppState extends State<SpecimenApp> {
  ThemeMode _mode = ThemeMode.light;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'CafeOps theme',
      debugShowCheckedModeBanner: false,
      theme: CafeOpsTheme.light,
      darkTheme: CafeOpsTheme.dark,
      themeMode: _mode,
      home: Scaffold(
        appBar: AppBar(
          title: const Text('CafeOps theme'),
          actions: [
            IconButton(
              tooltip: 'Toggle light / dark',
              icon: Icon(_mode == ThemeMode.dark ? Icons.light_mode : Icons.dark_mode),
              onPressed: () => setState(() {
                _mode = _mode == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark;
              }),
            ),
          ],
        ),
        body: const Specimen(),
      ),
    );
  }
}
