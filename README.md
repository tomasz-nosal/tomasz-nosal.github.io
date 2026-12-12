# Gry i ćwiczenia

Statyczna strona dla GitHub Pages, bez procesu budowania.

## Aplikacja PWA

Otwórz stronę główną przez HTTPS:

- Android / Chrome: „Zainstaluj aplikację” na stronie lub w menu przeglądarki.
- iPad / iPhone: Safari → Udostępnij → Do ekranu początkowego
  (włącz „Otwieraj jako aplikację”, jeśli ta opcja jest dostępna).
- Komputer: opcja instalacji w Chrome lub Edge.

Uruchomienie z ikony otwiera całą witrynę bez zwykłego paska przeglądarki.
Manifest preferuje pełny ekran; system może użyć trybu standalone.
Przycisk „Pełny ekran” działa w przeglądarkach obsługujących Fullscreen API.
Przejście do innej podstrony może zakończyć ten ręcznie włączony tryb;
instalacja PWA zachowuje tryb aplikacji podczas nawigacji.

Po pierwszym otwarciu online i pobraniu zasobów przez service worker menu,
matematyka i lokalne gry działają offline. Quiz flag wymaga internetu do
pobierania grafik z flagcdn.com; zewnętrzne fonty również nie są buforowane.

`manifest.webmanifest` obejmuje wszystkie podstrony. `sw.js` zawiera listę
zasobów offline. Przy zmianach witryny zaktualizuj tę listę, jeśli potrzeba,
i zwiększ wersję `CACHE`, aby odświeżyć zasoby offline. Nowy worker przejmuje
kontrolę po zamknięciu kart poprzedniej wersji; dane gier w localStorage
pozostają nietknięte.

Do lokalnego podglądu użyj serwera HTTP na localhost (np.
`python3 -m http.server 8000`), nie `file://`.
