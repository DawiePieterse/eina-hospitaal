# Eina! Hospitaal 🏥

'n Hospitaal-bestuurspel vir die iPad, in Afrikaans. Bou kamers, huur dokters en verpleegsters, en genees snaakse siektes voor die pasiënte kwaad word.

**Speel:** https://dawiepieterse.github.io/eina-hospitaal/

## Op die iPad installeer
1. Maak die skakel hierbo oop in **Safari**.
2. Tik op **Deel** (vierkant met pyltjie) → **Voeg by tuisskerm** (*Add to Home Screen*).
3. Die spel kry sy eie ikoon, speel volskerm en werk ook sonder internet.

## Wat in die spel is
- **20 vlakke**, van *Eerste Dag* (met 'n stap-vir-stap tutoriaal) tot *Groot Finale*, op *Maklik* of *Normaal*
- **Uitdagings:** 🎩 VIP-besoeke, 🌋 aardbewings, 🐭 muise om te vang en ⏰ vlakke met 'n dag-limiet
- **🎄 Kersfees:** slingers, liggies, Kersbome, Kersmusiek, geskenke om oop te maak en 'n besoek van Kersvader (aan in Desember, of skakel dit in die kieslys)
- **Spelers:** elke kleinkind kry sy eie profiel met sterre, trofeë en 'n gestoorde spel
- **Stoor outomaties:** maak die app toe en tik later *Gaan voort*
- Ontvangs → Spreekkamer → Diagnosekamer → behandelkamer; 14 snaakse siektes en 12 soorte kamers, insluitend 'n **Saal** met twee beddens en 'n **Klaskamer**
- **📐 Groot kamers** werk vinniger; **✋ Skuif kamer** en **↩️ Ontdoen**
- Personeel word moeg, ongelukkig (💬 vra 'n verhoging), leer in die klaskamer en word **bevorder**
- **Seisoene:** in die winter kom 'n griepepidemie en verpleegsters ent besmette pasiënte in 💉
- Pasiënte wat te lank wag, word te siek en word 🚑 oorgeplaas
- Noodgevalle, masjiene wat breek, toilette, banke, plante en 'n koeldrankmasjien
- Pasiënte praat in spraakborrels; 'n Engelse hospitaalstem roep personeel oor die luidspreker
- Agtergrondmusiek, karakters wat links en regs draai, kamers wat opgebou word
- 'n **Uitslagskerm** met 'n grafiek en die beste dag, en **19 trofeë**

## Lêers
| Lêer | Doel |
|---|---|
| `index.html` | Die iPad-skerm (uitleg en style) |
| `mini/index.html` | Die iPhone-skerm |
| `js/data.js` | Kamers, siektes, vlakke, trofeë en berging |
| `js/core.js` | Die simulasie: bou, pasiënte, personeel, stoor |
| `js/draw.js` | Al die grafika |
| `js/ui.js` | Knoppies, kieslyste, tutoriaal, klank en stem |
| `manifest.json` | Naam, ikoon en volskerm-instellings vir die tuisskerm |
| `sw.js` | Service worker sodat die spel offline werk |
| `icons/` | Tuisskerm-ikone |

Verander `VERSION` in `sw.js` en `mini/sw.js` elke keer as die spel verander, sodat die iPad die nuwe weergawe kry.

Geïnspireer deur die klassieke hospitaal-bestuurspeletjies; alle name, siektes en kuns is oorspronklik.

## Eina! Mini (iPhone)
'n Kleiner weergawe vir die iPhone, regop gehou: **https://dawiepieterse.github.io/eina-hospitaal/mini/**
Installeer dit op dieselfde manier: Safari → Deel → Voeg by tuisskerm. Tik weer op die oop oortjie onder om die knoppies weg te steek vir 'n groter kaart.
