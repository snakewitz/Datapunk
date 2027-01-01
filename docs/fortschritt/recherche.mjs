// B belegt, M Meinung oder Erfahrungsbericht, V meine Vermutung. ° nur im Auszug der Suche gelesen, nicht im Original
const st = id => `https://steamcommunity.com/stats/${id}/achievements/`;
export const RECH = [
 { n: 'World of Warcraft Classic', was: [
   ['B', 'Level 1 auf 2 braucht 400 Erfahrung, Level 59 auf 60 braucht 209.800, zusammen [4.084.700](https://warcraft.wiki.gg/wiki/Experience_to_level). Der Bedarf verdoppelt sich grob alle zehn Level.'],
   ['M', 'In echt dauert das [8 bis 30 Tage reine Spielzeit](https://www.warcrafttavern.com/news/how-long-does-it-take-to-get-to-level-60-in-wow-classic-an-objective-look/).'],
   ['B', 'Tester fanden das Spiel kaputt, sobald die Aufgaben ausgingen. Am Ende wurden es [zehnmal so viele Quests wie geplant](https://www.gamesradar.com/games/world-of-warcraft/wow-veteran-says-the-mmos-devs-had-to-make-ten-times-the-amount-of-quests-as-originally-planned-to-sate-playtesters-and-now-the-game-has-38-000-of-them).'],
   ['B', 'Erfahrung für Ausgeruhte: Erst fiel sie nach langem Spielen auf 50 %, das war verhasst. Umgedreht als [200 % für Ausgeruhte](https://www.gamedeveloper.com/game-platforms/gdc-blizzard-s-core-game-design-concepts) wurde dieselbe Rechnung beliebt.'],
   ['B', 'Jeff Kaplan über eigene Fehler: [zu viele Aufgaben auf einmal, zu lange Texte](https://www.theregister.com/2009/03/27/gdc09_jeffrey_kaplan_session). Höchstens 511 Zeichen waren erlaubt, lieber wären ihm weniger gewesen.'],
   ['M', 'Das erste Reittier ab Level 40 kostete [rund 100 Gold](https://progameguides.com/wow/wow-classic-how-to-get-a-mount/), das schnelle ab 60 rund 1.000. Ein Ziel, das man bei anderen lange vorher sieht.°'],
   ['M', 'Gold kommt aus [Sammeln, Entzaubern, Auktionshaus oder Verliesen](https://www.pcgamer.com/wow-classic-gold-cheap-farming-fast-buy). Jeder Weg passt zu einer anderen Art zu spielen.'],
   ['M', '[Zugangsaufgaben](https://www.engadget.com/2012/07/05/attunements-and-why-they-must-never-return/) waren als Hürde verhasst und als Abenteuer beliebt.']],
  warum: 'Zwischen zwei Leveln passiert immer etwas: ein Punkt, ein Fundstück, ein neues Gebiet.', uns: 'Jedes Level gibt einen Punkt. Der Bedarf steigt sanft statt steil. Wer abwechselt, bekommt doppelt.', nicht: 'Wochenlanges Wiederholen derselben Kämpfe.' },
 { n: 'World of Warcraft heute', was: [
   ['B', '2012 wurde der Punkt pro Level abgeschafft, es gab nur noch einen alle 15 Level. 2022 kamen [die großen Talentbäume zurück](https://www.laptopmag.com/features/wow-dragonflight-game-director-ion-hazzikostas-discusses-new-talent-trees-and-the-fate-of-covenant-abilities), aufgeteilt in zwei getrennte Bäume.'],
   ['M', 'Geliehene Kräfte, die nach zwei Jahren verschwinden, kamen schlecht an. Die Leitung sprach danach davon, [alte Sturheit abzulegen](https://pcgamer.com/world-of-warcrafts-director-says-the-game-is-letting-go-of-old-stubbornness-after-the-fumbles-of-shadowlands).'],
   ['B', '[Tägliche Aufgaben](https://research-portal.uu.nl/en/publications/daily-quests-or-daily-pests-the-benefits-and-pitfalls-of-engageme/) können zur Pflicht werden, die man ohne Freude abarbeitet.°']],
  warum: 'Was man verdient hat, soll bleiben. Was man nur leiht, motiviert kurz und ärgert lange.', uns: 'Keine Fähigkeit verschwindet wieder. Punkte darf man jederzeit umstecken.', nicht: 'Tagesaufgaben, Saisons, zeitlich begrenzte Belohnungen.' },
 { n: 'Old School RuneScape', was: [
   ['B', 'Rekord von [240.000 Spielern gleichzeitig](https://www.gamesradar.com/games/mmo/how-did-the-most-timeless-mmo-hit-a-new-peak-of-240-000-players-12-years-after-launch-protecting-peoples-achievements-and-progression-while-preventing-fomo), zwölf Jahre nach dem Start.'],
   ['B', 'Level 99 braucht [13.034.431 Erfahrung](https://oldschool.runescape.wiki/w/Experience). Level 92 ist erst die Hälfte.'],
   ['B', '[553 Arten, Geld zu verdienen](https://oldschool.runescape.wiki/w/Money_making_guide), von 837.000 in der Stunde ohne jede Voraussetzung bis 19,6 Millionen mit mehreren Fähigkeiten über 90.']],
  warum: 'Jede Mühe zählt für immer, und man kann immer etwas anderes tun.', uns: '16 Verdienstarten nebeneinander. Alte Technik behält eine Aufgabe.', nicht: 'Die letzten Level, die so lang sind wie alle davor.' },
 { n: 'Diablo und Path of Exile', was: [
   ['B', 'Diablo 3: „Wenn wir weniger fallen lassen, müssen wir Besseres fallen lassen.“ Der erste große Gegner gibt sicher etwas Legendäres, und [lange Pechsträhnen](https://kotaku.com/how-blizzard-saved-diablo-iii-from-disaster-1797427650) wurden ausgeschlossen.'],
   ['B', 'Das Auktionshaus in Diablo 3 hat dem Spiel laut Jay Wilson [geschadet](https://pcgamer.com/diablo-3-auction-house-jay-wilson), weil man Beute kaufte statt fand.'],
   ['B', 'Path of Exile bringt [alle 13 Wochen](https://www.mmobomb.com/news/watch-grinding-gears-chris-wilson-talk-path-exile-development-gdc) eine neue Spielidee.'],
   ['B', 'Chris Wilson: Wer zu großzügig belohnt wird, [fühlt sich früher fertig](https://gamesbeat.com/path-of-exile-interview-an-expedition-into-some-big-changes/).']],
  warum: 'Seltenes ist nur wertvoll, wenn es etwas Neues kann.', uns: 'Weniger Fundstücke, jedes mit eigener Fähigkeit. Grenze für Pech.', nicht: 'Glücksspiel um Werte, Abkürzungen gegen Geld.' },
 { n: 'Stardew Valley', was: [
   ['B', '55 % der Besitzer verdienen 50.000 Gold, 32 % eine Million, 23 % stellen das Gemeindezentrum her, [2,3 % schaffen alles](' + st(413150) + ').'],
   ['M', 'Viele Ziele verschiedener Länge [überlappen sich](https://medium.com/super-jump/what-makes-a-game-about-mundane-chores-hopelessly-addictive-ab136266ebcf), eins ist immer fast fertig.°'],
   ['B', 'Der Entwickler sagt selbst, ein Spiel könne [zu viel Inhalt](https://www.npr.org/2025/01/24/g-s1-44510/the-legacy-and-future-of-the-farming-game-stardew-valley) haben.']],
  warum: 'Man geht schlafen und weiß schon, was man morgen machen will.', uns: 'Immer ein großes Ziel, daneben zwei oder drei kleine Dinge, die von allein reifen.', nicht: 'Zeitdruck durch Tagesende.' },
 { n: 'Factorio und Satisfactory', was: [
   ['B', 'In Factorio hat jeder Planet [ein eigenes Thema und eigene Regeln](https://factorio.com/blog/post/fff-373). Vier Planeten nennen die Entwickler den [besten Punkt](https://factorio.com/blog/post/fff-387) zwischen Fortschritt und Wiederholung.'],
   ['B', '„[Die beste Strategie muss Spaß machen.](https://factorio.com/blog/post/fff-376)“ Eine Auswahl zwischen zwei Wegen fiel weg, weil man [ohnehin beide brauchte](https://factorio.com/blog/post/fff-275).'],
   ['B', 'Satisfactory: [Phase 1 schaffen 45 %, Phase 2 30 %, Phase 3 20 %, Phase 4 9,7 %](' + st(526870) + ').'],
   ['M', 'Spieler beschreiben genau dort [„60 bis 70 Stunden süchtig, dann zieht es sich“](https://steamcommunity.com/app/526870/discussions/0/4629230764944328224), weil sich nichts mehr wirklich ändert.'],
   ['M', 'Der Sieg in Space Age wird als [enttäuschend](https://forums.factorio.com/viewtopic.php?p=646542) beschrieben.'],
   ['V', 'Von denen, die den ersten neuen Planeten erreichen, sehen laut [Steam](' + st(427520) + ') rund vier von fünf auch den dritten. Neue Regeln halten offenbar besser als größere Mengen.']],
  warum: 'Eine neue Stufe ist ein neues Problem, und Automatisierung ist der Lohn.', uns: 'Jeder Ort hat eine eigene Regel. Was man kann, wird abgegeben. Das Finale verwendet alles noch einmal.', nicht: 'Mengen als einziges Ziel, alte Standorte ohne Nutzen.' },
 { n: 'PowerWash Simulator und Viscera Cleanup Detail', was: [
   ['B', '[19,6 % beenden die Karriere](' + st(1290000) + '), für so ein Spiel sehr viel. Jeder Auftrag ist ein neues Ding.'],
   ['B', 'Oxford hat [67.328 Spielsitzungen](https://www.ox.ac.uk/news/2024-09-25-new-study-reveals-positive-mood-changes-during-video-game-play) ausgewertet: Bei 72 % steigt die Stimmung, vor allem in den ersten 15 Minuten.'],
   ['B', 'Die Macher verzichten bewusst auf [Zeitdruck](https://kotaku.com/powerwash-sim-devs-on-making-cleaning-fun-advanced-cro-1847319502) und zeigen jeden Erfolg sofort.'],
   ['M', 'Viscera: [„keine Belohnung für echte Mühe“](https://steamcommunity.com/app/246900/negativereviews/), fühlt sich schnell wie Arbeit an.']],
  warum: 'Sofort sichtbares Ergebnis, ruhiges Tempo, klares Ende je Auftrag.', uns: 'Ordnung bleibt der größte einzelne Bonus. Gründliche Spieler werden sichtbar belohnt.', nicht: 'Dass ein Missgeschick fertige Arbeit zerstört.' },
 { n: 'Data Center, PC Building Simulator, Supermarket Simulator', was: [
   ['B', 'Data Center: [erster Server 92 %, erster Kunde fertig 21 %, zwölf Kunden 2,4 %, alle 0,2 %](' + st(4170200) + ').'],
   ['M', 'Dazu die Kritik: [„Hast du einen Kunden gemacht, hast du alle gemacht.“](https://steamcommunity.com/app/4170200/negativereviews/) Gewünscht werden Engpässe, Kühlung, doppelte Absicherung und Automatisierung.'],
   ['B', 'PC Building Simulator: [10 Aufträge 60 %, 100 Aufträge 11 %, 500 Aufträge 1,9 %](' + st(621060) + ').'],
   ['M', 'Teil 2 verkauft ein Werkzeug genau dann, wenn man [genug Schrauben gedreht hat](https://www.nme.com/reviews/pc-building-simulator-2-review-3327300).'],
   ['M', 'Im Supermarkt wünschen sich Spieler, das [Einräumen endlich abgeben](https://steamcommunity.com/app/2670630/discussions/0/4413047527584688437) zu können, um mehr zu lenken.']],
  warum: 'Handarbeit ist schön, solange sie etwas Neues zeigt.', uns: 'Das ist unser direkter Nachbar, und die Spieler dort wünschen sich fast genau unsere Ortsregeln.', nicht: 'Geräte, die ständig kaputtgehen, nur damit man etwas zu tun hat.' },
 { n: 'Cookie Clicker und Antimatter Dimensions', was: [
   ['B', 'Cookie Clicker: Jedes Gebäude wird [15 % teurer](https://cookieclicker.wiki.gg/wiki/Ascension_guide). 58 % der Besitzer starten [mindestens einmal neu](' + st(1454400) + ').'],
   ['B', 'Antimatter Dimensions: [Erste Schicht 48 %, zweite 20 %, dritte rund 12 %, Ende 5,9 %](' + st(1399720) + '). Jede Schicht ändert die Regeln.'],
   ['M', 'Kritik: [„gletscherlangsam“](https://steamcommunity.com/app/1399720/negativereviews/), und die letzte Herausforderung nimmt einem die Automatisierung wieder weg.']],
  warum: 'Neustarts tragen, wenn danach andere Regeln gelten.', uns: 'Neustart nur nach dem Finale, immer mit anderen Regeln. Erleichterungen nehmen wir nie wieder weg.', nicht: 'Neustart als Pflicht, Warten als Inhalt.' },
 { n: 'Kittens Game, Universal Paperclips, A Dark Room, Candy Box', was: [
   ['M', 'Kittens Game: [Entscheidungen ändern das Spiel, statt es nur schneller zu machen](https://steamcommunity.com/app/1097410/positivereviews/), sagt jemand nach 2.833 Stunden.'],
   ['B', 'Universal Paperclips: [drei Akte mit wechselnden Regeln und ein echtes Ende](https://en.wikipedia.org/wiki/Universal_Paperclips).'],
   ['B', 'A Dark Room: Manche hören auf, [bevor es sich öffnet](https://www.pocketgamer.biz/shedding-light-the-making-of-a-dark-room).'],
   ['B', 'Candy Box: „[Erst ist da nichts, dann wächst es](https://kotaku.com/candy-box-a-game-thats-simple-sweet-and-strangely-c-492318079)“, das ist der Lieblingsteil des Machers.']],
  warum: 'Man will wissen, was das Spiel noch versteckt.', uns: 'Früh andeuten, dass mehr kommt: die Luke am Kanal, der Zug ohne Fahrplan, das blinkende Licht.', nicht: 'Den Einstieg so leer zu lassen, dass Leute vorher gehen.' },
 { n: 'Trimps und „The Math of Idle Games“', was: [
   ['B', 'Anthony Pecorella: Kosten wachsen immer schneller als der Ertrag, darum wird [jedes Spiel dieser Art von allein zäh](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i). Neue Stufen müssen dagegenhalten.'],
   ['B', 'Ist das Neueste immer das Beste, [gibt es nichts mehr zu entscheiden](https://www.slideshare.net/slideshow/quest-for-progress-gdc-europe-2016/65405507). „Glatte Kurven sind langweilig.“'],
   ['B', 'Große Zahlen allein [reizen kaum noch](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii).'],
   ['M', 'Trimps: Erst sind die Lager nach Minuten voll, später nach Stunden. Dann [verlief sich der Autor](https://gamedeveloper.com/design/incremental-game-review-trimps).']],
  warum: 'Wellen aus schnell, zäh und Durchbruch fühlen sich besser an als eine gerade Linie.', uns: 'Nach jedem Umzug geht es kurz sehr leicht, dann kommt das neue Problem.', nicht: 'Dass die neueste Technik immer alles andere ersetzt.' },
 { n: 'Psychologie', was: [
   ['B', 'Das Belohnungssystem reagiert vor allem auf [Abweichungen von der Erwartung](https://pmc.ncbi.nlm.nih.gov/articles/PMC4826767/).'],
   ['B', 'Kurz vor dem Ziel [strengen sich Menschen mehr an](https://business.columbia.edu/sites/default/files-efs/pubfiles/1200/goalgradient.pdf).'],
   ['B', 'Erwartete Belohnungen können die eigene Freude [verdrängen](https://pubmed.ncbi.nlm.nih.gov/10589297/), das zeigen 128 Studien.'],
   ['B', 'Freude am Spielen hängt an [Können, Freiheit und Verbundenheit](https://www.rochester.edu/news/printable.php?id=2719).'],
   ['B', 'Dass offene Aufgaben besser im Gedächtnis bleiben, ließ sich [nicht bestätigen](https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html). Man nimmt sie aber gern wieder auf.']],
  warum: 'Gewöhnung frisst jede Belohnung, Abwechslung bringt sie zurück.', uns: 'Überraschungen ohne Ankündigung, Könnens-Bonus für Abwechslung, sichtbare Nähe zum Ziel.', nicht: 'Druck, Strafen für Pausen, Angst etwas zu verpassen.' },
 { n: 'Echte Rechenzentren', was: [
   ['B', '[Google](https://sre.google/sre-book/eliminating-toil/) begrenzt wiederkehrende Handarbeit auf die Hälfte der Arbeitszeit.'],
   ['B', '[Spieleserver](https://static.usenix.org/event/imc05/tech/full_papers/chambers/chambers_html/node16.html) haben einen vorhersehbaren Tagesverlauf.'],
   ['B', '[Kalte und warme Gänge](https://en.wikipedia.org/wiki/Data_center) sind Standard. [Stockholm](https://eu-mayors.ec.europa.eu/en/news/stockholm-sweden-heat-recovery-data-centres) heizt mit Abwärme aus Rechenzentren, zusammen mit anderen Betrieben rund [30.000 Wohnungen](https://www.weforum.org/stories/2025/06/sustainable-data-centre-heating/).°'],
   ['B', 'An der Börse zählt [jede Mikrosekunde](https://www.lrb.co.uk/v41/n05/donald-mackenzie/just-how-fast).'],
   ['B', 'In Texas bekommen Rechenzentren [Geld fürs Drosseln](https://www.eia.gov/todayinenergy/detail.php?id=63344).°'],
   ['B', 'Raumfahrt: [drei Systeme stimmen ab](https://en.wikipedia.org/wiki/Radiation_hardening), Wärme geht nur über [Strahlerflächen](https://satnews.com/2026/03/17/the-physics-wall-orbiting-data-centers-face-a-massive-cooling-challenge/) weg, rund 1.200 Quadratmeter für ein Megawatt.'],
   ['B', '2025 flog ein [Archiv-Rechenzentrum zum Mond](https://spectrum.ieee.org/data-center-on-the-moon), nur ein Kilo schwer.']],
  warum: 'Die echte Technik liefert von allein elf verschiedene Probleme.', uns: 'Fast jede Ortsregel gibt es wirklich. Man lernt nebenbei etwas.', nicht: 'Fachwörter ohne Erklärung.' },
];
