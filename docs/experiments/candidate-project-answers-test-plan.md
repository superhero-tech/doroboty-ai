# Plan testów: „Co kandydat zrobił sam”

> Case szkoleniowy DoRoboty.ai (AIPH 3), dane fikcyjne. To plan: żaden test nie został uruchomiony i nie ma wyników.
> Zakres prototypu: [docs/tasks/candidate-project-answers.md](../tasks/candidate-project-answers.md).

## Skąd ten test

- **Cel:** więcej pracodawców wraca po kolejny płatny zakup w ciągu 90 dni (z 30% do 60%).
- **Wybrana szansa (O01):** „Zanim zaproszę kogoś na rozmowę, chcę wiedzieć, co ta osoba zrobiła sama i czy to działało”.
- **Wybrane rozwiązanie:** zaraz po aplikowaniu kandydat odpowiada na pytania o swój ostatni projekt, a rekruter widzi odpowiedzi na liście kandydatów.

Pytania dla kandydata:

1. Od czego zaczynał(a)ś swój ostatni projekt: jaki był problem i punkt wyjścia? (obowiązkowe)
2. Co zrobił(a)ś sam(a), a co zrobił zespół? (obowiązkowe)
3. Kto tego potem używał i co się zmieniło? (obowiązkowe)
4. Co z perspektywy czasu zrobił(a)byś inaczej? (opcjonalne)

## Krok 1. Test E1: prototyp z rekruterami

**Najważniejsze założenie:** rekruter bez wiedzy technicznej o AI, który przed rozmową widzi odpowiedzi kandydata, umie powiedzieć, co ta osoba zrobiła sama, i na tym opiera wybór, kogo zaprosić.

**Dla kogo:** 4–6 rekruterów bez wiedzy technicznej o AI.

**Przebieg:** każdy rekruter przegląda 8 kandydatów z jednego ogłoszenia, połowę na obecnej karcie, a połowę z blokiem „Co kandydat zrobił sam”. Wybiera dwie osoby do rozmowy i przy każdym kandydacie mówi, co ten zrobił sam.

**Sukces, jeśli spełnione są wszystkie warunki:**

- przy nowej karcie co najmniej 2/3 opisów pracy kandydata jest konkretnych;
- to co najmniej 30 pp więcej niż przy obecnej karcie;
- przewagę widać u większości rekruterów (3 z 4 albo 4 z 6);
- co najmniej połowa uzasadnień wyboru odwołuje się do tego, co kandydat zrobił.

**Porażka, jeśli zachodzi choć jedno:** różnica jest mniejsza niż 15 pp, mniej niż 1/3 opisów przy nowej karcie jest konkretnych albo co najmniej połowa rekruterów nie ufa deklaracji kandydata. Wtedy wracamy do innych pomysłów: rozmowy z dopytaniem lub potwierdzenia od współpracownika.

**Wynik mieszany:** wszystko pomiędzy. Poprawiamy pytania lub format i powtarzamy test z 2–3 rekruterami.

**Czego E1 nie sprawdza:** czy kandydaci odpowiedzą rzetelnie w prawdziwej aplikacji i czy firmy wrócą po kolejny zakup.

## Krok 2. Test A/B w działającym portalu

Uruchamiamy go tylko wtedy, gdy E1 zakończy się sukcesem.

### 1. Hipoteza

**Jeśli** pokażemy rekruterom odpowiedzi kandydata o jego własnej części ostatniego projektu, **to** odsetek ogłoszeń z udaną rozmową wzrośnie, **ponieważ** rekruterzy będą zapraszać osoby, których pracę rozumieją, a nie wybierać po Match Score.

Hipoteza dotyczy rekruterów w firmach publikujących ogłoszenia Build i Apply. Zakładamy, że kandydaci odpowiedzą rzetelnie.

### 2. Warianty

- **A (obecna wersja):** zwykła aplikacja. Rekruter widzi imię, etap, Match Score i podsumowanie.
- **B (zmiana):** po aplikowaniu kandydat odpowiada na trzy obowiązkowe pytania i jedno opcjonalne. Rekruter widzi na liście blok „Co kandydat zrobił sam”, a pełne odpowiedzi w zakładce „Projekt”.

### 3. Losowy podział

- Losujemy całe firmy, bo rekruterzy z jednej firmy pracują wspólnie.
- Podział 50/50 przy pierwszym ogłoszeniu, osobno dla pojedynczych ogłoszeń, pakietów i No Limit.
- Firma zostaje przy swoim wariancie do końca testu. Obie wersje działają równocześnie.

### 4. Metryki

**Główna:** liczba ogłoszeń, w których co najmniej jeden kandydat przeszedł dalej po rozmowie w ciągu 30 dni od publikacji, podzielona przez liczbę wszystkich ogłoszeń w wariancie. Ogłoszenia bez zaproszeń też są w mianowniku. Źródło: zmiany etapów aplikacji w portalu.

**Związek z celem:** firmy, które przeszły dalej z co najmniej jednym kandydatem, częściej kupują ponownie. To współwystępowanie, a nie dowód przyczyny.

**Czego nie chcemy pogorszyć (30 dni od publikacji):**

- ukończone aplikacje: wysłane z odpowiedziami / rozpoczęte;
- liczba aplikacji na ogłoszenie;
- czas do pierwszej decyzji firmy.

Wariant B nie korzysta z AI. Oceniamy zachowanie firm, a nie deklaracje zadowolenia.

### 5. Decyzja

- **B pomogło, jeśli** po pełnym czasie testu metryka główna jest wyższa o co najmniej 5 pp, różnica jest istotna statystycznie, ukończonych aplikacji jest najwyżej o 5 pp mniej, a aplikacji na ogłoszenie najwyżej o 10% mniej.
- **Zostajemy przy A**, gdy różnica jest bliska zeru albo pytania obniżają liczbę aplikacji poniżej tych progów.
- **Czekamy na więcej danych**, gdy wynik nie jest istotny lub zebraliśmy za mało ogłoszeń. Nie kończymy testu wcześniej z powodu chwilowej przewagi B.

### Otwarte przed startem

- **Czas trwania:** w danych case'u z czerwca 2026 ok. 74,5% ogłoszeń Build i Apply ma już co najmniej jednego kandydata, który przeszedł dalej (bez ograniczenia do 30 dni). Wykrycie +5 pp (moc 80%, istotność 5%) wymaga ok. 2200 ogłoszeń, czyli ok. 11 miesięcy przy 200 miesięcznie. Losowanie całych firm może ten czas wydłużyć.
- **Metryka:** North Star liczy ogłoszenia z co najmniej dwiema kontynuacjami, a ten test z co najmniej jedną. Trzeba wybrać jedną definicję.

## Co prototyp pokazuje dziś

- **Jest:** lista kandydatów z blokiem „Co kandydat zrobił sam”, etykieta z liczbą odpowiedzi, zakładka „Projekt” z pełnymi odpowiedziami i zwiniętą refleksją. Odpowiedzi są oznaczone jako deklaracja kandydata.
- **Brakuje przed sesjami E1:** formularza pytań po aplikowaniu, kompletu 8 kandydatów (jest 5, w tym jedna aplikacja sprzed wprowadzenia pytań) i przełącznika pokazującego połowę kandydatów na obecnej karcie.

Jak zobaczyć: `npm ci`, `npm run dev`, wejdź jako Karolina Wiśniewska i otwórz `/#/app/kandydaci`.
