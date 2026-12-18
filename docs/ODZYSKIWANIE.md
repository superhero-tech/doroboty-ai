# Jak odzyskać lokalny scenariusz doRoboty AI

Za reakcję odpowiada Urszula. Zgłoszenia przyjmuje [pomoc@doroboty.ai](mailto:pomoc@doroboty.ai). Podaj godzinę, objaw i ostatni krok. Pomiń dane osobowe, CV i pliki kopii.

## Przed rozpoczęciem pracy

Uruchamiaj polecenia w katalogu projektu z Node.js 24 i zainstalowanymi zależnościami. W trybie `npm run dev` pierwszy start danego dnia zapisuje cały scenariusz z SQLite. Jeśli baza jest pusta, kopia powstaje po pierwszym zapisie. W razie komunikatu `backup.failed` sprawdź wolne miejsce i uprawnienia, a następnie wykonaj kopię ręcznie.

- `npm run backup` zapisuje aktualne dane i wyświetla nazwę pliku.
- `npm run restore` wyświetla daty i nazwy kopii, od najnowszej. Samo wyświetlenie listy niczego nie przywraca.
- `npm run healthcheck` sprawdza stronę na porcie 3001, odczyt API, integralność SQLite i zgodność scenariusza. Uruchom w drugim terminalu przy działającym serwerze. Przy innym porcie ustaw zmienną DOROBOTY_PORT.

Katalog `.doroboty/backups/` zawiera siedem ostatnich kopii JSON łącznie z ręcznymi i zabezpieczającymi. Pliki obejmują oferty, aplikacje, notatki i kalibracje. Reset scenariusza nie usuwa kopii. Chroń je tak samo jak bazę. Przed ważnymi zmianami i po zajęciach wykonaj kopię i zachowaj ją również na osobnym, zabezpieczonym nośniku.

## Gdy aplikacja nie działa

1. Wstrzymaj edycję i powiadom uczestników. Zanotuj godzinę. Sprawdź `npm run healthcheck`. Jeśli serwer nie działa, a plik bazy istnieje, spróbuj ponownie uruchomić `npm run dev`. Przy problemie z samą stroną nie cofaj danych.
2. Jeśli brakuje danych, zamknij wszystkie karty aplikacji i zatrzymaj serwer klawiszami Ctrl+C. Zachowaj osobną kopię całego katalogu `.doroboty`. Nie resetuj scenariusza.
3. Uruchom `npm run restore`. Wybierz ostatnią poprawną kopię sprzed awarii. Kopię z zewnętrznego nośnika umieść wcześniej w `.doroboty/backups/` pod oryginalną nazwą.
4. Wpisz `npm run restore -- NAZWA_KOPII`, zastępując NAZWA_KOPII pełną nazwą pliku wraz z rozszerzeniem JSON. To polecenie zastępuje cały scenariusz. Nowsze zmiany nie zostaną scalone. Program sprawdza wybraną kopię i zabezpiecza obecny scenariusz, jeśli istnieje. Brakującą bazę utworzy sam.
5. Przy uszkodzonej bazie zatrzymaj serwer i przenieś plik `.doroboty/scenario.sqlite` wraz z ewentualnymi plikami o tej samej nazwie z końcówkami -wal, -shm i -journal do osobnego bezpiecznego katalogu. Ponów krok 4. Jeśli brakuje poprawnej kopii, nie usuwaj żadnych danych i skontaktuj się z Urszulą.
6. Uruchom `npm run dev`, a w drugim terminalu `npm run healthcheck`. Sprawdź ofertę, zgłoszenie i odpowiedzi kalibracji. Zmień wybraną osobę i odśwież stronę, aby sprawdzić zapis. Dopiero wtedy poinformuj uczestników o wznowieniu pracy i dacie odzyskanej kopii. Zanotuj czas przerwy i zakres utraconych zmian.

## Ograniczenia

To procedura lokalna. W wersji statycznej użyj eksportu i importu w Ustawieniach w odpowiedniej przeglądarce. Cofnięcie wydania opisuje [instrukcja wdrożenia](RELEASE_OPERATIONS.md).

Proponowane cele to powrót w godzinę i utrata najwyżej 24 godzin zmian. Nie są gwarantowane. Serwer pozostawiony włączony przez kilka dni nie wykonuje cyklicznych kopii. Utrata komputera obejmie też kopie na jego dysku. Dla hostingu trzeba osobno potwierdzić dostęp, harmonogram, zewnętrzne kopie i próbę odzyskania.
