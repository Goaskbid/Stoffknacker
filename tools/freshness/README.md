# Aktualität der Daten: Prüfzyklus

**Ziel:** Jede Angabe mit Quelle bleibt aktuell. Fällt eine Quelle weg, wird eine neue offizielle Quelle gesucht.

| Was | Wie oft | Wie |
|---|---|---|
| Preise, Termine, Zulassungsregeln (`kind: fact`) | alle 30 Tage | Quelle abrufen, erwarteten Wert (z. B. Preis) suchen, Änderung melden |
| Alle übrigen Quellen (`kind: source`) | einmal pro Jahr | Quelle abrufen, Status und Änderung prüfen |
| Täglich | bis 25 fällige Quellen | Fakten zuerst, älteste zuerst; so ist jede Quelle innerhalb ihres Intervalls geprüft |
| Jährliche Durchsicht | jeden Dezember | alle Fakten neu belegen, Prüfdatum auf den Seiten erneuern |

**Quelle weg?** Nach drei Fehlversuchen oder bei 404/410 wird sie als `needs_new_source` markiert. Dann wird eine neue offizielle Quelle (Anbieter, Hochschule, Bund, Kanton) gesucht, die Angabe neu belegt und der alte Link ersetzt. Nie eine Angabe ohne Quelle stehen lassen: lieber «beim Anbieter prüfen».

Täglicher Ausschnitt ohne gespeicherten Zustand: `today.py` (jede Faktenquelle alle 30 Tage, jede übrige Quelle alle 28 Tage).

Dateien: `build_registry.py` (Register aus der gebauten Seite), `due.py` (heute fällig), `check_sources.py` (Prüfung mit Internetzugang), `sources.json`, `state.json`, `report.json`.
