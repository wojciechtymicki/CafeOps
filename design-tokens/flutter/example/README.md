# CafeOps theme — specimen app

A one-screen app showing the generated theme: every colour role, the type
scale and a few Material components. Tap the icon in the app bar to switch
between light and dark.

    flutter run

`test/theme_test.dart` checks that both themes build, that every text style
sets its font family, weight axis and line height, and compares the screen
against `test/goldens/`. After an intentional theme change, refresh the
screenshots with `flutter test --update-goldens`.

`lib/theme/app_theme.dart` is a copy of the generated theme file.
