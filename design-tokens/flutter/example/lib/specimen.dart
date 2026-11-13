import 'package:flutter/material.dart';

/// Every colour role, the type scale and a few Material components on one
/// scrolling page, read from the ambient theme so it follows light / dark.
/// Uses only what every generated theme provides.
class Specimen extends StatelessWidget {
  const Specimen({super.key});

  @override
  Widget build(BuildContext context) {
    final c = Theme.of(context).colorScheme;
    final t = Theme.of(context).textTheme;

    final roles = <(String, Color, Color)>[
      ('primary', c.primary, c.onPrimary),
      ('primaryContainer', c.primaryContainer, c.onPrimaryContainer),
      ('secondary', c.secondary, c.onSecondary),
      ('secondaryContainer', c.secondaryContainer, c.onSecondaryContainer),
      ('tertiary', c.tertiary, c.onTertiary),
      ('tertiaryContainer', c.tertiaryContainer, c.onTertiaryContainer),
      ('error', c.error, c.onError),
      ('errorContainer', c.errorContainer, c.onErrorContainer),
      ('surface', c.surface, c.onSurface),
      ('surfaceContainerHighest', c.surfaceContainerHighest, c.onSurfaceVariant),
      ('inverseSurface', c.inverseSurface, c.onInverseSurface),
      ('primaryFixed', c.primaryFixed, c.onPrimaryFixed),
    ];

    final styles = <(String, TextStyle?)>[
      ('displaySmall', t.displaySmall),
      ('headlineMedium', t.headlineMedium),
      ('titleLarge', t.titleLarge),
      ('titleMedium', t.titleMedium),
      ('bodyLarge', t.bodyLarge),
      ('bodyMedium', t.bodyMedium),
      ('labelLarge', t.labelLarge),
      ('labelSmall', t.labelSmall),
    ];

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('Colour roles', style: t.titleLarge),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final (name, bg, fg) in roles)
              Container(
                width: 170,
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: bg,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: c.outlineVariant),
                ),
                child: Text(name, style: t.labelMedium?.copyWith(color: fg)),
              ),
          ],
        ),
        const SizedBox(height: 24),
        Text('Type scale', style: t.titleLarge),
        const SizedBox(height: 8),
        for (final (name, style) in styles)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: Text('$name · The quick brown fox', style: style),
          ),
        const SizedBox(height: 24),
        Text('Components', style: t.titleLarge),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            FilledButton(onPressed: () {}, child: const Text('Filled')),
            FilledButton.tonal(onPressed: () {}, child: const Text('Tonal')),
            OutlinedButton(onPressed: () {}, child: const Text('Outlined')),
            const Chip(label: Text('Chip')),
            Switch(value: true, onChanged: (_) {}),
          ],
        ),
        const SizedBox(height: 24),
        Wrap(
          spacing: 16,
          runSpacing: 16,
          children: [
            for (final level in [1.0, 3.0, 6.0])
              Card(
                elevation: level,
                child: SizedBox(width: 72, height: 56, child: Center(child: Text('${level.toInt()}', style: t.labelLarge))),
              ),
          ],
        ),
      ],
    );
  }
}
