# Matematyka

Statyczne ćwiczenia bez zależności, kont i zewnętrznych usług.
Start: `/matematyka/`, działania w słupku: `/matematyka/wslupku/`.
Można też otworzyć `wslupku/index.html` bezpośrednio w przeglądarce.

Wybierz działanie i poziom, wpisz wynik klawiaturą ekranową lub komputerową,
a następnie naciśnij „Sprawdź”. Cyfry wpisuj od prawej strony: najpierw
jedności, potem dziesiątki itd. Po wpisaniu cyfry podświetlenie całej kolumny
przesuwa się w lewo. Dotknięcie kratki wyniku wybiera kolumnę do poprawienia;
strzałki na klawiaturze też zmieniają kolumnę, gdy kratka ma fokus.
Backspace usuwa ostatnio wpisaną cyfrę i wraca do jej kolumny,
Delete czyści wynik i wraca do jedności.
„Pokaż wynik” odsłania odpowiedź, a „Nowy przykład” losuje inne zadanie.
Zmiana działania lub poziomu także losuje nowe zadanie. Nie ma limitu czasu.
Tabela ma osobne kratki na cyfry i podpisane kolumny wartości pozycyjnych.
Nieużywane kratki po lewej można zostawić puste — nie trzeba wpisywać zer.
Nad cyframi pierwszej liczby są kratki na odręczne notatki.
Rysikiem, palcem lub myszą można skreślać oryginalne cyfry i pisać nad nimi
liczby po pożyczaniu lub przeniesienia. Na przykład w `30 − 13` skreśl `3`,
napisz nad nią `2`, a nad `0` zapisz `10`.
„Wyczyść notatki” usuwa rysunki bez zmiany wpisanego wyniku.
Notatki pozostają przy sprawdzaniu i poprawianiu odpowiedzi oraz obrocie
tabletu; nowe zadanie je usuwa.
To swobodny zapis jak na kartce: aplikacja nie rozpoznaje pisma ani nie
ocenia pożyczania, sprawdza tylko wynik końcowy. Iloczyny częściowe można
nadal zapisywać na kartce.

| Poziom | Dodawanie | Odejmowanie | Mnożenie |
| --- | --- | --- | --- |
| Łatwy | Dwie cyfry, bez przenoszenia | Dwie cyfry, bez pożyczania | Czynniki 2–9 |
| Średni | Dwie cyfry, z przenoszeniem | Dwie cyfry, z pożyczaniem | Dwie cyfry razy jedna |
| Trudny | Trzy lub cztery cyfry, z przenoszeniem | Trzy lub cztery cyfry, z pożyczaniem | Trzy cyfry razy dwie |

Odejmowanie nie daje ujemnych wyników. Bezpośrednio poprzedni przykład
nie powtarza się; wcześniejsze zadania mogą wrócić.
Układ wypełnia dostępną przestrzeń przeglądarki bez przewijania na tablecie
w pionie i poziomie. Tabela, cyfry i klawiatura dopasowują się do wysokości
okna; w pionie klawiatura znajduje się pod tabelą. Uwzględniana jest zmienna
wysokość pasków przeglądarki oraz bezpieczne marginesy ekranu.

Pliki `wslupku/engine.js`, `wslupku/app.js`, `wslupku/ink.js`
i `wslupku/style.css` odpowiadają za losowanie, obsługę ćwiczenia,
odręczne notatki i wygląd.
