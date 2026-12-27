# MC Bot GUI

Aplikacja desktopowa (Electron) do zarządzania botami Minecraft na własnym serwerze
(mineflayer). Pozwala dodawać boty (1/3/5 naraz), automatycznie wysyłać
`/register [hasło] [hasło]` lub `/login [hasło]` po dołączeniu, mieć konsolę per bot
i sterować ruchem (W/A/S/D + skok) przyciskami w panelu.

**Używaj tylko na serwerach, do których masz prawo / zgodę właściciela.**

## Uruchomienie lokalnie (tryb developerski)

```bash
npm install
npm start
```

## Budowanie pliku .exe

```bash
npm install
npm run dist
```

Gotowy plik pojawi się w folderze `dist/`.

## Budowanie automatyczne przez GitHub Actions

Po wypchnięciu zmian do gałęzi `main` albo utworzeniu tagu `vX.Y.Z`,
GitHub Actions (`.github/workflows/build.yml`) zbuduje `.exe` na maszynie
z Windowsem i:
- doda go jako artefakt do podglądu w zakładce **Actions**,
- przy tagu `vX.Y.Z` opublikuje go też jako plik do pobrania w **Releases**.

## Obsługiwane wersje Minecrafta

W formularzu "Dodaj bota" można wybrać `1.21.1` lub `1.21.4` — zależnie od wersji
Twojego serwera.
