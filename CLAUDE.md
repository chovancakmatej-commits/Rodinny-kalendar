# Rodinný kalendár – kontext pre Claude

Tento súbor je odovzdávka projektu. Prečítaj ho celý na začiatku každej práce.
Projekt sa predtým vyvíjal v inom Claude účte; pamäť ani vlákna sa nepreniesli, všetko podstatné je tu.

## Kto a ako

- Vlastník: **Mato** (GitHub `chovancakmatej-commits`). Píše po slovensky, **odpovedaj po slovensky**, krátko a zrozumiteľne (nie je programátor). Prompty často posiela z mobilu.
- Manželka **Janka**, deti **Mila** a **Eliška**.
- Zariadenie: **Samsung Galaxy Tab S9 FE** (10,9", 2304×1440), na šírku, CSS viewport ~1152×720. Rozloženie je ladené naň; musí fungovať aj na mobile na šírku (výška < 560 px → stránka sa posúva).
- Pracovný postup: každá zmena = vetva + **PR do `main`** (Mato ho mergne). Merge do `main` automaticky nasadí. Commit správy a PR popisy môžu byť po slovensky alebo anglicky.
- Pred PR urob screenshot (Playwright, viewport 1152×720) a pošli ho Matovi, nech vidí, ako zmena vyzerá.

## Čo to je

Domáci asistent na stenu (ako Frameo, ale hlavne rodinný kalendár). Jedna statická webová aplikácia (PWA):

- `index.html` – celá aplikácia (HTML+CSS+JS v jednom súbore, ~150 KB, bez build kroku a bez knižníc).
- `manifest.webmanifest`, `sw.js` (network-first, offline cache), `icon-*.png`.
- `scripts/build-calendar.mjs` – stiahne iCal kalendáre, rozbalí RRULE, zašifruje (AES-GCM heslom) do `data.enc.json`.
- `.github/workflows/kalendar.yml` – pri pushi do main, každých 15 min (reálne 45–70 min) a cez `workflow_dispatch`: spustí build a nasadí GitHub Pages (s opakovaním nasadenia pri chybe).

**Živá adresa:** https://chovancakmatej-commits.github.io/Rodinny-kalendar/ (veľké R; repo bolo premenované, malými písmenami je 404).
Na tablete je pridaná na plochu z Chrome (fullscreen PWA). Repo je **verejné** → nikdy doň nedávaj tokeny, adresy kalendárov ani osobné dáta.

Staré claude.ai artefakty (prototyp `LJzj5HdjFkoTP1fDWgB292`, návrh `9GUogd5YP713BmNzb1qteV`) sú len historické; skutočná aplikácia je GitHub Pages. Netreba ich znova publikovať.

## Kalendáre

- GitHub secrets: `CALENDARS` (riadky `<praca|mato|manzelka|spolocne> <tajná iCal URL>`; parser je zhovievavý – diakritika, meno na samostatnom riadku, `<>`/úvodzovky okolo URL), `CALENDAR_PASSWORD` (tablet sa naň spýta raz, `kal-pass`).
- Zdroje: Mato práca = **Outlook/M365** publikované ICS; Mato a Janka = Google kalendáre (tajná iCal adresa). Samsung kalendár nie je dostupný cez API.
- Pracovný kalendár je **len na zobrazenie**: build zahodí odkazy na pripojenie a URL z popisov; v detaile nie je „Pripojiť sa“ ani „Upraviť“.
- Názov začínajúci `!` = dôležitá udalosť. Pridávanie/úprava udalostí = odkaz do Google Kalendára (nie priama úprava v appke).
- Presné spúšťanie: **cron-job.org** (úloha „Kalendar“) volá `workflow_dispatch` každých ~5–15 min s Matovým fine-grained PAT (Actions RW). Keď token vyprší → 401, Mato musí vymeniť token (návod v README). Tablet sťahuje `data.enc.json` každé 2 min.
- GitHub vypína cron vo verejných repo po 60 dňoch bez commitu.
- Logy behov nejdú čítať zo sandboxu (blob 403) → skript vypisuje `::notice::` anotácie, čítaj ich cez check-runs annotations API. github.io je zo sandboxu blokované (403), nasadenie over cez Actions API.

## Todoist (úlohy)

- Tablet volá Todoist API v1 priamo (CORS). Tokeny sa zadávajú **na tablete** a sú len v jeho localStorage: Mato `kal-todoist`, Janka `kal-todoist-extra`. **Nikdy si nepýtaj hodnoty tokenov v chate** a nedávaj ich do publikovaných dát.
- Každých 60 s: koreňové úlohy z **Inboxov oboch účtov** sa presunú (`POST tasks/{id}/move`) do zdieľaného projektu **„Rodina“** (hľadá sa podľa mena + viditeľný oboma účtami). Úlohy pridané na tablete bez konkrétneho zoznamu idú do Rodiny. Funguje len keď appka beží (serverová verzia cez Actions bola len ponúknutá, nie postavená).
- Pad má voľbu „Pridáva:“ (Mato/Janka, `kal-pad-who`) – úloha sa vytvorí tokenom daného účtu, aby sedel autor. Pri úlohe je „M/J · dnes HH:MM“ (`added_by_uid`/`added_at`).
- Funkcie: splnené úlohy (30 dní) ako „Splnené“, odškrtnutie späť = reopen (nákupné zoznamy ako Google Keep); ✕ zmaže s 5 s „Späť“; podúlohy (▾); pohľad „Úlohy“ = karta na každý projekt, „Nový zoznam“; dlhé podržanie (550 ms) = úprava textu; zadávanie len cez 🎤 (sk-SK Web Speech) a ✍️ (veľký linajkový pad pre Samsung „S Pen to text“ – riadok = úloha). Odznak „Nová úloha“ na šetriči (`kal-td-seen`).

## Ostatné funkcie a rozhodnutia

- Hlavná obrazovka: hlavička „čo sa deje teraz“ (veta typu „Matej je na meetingu“, odpočet „ešte X“ s ubúdajúcou výplňou), aktuálne počasie (ťuk = predpoveď). Kalendár Týždeň/Mesiac (`kal-view`), ‹ Dnes ›, v týždni sa stĺpec dňa posúva prstom. Detail udalosti po ťuknutí; „Zvýrazniť“ (★, `kal-hl`, len na zariadení).
- Deti: udalosti s Mila/Milka/Eliška/Elka (+ pády, bez diakritiky, „deti“ = obe) majú fialový rámik + 👧, 14-dňový pás „Mila a Eliška“, „Priradiť“ Mato/Janka (`kal-kids`, len na tablete).
- Šetrič po nečinnosti: veľké hodiny, dátum, počasie v jednom riadku (Lucide líniové SVG ikony, **žiadne emoji pri počasí**), karta „Práve prebieha“ (prekrývajúce sa udalosti = stoh kariet, swipe hore/dole; swipe do strany = skryť do malej záložky na ľavom okraji, ťuk ju vráti, nový deň sa vráti sama – `kal-ss-min`), rámik „Dnes“ so zoznamom udalostí + otvorené úlohy. **Žiadne pozadia kariet** (text s tieňom), okrem matného rámika. Fotky: vyberajú sa na tablete („Fotky“), zmenšené v IndexedDB `kal-photos`, nikam sa nenahrávajú; bez fotiek geometrické animované pozadie.
- Počasie: Open-Meteo (bez kľúča) + bigdatacloud reverse geocode, poloha z geolokácie, záloha Bratislava.
- Spotify: Web API + PKCE v prehliadači, Client ID z Matovej dev appky (`kal-sp-client`), viac účtov (`kal-sp-accts`), bublina na šetriči. Redirect URI = živá adresa. Ovládanie vyžaduje Premium. Janku treba pridať v Spotify dev dashboarde (User Management).
- Spánok (`kal-sleep`): plán od/do; webová stránka **nevie znova zapnúť** zhasnutý displej, preto plánovaný spánok drží wake lock s čiernou vrstvou. Skutočné zapínanie/vypínanie by vyžadovalo Fully Kiosk Browser.
- Názvy kalendárov sa dajú premenovať na zariadení (`kal-names`), predvolené Mato práca / Mato / Janka / Spoločné.
- Všetky nastavenia sú per zariadenie v localStorage (kľúče `kal-*`), nič osobné nie je v repozitári.

## Otvorené / nepotvrdené

- PR #20 (dlhšie opakovanie nasadenia pri chybe 500, checkout/setup-node v5) je otvorený – over stav.
- Spotify: pri prehrávaní z mobilu do domáceho reproduktora widget nič neukazoval (zoznam zariadení prázdny) – pravdepodobne Google Cast, nie Spotify Connect, alebo iný účet. Nedoriešené.
- Úloha „Gumy passae“ na tablete nemala písmeno autora – nedoriešené.
- Neoverené, či Outlook ICS obsahuje popisy/účastníkov (závisí od úrovne publikovania „Všetky podrobnosti“).
- Možné neskôr: Google Photos Picker API (pridávanie fotiek z mobilu), serverový presun Todoist úloh, úprava udalostí cez Google OAuth.
