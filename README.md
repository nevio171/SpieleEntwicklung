# Hundeglück — 3D Parkour

Browser-Spiel mit Three.js 0.180.0 (CDN), ohne Build-Schritt. Für lokal: Repository klonen und im Projektordner `python -m http.server 8000` starten, dann `http://localhost:8000` öffnen. GitHub Pages kann direkt aus dem Stammverzeichnis veröffentlichen.

## Spielen
WASD bewegt den Hund relativ zur Kamera; Maus sieht sich um, Leertaste springt (mit Doppelsprung), Shift sprintet, C/Strg duckt, V schaltet die Ansicht um, Esc pausiert. Auf Mobilgeräten erscheinen Touch-Stick und Aktionstasten. Gamepad ist optional unterstützt.

Drei Parks bieten verschiedene Höhen, sichere und riskante Wege, bewegliche Plattformen, Würste, Checkpoints, patrouillierende Trainer und Hunde. Sammle Futter, damit der Hunger nicht auf null sinkt, und erreiche den Zielnapf.

## Anpassungen
- Levelgeometrie, Würste, Patrouillen, Checkpoints, Ziel und Hungergrundrate: `src/data/levels.js`.
- Schwierigkeit wirkt auf Hunger-Drain und Trefferverlust; Hungergeschwindigkeit und Qualität lassen sich auch im Einstellungsmenü ändern.
- Steuerung/Physik: `src/game/Physics.js` (Capsule-Kollisionen) und `src/game/World.js` (3D-Welt); Gegner und Audio: `src/game/Actors.js`; HUD: `src/ui/HUD.js`; Spielzustände und Eingaben: `src/main.js`.

Three.js wird über eine feste CDN-Version geladen. Für den ersten Aufruf ist Internetzugang nötig.

## Auswahl im Startmenü
Vor dem Start kannst du Schäferhund, Terrier oder Dackel wählen. Sie unterscheiden sich in Tempo, Sprungkraft und Ausdauer (Sprint-Erholung). Außerdem lassen sich Parkwächter, Jogger und Gärtner sowie Spürhund, Schäferhund und Terrier als Gegnertypen aktivieren und jeweils in ihrer Anzahl einstellen.

Die Bewegung ist relativ zur Kamera: W vorwärts, S rückwärts, A links, D rechts. Die Maus dreht die Kamera; Mausbewegung nach unten neigt sie nach unten. Auf Touch-Geräten kannst du rechts im Spielfeld umsehen.
