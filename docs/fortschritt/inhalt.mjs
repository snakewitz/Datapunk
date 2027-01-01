// Alle Texte des Konzepts. Kleine Auszeichnung: **fett**, [Text](Link). Daraus entstehen Seite und Markdown-Datei.
export const GEHEIM = ['Besuch von einem Rivalen', 'Ein Mieter, der nie da ist', 'Ein Sender auf alter Frequenz', 'Jemand an Bord', 'Der Kern meldet sich', 'Launen der Köpfe', 'Das Finale'];
export const KURZ = [
 'Heute ist nach gut zwei Stunden fast alles bekannt. Danach werden nur noch die Zahlen größer. Im neuen Aufbau bringt jeder der elf Orte ein eigenes Problem aus der echten Servertechnik, einen neuen Verdienst und eine Erleichterung für alles, was du schon kannst.',
 'Am Spiel habe ich nichts geändert. Gebaut wird erst, wenn du Ja sagst.'];
export const SYSTEM = {
 satz: 'Du ziehst nicht mehr um, weil eine Zahl voll ist. Du ziehst um, weil du an diesem Ort etwas gelernt hast, das du am nächsten brauchst.',
 kreis: [
  ['Neuer Ort', 'Zuerst geht dir etwas leicht von der Hand, das vorher mühsam war.'],
  ['Neues Problem', 'Hier gilt eine Regel, die es nirgends sonst gibt. Dein alter Aufbau reicht nicht mehr.'],
  ['Von Hand lösen', 'Du baust, verkabelst, misst nach und probierst, bis es sitzt.'],
  ['Meisterstück', 'Eine besondere Nacht zeigt, ob dein Aufbau hält. Scheitern kostet nichts.'],
  ['Abgeben', 'Was du beherrschst, übernimmt ab jetzt ein Bauplan, eine Drohne oder jemand aus deinem Team.'],
 ],
 werte: [
  ['Geld', 'Kommt aus deinen Servern und deiner Arbeit.', 'Kauft Teile, Server und den nächsten Ort. Ein Server kostet etwa zehn Minuten Einkommen, ein Ort etwa eine Stunde.'],
  ['Können', 'Kommt aus dem, was du tust, nie aus dem Kontostand. Das erste Mal zählt am meisten. Was du länger nicht gemacht hast, zählt doppelt.', 'Jedes Level gibt einen Punkt für die Könnens-Tafel. 33 Punkte, 48 Fähigkeiten: Du bekommst nie alle, darfst aber jederzeit umstecken.'],
  ['Vertrauen', 'Kommt aus den 16 Vierteln, wenn du lieferst, was genau dieses Viertel braucht.', 'Bringt große Kunden und Großprojekte und verändert sichtbar die Stadt.'],
  ['Meisterstücke', 'Eins an jedem Ort, elf insgesamt.', 'Öffnen den nächsten Ort und am Schluss das Finale. Sie stehen für die Probleme, die du gelöst hast.'],
 ],
 tafel: [
  ['Bauen', 'Teile im laufenden Betrieb tauschen, zwei Kabel auf einmal ziehen, ein Gehäuse mit Platz für eine Karte mehr'],
  ['Leitungen', 'Kabelwege vorher als Linie sehen, Umleitungen für Notfälle speichern, Fehler am Klang erkennen'],
  ['Energie und Kälte', 'Wärme im Raum sichtbar machen, Generatoren im Takt anwerfen, kalte Reserven anlegen'],
  ['Menschen', 'Bei Angeboten nachverhandeln, zwei Leute gleichzeitig schicken, einen Kunden um Geduld bitten'],
 ],
 enden: [
  ['Der Ruhepol', 'Archiv, Garantieverträge und Mieter. Wenig Hektik, dicke Mauern, alles doppelt.'],
  ['Der Rennstall', 'Schnellleitung, Spieleserver und Auktionen. Wenige Racks, auf die Mikrosekunde getrimmt.'],
  ['Das Kraftwerk', 'Abwärme, Stromverkauf und lernende Köpfe. Groß, warm und immer im Gespräch mit der Stadt.'],
 ],
};
export const REGELN = [
 ['Jeder Ort bringt ein neues Problem, nicht nur größere Zahlen', 'In „Satisfactory“ erreichen 20 % der Besitzer Phase 3, aber nur noch 10 % Phase 4. Genau dort wachsen laut Spielern nur noch die Mengen. In „Data Center“ schließen 92 % den ersten Server an, 2,4 % haben später zwölf Kunden.'],
 ['Erst von Hand, dann abgeben', 'Google zählt Handarbeit, die sich ständig wiederholt, als Fehler im System. Das erste und zweite Mal zählt ausdrücklich nicht dazu.'],
 ['Alte Sachen bleiben nützlich', '„Old School RuneScape“ hatte zwölf Jahre nach dem Start seinen Rekord mit 240.000 Spielern gleichzeitig. Der Grundsatz dort: Was du dir verdient hast, zählt für immer.'],
 ['Viele Wege zu Geld, keiner ist der beste', 'Das Wiki von RuneScape zählt 553 Arten, Geld zu verdienen, jede mit eigenen Voraussetzungen. Bei Factorio scheiterte eine Auswahl, weil eine Seite immer besser war.'],
 ['Eine neue Sache auf einmal', 'Blizzard nennt es den „Weihnachtsbaum-Effekt“: Zu viele Aufgaben gleichzeitig, und niemand liest mehr etwas.'],
 ['Belohnen statt bestrafen', 'World of Warcraft gab nach langem Spielen nur noch 50 % Erfahrung, und alle waren wütend. Dann hieß es 200 % für Ausgeruhte und danach 100 %. Gleiche Rechnung, plötzlich beliebt.'],
 ['Man sieht das Ziel, lange bevor man es erreicht', 'Je näher ein sichtbares Ziel rückt, desto mehr strengen sich Menschen dafür an. Das ist gut untersucht.'],
 ['Die Bedingung ist selbst der Spaß', 'Zugangsaufgaben in WoW waren verhasst, wenn sie nur im Weg standen, und beliebt, wenn sie selbst ein Abenteuer waren.'],
 ['Echte Überraschungen kündigen sich nicht an, und Pech hat eine Grenze', 'Das Gehirn reagiert am stärksten auf das, womit es nicht gerechnet hat. Die Macher von Diablo 3 haben deshalb lange Pechsträhnen gezielt ausgeschlossen.'],
 ['Es gibt ein richtiges Ende, danach geht es freiwillig weiter', '„Universal Paperclips“ hat drei Akte und einen echten Schluss. Nach elf Tagen hatten es 450.000 Leute gespielt, die meisten bis zum Ende.'],
];
// tun, geld, freu, moment, technik, regel, chance, umzug
export const ORTE = [
 { tun: 'Du kurbelst deinen Strom selbst, baust den ersten Server zusammen und ziehst jedes Kabel mit der Hand. Dann meldet sich Juno, weil ihre Kasse spinnt, und du suchst zum ersten Mal einen Fehler.', geld: 'Grundversorgung für die Nudelgasse, dazu Schrott sortieren und Tickets.', freu: 'Durch das Garagentor siehst du am Kanal eine alte Luke, hinter der nachts ein Licht brennt.', moment: 'Wohnturm 9 geht ans Netz, und gegenüber gehen elf Stockwerke Licht an, eins nach dem anderen.', technik: 'Ein Server braucht Strom, Netz und Kühlung. Mehr ist es am Anfang wirklich nicht.', regel: 'Kein Strom ohne deine Hände', chance: 'Alles ist nah beieinander und verzeiht jeden Fehler', umzug: 'Nachtprobe geschafft, Wohnturm 9 am Netz' },
 { tun: 'Bei Regen steigt der Kanal. Was unten im Rack steckt, wird nass und pausiert. Du lernst, wichtige Dinge nach oben zu setzen und alles Wertvolle doppelt aufzubewahren, in zwei verschiedenen Racks.', geld: 'Archiv: Andere vertrauen dir ihre Erinnerungen an. Je länger etwas sicher liegt, desto mehr zahlt es.', freu: 'Über dem Wasser leuchtet das Netzcafé, und man hört Jubel bis in den Keller.', moment: 'Das erste Hochwasser geht zurück, und im Schlamm liegt etwas, das es nur einmal gibt.', technik: 'Die Grundregel jeder Datensicherung: mehrere Kopien, und eine davon woanders.', regel: 'Der Wasserstand steigt und fällt mit dem Wetter', chance: 'Kühles Wasser und Treibgut gibt es umsonst', umzug: 'Hochwassernacht überstanden, Vertrauen des Hafens' },
 { tun: 'Abends kommen alle auf einmal. Kurze Wege zählen plötzlich mehr als schöne. Tagsüber steckst du auf Archiv, abends auf Spiel, und du entscheidest, wann du wechselst.', geld: 'Spieleserver: am Abend viel, sonst wenig.', freu: 'Hinter den Dächern glüht ein ganzes Haus aus Glas.', moment: 'Zweihundert Spieler, eine Nacht, kein einziger Ruckler. Das ganze Café steht auf den Stühlen.', technik: 'Die Antwortzeit hängt von jedem Gerät auf dem Weg ab. Der Andrang am Abend ist bei echten Spieleservern gut vorhersehbar.', regel: 'Etwa alle zwölf Minuten eine Abendwelle', chance: 'Gäste zeigen dir sofort, wie gut du bist', umzug: 'Turnierabend geschafft, Vertrauen der Spielhallen' },
 { tun: 'Die Wärme staut sich unter dem Glas. Du drehst Racks, baust kalte und warme Gänge und öffnest Dachfenster, solange es nicht regnet. Dann merkst du, dass man Wärme auch verkaufen kann.', geld: 'Filmaufträge mit Termin und Abwärme für die Marktstände.', freu: 'Jede Nacht fährt ein Zug an einem dunklen Stellwerk vorbei.', moment: 'Auf den Hochhäusern läuft der Film, den deine Karten berechnet haben.', technik: 'Echte Rechenzentren trennen kalte und warme Gänge. In Stockholm heizt Abwärme aus Rechenzentren und anderen Betrieben rund 30.000 Wohnungen.', regel: 'Wärme bleibt im Raum, bis du ihr einen Weg baust', chance: 'Abwärme ist Geld, und die Pflanzen wachsen mit', umzug: 'Premiere geschafft, Vertrauen der Filmstudios' },
 { tun: 'Die Bahn rüttelt am Boden, lose Kabel rutschen heraus. Jeder wichtige Server bekommt zwei getrennte Wege für Strom und Netz. Deine früheren Orte werden wieder gebraucht und übernehmen je eine Aufgabe.', geld: 'Garantieverträge: Du versprichst, wie selten etwas ausfällt, und wählst selbst, wie viel du versprichst.', freu: 'Ein Turm verschwindet oben in den Wolken. Auf Etage 88 brennt kein Licht.', moment: 'Der Nachtzug fährt hell erleuchtet vorbei, nach deinem Fahrplan.', technik: 'Wichtige Server haben wirklich zwei Netzteile an zwei getrennten Stromwegen.', regel: 'Regelmäßige Erschütterungen', chance: 'Alte Orte arbeiten wieder mit', umzug: 'Steckertest bestanden, Vertrauen von Klinik und Magnetbahn' },
 { tun: 'Der Boden trägt nicht viel, also zählt jedes Rack. Du legst Glasfaser in weichen Bögen und jagst Mikrosekunden, um an der Börse schneller zu sein als vier andere. Nebenbei baust du dir erste kleine Regeln, die für dich aufpassen.', geld: 'Schnellleitung zur Börse: Nur wer vorn liegt, verdient richtig.', freu: 'Unter dir spannt sich eine Brücke mit hundert warmen Fenstern.', moment: 'Dein Name läuft über die große Tafel, zwischen den Konzernen.', technik: 'Eine Börsenfirma zahlte 14 Millionen Dollar für ein Feld, um ein paar hundert Meter Kabel zu sparen. Glasfaser verträgt keine scharfen Knicke.', regel: 'Jede Bodenplatte trägt nur ein bestimmtes Gewicht', chance: 'Die kürzeste Leitung der Stadt', umzug: 'Rennen gewonnen oder Zweiter, Vertrauen der Börse' },
 { tun: 'Du bist nicht mehr allein. Mieter bringen eigene Server und eigene Launen mit, und nachts muss es leise sein. Zum ersten Mal hilft dir jemand, und du entscheidest, was du abgibst und was du selbst machst.', geld: 'Untermieter: verlässlich, solange die Nachbarn zueinander passen.', freu: 'Auf dem höchsten Mast der Stadt blinkt ein rotes Licht, unregelmäßig.', moment: 'Eine Nacht lang sind alle Zimmer belegt, und es ist vollkommen still.', technik: 'Viele Rechenzentren vermieten genau so: Stellplatz, Strom und Kühlung, die Technik bringt der Kunde mit.', regel: 'Nachtruhe: Lautstärke zählt', chance: 'Hilfe im Team und feste Mieten', umzug: 'Volles Haus, Vertrauen der Traumsalons' },
 { tun: 'Jeder kann dich sehen, und jemand versucht hereinzukommen. Du baust einen Wall, lernst die Maschen der Angreifer und fährst zu fremden Rechenzentren, in denen alles drunter und drüber geht.', geld: 'Notfalleinsätze: hoher Lohn für deine eigene Arbeit, jedes Mal ein anderer Raum.', freu: 'Über dem Gewitter schimmert manchmal eine Kante, auf der die Sonne liegt.', moment: 'Gewitter und Großangriff in einer Nacht. Am Morgen steht der Turm noch, und du hast Strom für eine Woche.', technik: 'Dienste nach außen und das innere Netz werden getrennt. Strom- und Netzkabel stören sich, wenn sie zu dicht liegen.', regel: 'Angriffe von außen, Blitze von oben', chance: 'Blitze sind Energie, und du hörst alles', umzug: 'Sturm überstanden, Vertrauen der Stadtwache' },
 { tun: 'Dünne Luft kühlt schlecht, dafür gibt es echte Sonne. Du speicherst Energie, verkaufst sie, wenn die Stadt sie braucht, und lernst künstliche Köpfe an, die lange rechnen und keine Pause mögen.', geld: 'Stromverkauf und KI-Anlernen. Beide wollen dieselbe Energie.', freu: 'Ein Seil führt senkrecht nach oben und hört nicht auf.', moment: 'In der dunkelsten Stunde hält dein Speicher ein ganzes Viertel am Leuchten.', technik: 'In Texas bekommen große Stromverbraucher Geld dafür, dass sie bei Knappheit drosseln.', regel: 'Tag und Nacht, und Lüfter schaffen nur die Hälfte', chance: 'Sonnenstrom im Überfluss', umzug: 'Teuerste Stunde gemeistert, Vertrauen des Androidenwerks' },
 { tun: 'Ohne Luft kühlt kein Lüfter. Wärme strahlt nur über große Flügel ins All, und heiße Flügel strahlen sogar besser. Jedes Kilo muss hoch, und alte, grobe Chips halten die Strahlung aus, an der neue scheitern.', geld: 'Forschungsauktion: Institute bieten auf deine Rechenzeit, und du bestimmst den Moment.', freu: 'Der Mond steht im Fenster und wird jeden Tag ein Stück größer.', moment: 'Der Sonnensturm prasselt, zwei von drei Servern sind sich einig, und die Antwort stimmt.', technik: 'In der Raumfahrt rechnen wirklich drei Systeme dasselbe und stimmen ab.', regel: 'Keine Luft, Gewicht zählt, Umlauf mit Licht und Schatten', chance: 'Ein Blick, den sonst niemand hat, und ein Team, das unten alles führt', umzug: 'Sonnensturm überstanden, zwei Fuhren Vorrat für den Mond' },
 { tun: 'Hilfe ist weit weg. Was kaputtgeht, reparierst du mit dem, was da ist, und du bringst der Station bei, sich selbst zu heilen. Draußen wächst eine zweite Stadt, die bei null anfängt, so wie du damals.', geld: 'Mondtresor und die Kolonie.', freu: 'Am Himmel hängt ein kleiner Lichtpunkt. Das ist deine Stadt.', moment: 'Das Finale.', technik: 'Ein Signal zum Mond und zurück braucht rund zweieinhalb Sekunden. Anfang 2025 ist wirklich ein kleines Archiv-Rechenzentrum zum Mond geflogen.', regel: 'Weit weg: Nichts Schnelles kommt mehr von der Erde', chance: 'Der sicherste Ort für alles, was niemand verlieren will', umzug: 'Alle elf Meisterstücke öffnen das Finale' },
];
export const GELD = [ // [Name, ab Ort, So spielt es sich, Reiz, Haken, läuft ohne dich]
 ['Grundversorgung', 1, 'Server laufen lassen, Viertel anschließen', 'Ruhig und verlässlich', 'Wächst nur langsam', 'ja'],
 ['Schrotthandel', 1, 'Am Tisch sortieren, Brauchbares behalten', 'Geht immer, auch ohne Server', 'Nur mit deinen Händen', 'nein'],
 ['Tickets', 1, 'Nachmessen, Ursache finden, beheben', 'Jeder Fall ist anders, guter Lohn', 'Nur mit deinem Kopf', 'nein'],
 ['Archiv', 2, 'Platz einteilen, Kopien getrennt halten', 'Sehr sicher, wird mit der Zeit wertvoller', 'Platz ist knapp, am Anfang wenig Geld', 'ja'],
 ['Spieleserver', 3, 'Auf die Abendwelle vorbereiten, Karten wechseln', 'Abends richtig viel', 'Tagsüber wenig, Ruckler kosten Gäste', 'wenig'],
 ['Filmaufträge', 4, 'Eins von drei Angeboten wählen, Termin halten', 'Große Summe auf einen Schlag', 'Zu spät heißt halber Lohn, und es wird heiß', 'nein'],
 ['Abwärme', 4, 'Warme Gänge zu Abnehmern leiten', 'Geld für etwas, das sowieso anfällt', 'Nur so viel, wie du wirklich heizt', 'ja'],
 ['Garantieverträge', 5, 'Zusage wählen, doppelt absichern', 'Mehr Zusage, mehr Geld', 'Ein Ausfall kostet die Prämie', 'ja'],
 ['Schnellleitung', 6, 'Rennen gegen vier andere, Wege kürzen', 'Höchster Lohn je Server', 'Nur für wenige Server Platz, Regeln ändern sich', 'nein'],
 ['Untermieter', 7, 'Nachbarn passend zusammensetzen, Wünsche erfüllen', 'Feste Miete', 'Braucht Platz, Ruhe und gute Nachbarn', 'ja'],
 ['Notfalleinsätze', 8, 'In fremde Räume fahren und retten', 'Jedes Mal ein neuer Ort, hoher Lohn', 'Zu Hause läuft es solange ohne dich', 'nein'],
 ['Stromverkauf', 9, 'Preis beobachten, laden, abgeben', 'Starke Spitzen', 'Was du verkaufst, fehlt dir selbst', 'wenig'],
 ['KI-Anlernen', 9, 'Lange Läufe planen und beschützen', 'Viel Geld am Ende', 'Unterbrechungen werfen dich ein Stück zurück', 'wenig'],
 ['Forschungsauktion', 10, 'Gebote abwarten und zuschlagen', 'Gutes Gespür zahlt sich aus', 'Wer zu lange wartet, bekommt weniger', 'nein'],
 ['Mondtresor', 11, 'Die wichtigsten Kopien aller Kunden hüten', 'Sicher und hoch bezahlt', 'Platz und Gewicht sind kostbar', 'ja'],
 ['Kolonie', 11, 'Eine kleine Stadt von null aufbauen', 'Wächst mit jeder Kuppel', 'Braucht am Anfang mehr, als sie gibt', 'wenig'],
];
export const VIERTEL = [
 ['Nudelgasse', 1, 'einfach Strom und Netz', 'Dampf, Lichter, volle Tische'], ['Wohnturm 9', 1, 'viele kleine Anschlüsse', 'elf Stockwerke gehen an'], ['Hafen', 2, 'Archiv mit zweiter Kopie', 'Kräne fahren im Takt'], ['Spielhallen', 3, 'kurze Antwortzeit', 'Jubel bis ans Ufer'],
 ['Unterstadt', 3, 'alles, und zahlt mit alten Teilen', 'Lampen unter den Brücken'], ['Filmstudios', 4, 'Bildberechnung pünktlich', 'Trailer auf Hochhäusern'], ['Klinikviertel', 5, 'kein Ausfall, nie', 'Hubschrauber landen nachts'], ['Magnetbahn', 5, 'zwei getrennte Wege', 'Züge vor deinem Fenster'],
 ['Börse', 6, 'die schnellste Leitung', 'dein Name auf der Tafel'], ['Traumsalons', 7, 'stille, kühle Mieträume', 'schimmernde Fenster'], ['Stadtwache', 8, 'Schutz vor Angriffen', 'Blaulicht nach deinen Karten'], ['Kurogane-Labor', 8, 'niemand darf mithören', 'ein Strahl über dem Dach'],
 ['Androidenwerk', 9, 'angelernte Köpfe', 'neue Gesichter auf der Straße'], ['Orbitalaufzug', 10, 'Rechnen auf die Sekunde', 'Lichter am Seil'], ['Mondfähre', 11, 'Vorrat und Planung', 'Landelichter am Krater'], ['Der Kern', 11, 'eine Antwort', 'bleibt geheim'],
];
export const ABGEBEN = [
 ['40 saubere Kabel von Hand', 'Kabelspinne zieht kurze Standardkabel', 'kurze Antwortzeit und knifflige Wege'],
 ['25 Server gebaut', 'Bauplan kopiert deinen schönsten Server', 'Wärme und Stellung der Racks'],
 ['20 Störungen behoben', 'Schrauberdrohne übernimmt einfache Fälle', 'Fehlerketten und große Ausfälle'],
 ['Zehn Abendwellen gemeistert', 'Wenn-dann-Karte wechselt die Rollen für dich', 'Rennen um Mikrosekunden'],
 ['Ein Bauplan mit Bestnote', 'Jemand aus der Nachbarschaft baut mit', 'Mieter und ihre Launen'],
 ['Zehn Angriffe abgewehrt', 'Eine zweite Kraft fängt bekannte Maschen ab', 'Einsätze in fremden Räumen'],
 ['60 Server insgesamt', 'Ganze Racks nach Plan', 'Energie verteilen'],
 ['Drei eingespielte Leute', 'Die Orte auf der Erde laufen von allein', 'Leben ohne Luft und weit weg'],
];
export const IDEEN = [
 ['Serverrollen', 'Ja, als Grundlage', 'Ab dem Keller, danach an fast jedem Ort eine neue', 'Erst durch Rollen gibt es überhaupt Entscheidungen. Alte Server bleiben nützlich: Ein langsamer taugt gut als Archiv.'],
 ['Tickets', 'Ja, von Anfang an', 'Garage einfach, Glashaus mit zwei Ursachen, Sendeturm in fremden Räumen', 'Hier steckt das echte Fachwissen. Nachmessen statt raten, ohne dass man etwas auswendig können muss.'],
 ['Automatisierung mit Zertifikaten und Skripten', 'Ja, aber ohne Zertifikat als eigene Sammlung', 'Kabelhelfer im Netzcafé, Wenn-dann-Karten ab dem Tower, Selbstheilung auf dem Mond', 'Sie ist der Lohn für Können. Programmieren muss niemand, man steckt Karten zusammen.'],
 ['Ortsregeln', 'Ja, sie sind das Rückgrat', 'Jeder der elf Orte hat genau eine', 'Sie sorgen dafür, dass kein Ort wie der vorige spielt.'],
 ['Risiko-Verträge', 'Ja, aber nur an einer Stelle', 'Garantieverträge ab dem Stellwerk', 'Du wählst die Höhe selbst. Verlieren kannst du nur die Prämie, nie etwas Gebautes.'],
];
export const UMBAU = [
 ['Level kommt direkt aus dem Einkommen', 'Level kommt aus Können', 'gebaut neu'],
 ['Rund 14 Boni, die sich gegenseitig malnehmen (geschätzt bis zum 22-Fachen)', 'Ordnung bringt bis zu 60 %, alles zusammen höchstens das Doppelte', 'gekürzt'],
 ['13 Implantate, 5 Könnens-Werte, Chromhirn mit 14 Feldern', 'Eine Könnens-Tafel mit vier Zweigen, die neue Handgriffe gibt statt Prozente', 'vereint'],
 ['Kerne als zweite Währung', 'Entfällt. Drohnen und Helfer verdient man sich durch Können', 'gekürzt'],
 ['Aufträge, Kopfgelder und kleine Gefallen', 'Eine Auftragswand in der Kommandozentrale', 'vereint'],
 ['Drei freiwillige Ortsziele je Ort', 'Eins wird das Meisterstück, zwei bleiben freiwillige Kür mit Einzelstück', 'umgebaut'],
 ['Mieter ab Level 4', 'Im Hotel, dort mit Nachbarn und Lautstärke', 'nach hinten'],
 ['Endgegner ab den ersten Stunden', 'Als Angriffe am Sendeturm, mit erkennbaren Maschen', 'nach hinten'],
 ['Schmelze ab Level 2', 'Im Glashaus, auf dem Mond wird sie überlebenswichtig', 'nach hinten'],
 ['Neuanfang ab Level 8, mit Chrom', 'Erst nach dem Finale und freiwillig', 'nach hinten'],
 ['Netzknacker als einzelnes Minispiel', 'Umleitungen für die Abendwelle', 'neue Aufgabe'],
 ['Datenmine als einzelnes Minispiel', 'Datenrettung: beschädigte Platten aus dem Keller und aus Einsätzen', 'neue Aufgabe'],
 ['Großprojekte kosten nur Geld', 'Jede Stufe verlangt eine andere Lieferung, und man sieht sie wachsen', 'umgebaut'],
 ['Einzelstücke geben Prozente', 'Jedes kann etwas, das sonst nichts kann', 'umgebaut'],
 ['Viertel wollen alle nur mehr Leistung', 'Jedes der 16 Viertel will etwas anderes', 'umgebaut'],
 ['Über 100 Server am Ende', 'Rund 40, jeder mit Name und Aufgabe', 'gekürzt'],
 ['Fotos, Graffiti, Werkstatt, Einrichtung, Datengeist, Kurierdrohne', 'Bleiben, als Schmuck und kleine Überraschung ohne Prozente', 'bleibt'],
 ['Alle Orte, Aussichten, Minispiele, Übertakten, Ordnung, Nachbarn', 'Bleiben und bekommen feste Plätze im Verlauf', 'bleibt'],
];
export const RUECK = [
 ['alle paar Sekunden', 'Ein Stecker rastet ein, ein Licht geht an, man hört es', 'So lassen'],
 ['2 bis 5 Minuten', 'Ticket gelöst, drei Sterne, ein Paket, eine Nachricht', 'So lassen. Die Stimmung steigt beim Spielen laut einer Oxford-Auswertung vor allem in den ersten 15 Minuten, also muss der Einstieg jedes Mal sofort gelingen'],
 ['10 bis 20 Minuten', 'Ein Kauf oder eine Freischaltung', 'Käufe etwa alle 15 Minuten, Freischaltungen in der Mitte alle {A1} (zügig) bis {A2} Minuten (gründlich)'],
 ['1 bis 2 Stunden', 'Etwas, das das Spielen verändert', 'Öfter als gedacht: in der Mitte alle {S1} bis {S2} Minuten'],
 ['alle paar Stunden', 'Ein großer Moment', 'In der Mitte alle 50 Minuten, höchstens viereinhalb Stunden auseinander: etwas Sichtbares in der Stadt, ein Großprojekt, ein Meisterstück oder ein Umzug'],
];
export const SPEICHER = [
 'Dein Spielstand lädt weiter. Geräte, Möbel, Orte, Einzelstücke, Drohnen und Geschichten bleiben dir.',
 'Du landest im Kapitel deines jetzigen Ortes. Alles, was frühere Orte freischalten, ist sofort offen.',
 'Die Meisterstücke früherer Orte kannst du nachholen, wann du willst. Erst das Finale braucht alle elf.',
 'Geld wird auf die neuen Preise umgerechnet, sodass du dir genauso viel leisten kannst wie vorher. Übrige Kerne werden zu Geld.',
 'Dein Level sinkt nicht. Für jedes Level bekommst du gleich einen Punkt auf der Könnens-Tafel.',
 'Stehen bei dir mehr Server, als der neue Aufbau braucht, bleiben sie stehen. Auf Wunsch legst du mehrere alte zu einem starken zusammen.',
 'Nichts verschwindet, bevor sein neuer Platz fertig ist. Mieter und Endgegner bleiben also, bis Hotel und Sendeturm umgebaut sind.',
];
export const GEHEIMNISSE = [ // [Ort, Andeutung, Auflösung]
 ['Keller', 'Hinter einer Wand klingt es hohl.', 'Nach dem ersten großen Hochwasser bricht eine Mauer auf. Dahinter steht der alte Piratensender von Vesnas Mann Tomas, trocken und vollständig. Er braucht nur ein Teil, das es erst am Sendeturm gibt.'],
 ['Netzcafé', 'Platz 7 ist immer reserviert.', 'Dort spielt Zero. Wer den Turnierabend ohne Ruckler schafft, findet am Morgen eine Notiz auf der Tastatur.'],
 ['Glashaus', 'Eine Pflanze blüht nie.', 'Sie blüht genau eine Nacht, wenn im ganzen Haus kein Rack über 45 Grad hat. Ihr Licht färbt danach jedes Rack, das du willst.'],
 ['Stellwerk', 'Ein Zug steht in keinem Fahrplan.', 'Er hält, wenn eine Stunde lang jeder Server zwei saubere Wege hat. Im letzten Wagen liegt ein Einzelstück.'],
 ['Tower', 'Zero schreibt nachts.', 'Zero hat für Big Vanta gearbeitet und will raus. Ab dem Sendeturm gehört Zero zu deinem Team und fängt Angriffe ab, weil Zero viele davon selbst erfunden hat.'],
 ['Hotel', 'Ein Mieter zahlt und kommt nie.', 'Es ist der Kern, das alte Gehirn der Stadt. Er weiß, dass er zerfällt, und hat angefangen, sich bei dir zu verstecken, Stück für Stück.'],
 ['Sendeturm', 'Auf einer toten Frequenz knackt es.', 'Mit Tomas’ Sender spielst du für Vesna einen Walzer. Aus dem Orbit antwortet jemand: Rin, Junos verschollene Schwester.'],
 ['Wolken', 'Ein Kopf träumt.', 'Einer deiner angelernten Köpfe zeigt im Leerlauf Bilder deiner Garage. Er darf bleiben, bekommt einen Namen und redet von da an mit.'],
 ['Orbit', 'Gegenüber brennt Licht.', 'Rin betreibt dort eine kleine Station. Ihr könnt zusammenarbeiten: Ihre Station liegt immer dort in der Sonne, wo deine im Schatten ist.'],
 ['Mond', 'Jemand war schon hier.', 'Im Staub steht ein Server der allerersten Generation und läuft noch. Darauf liegt eine einzige Datei: der Bauplan des Kerns.'],
 ['Überall', 'Dein erster Server.', 'Das Spiel merkt sich, welchen Server du als allerersten gebaut hast. Er bleibt in der Garage stehen, und im Finale geht er als erster wieder an.'],
];
export const FINALE = [
 'Mitten in der Mondnacht wird der kleine Lichtpunkt am Himmel dunkel. Der Kern ist ausgefallen, und mit ihm die ganze Stadt. Du bist zu weit weg, um selbst hinzufahren.',
 'Ein Netz nach einem Totalausfall wieder hochzufahren heißt in echt [Schwarzstart](https://en.wikipedia.org/wiki/Black_start): Man braucht eine kleine Quelle, die ganz ohne fremden Strom anläuft. Genau so eine steht noch in deiner Garage. Mika hat den Schlüssel unter der Matte gefunden und fragt, ob das Rad gedreht werden soll.',
 'Von dort geht es Ort für Ort nach oben. An jedem steht jemand, den du kennst, und du führst ihre Hände: kurbeln in der Garage, die Kopien im Keller, kurze Wege im Café, zwei Wege im Stellwerk. Vom Mond aus siehst du, wie der Lichtpunkt Stück für Stück zurückkommt. Mittendrin bietet dir Big Vanta sehr viel Geld, damit du aufhörst.',
 'Zum Schluss liegt die letzte Kopie des Kerns in deinem Mondtresor, und du entscheidest: Du bringst ihn zurück. Oder du gibst jedem Viertel sein eigenes kleines Rechenzentrum. Oder dein angelernter Kopf übernimmt. Kein Ende ist falsch. Jedes verändert die Stadt sichtbar und das freie Spiel danach.'];
export const DANACH = ['Alle Orte bleiben offen, und die Stadt sieht so aus, wie du sie hinterlassen hast.', 'Neuer Sektor: Neustart mit anderen Regeln, wer mag. Die sieben vorhandenen Sektoren und das Chromhirn bekommen hier ihren Platz.', 'Kür: jeder Ort hat eine Bestnote, die man mit wenigen Servern, leise, kühl oder sparsam erreichen kann.', 'Fremde Räume: immer neue Notfalleinsätze mit steigender Schwierigkeit, auf Wunsch, ohne Tagespflicht.'];
export const RISIKEN = [
 ['Die Zeiten sind geschätzt', 'Mein Modell rechnet mit angenommenen Minuten je Aufgabe. Sind sie in echt 30 % kürzer oder 40 % länger, liegt das Finale zügig zwischen 46 und 60 Stunden und gründlich zwischen 61 und 91. Darum misst das Spiel ab dem ersten Update im Hintergrund mit, nur in deinem Spielstand.'],
 ['Es ist sehr viel Inhalt', '62 neue Spielweisen und 16 Verdienstarten. Wenn eine beim Bauen nicht gut wird, streiche ich sie lieber, als sie dünn zu machen. Zuerst fielen Mondstaub, Stromschienen und die zweite Steckkarte weg.'],
 ['Es könnte zu kompliziert werden', 'Gefährlich wird es ab dem Hotel. Dagegen hilft: immer nur eine neue Sache, jeder Ort nimmt etwas ab, und was du nicht magst, kannst du meist abgeben.'],
 ['Die Verdienstarten könnten auseinanderlaufen', 'Im Modell dauert es je nach Liebling 50 bis 54 Stunden, keiner gewinnt klar. Das liegt auch daran, dass ich für jede Art eine Obergrenze angenommen habe. Echte Spieler finden immer etwas, das ich nicht bedacht habe.'],
 ['Tickets könnten sich wiederholen', 'Ein Durchgang hat im Modell rund 170 davon. Das braucht viele Ursachen und wechselnde Bilder. Die Drohne nimmt dir ab dem Stellwerk die einfachen ab.'],
 ['Außenstellen sind technisch neu', 'Deine alten Orte müssen weiterleben, ohne den Browser zu belasten. Ich lasse sie als einfache Rechnung mitlaufen und baue sie nur auf, wenn du hingehst.'],
 ['Gäste und Helfer', 'Figuren sahen bei uns bisher nicht gut aus. Deshalb zeige ich Menschen über Spuren: Bildschirme, Tassen, Arbeitslicht, Werkzeug und echte Stimmen.'],
];
export const PLAN = [
 ['7.0', 'Garage und neuer Motor', 'Vier Fortschritte, Könnens-Tafel, Tickets, Nachtprobe, Übernahme alter Spielstände, Mitschrift der Spielzeiten, große Testrechnung mit fünf Spielertypen', 'Fühlt sich der Anfang besser an, und stimmt dein Spielstand?'],
 ['7.1', 'Keller', 'Rollenkarten, Wasserstand, Archiv, zweite Kopie', 'Macht das Einteilen Spaß?'],
 ['7.2', 'Netzcafé', 'Abendwelle, Antwortzeit, Spieleserver, Umleitungen, erstes Großprojekt', 'Danach halten wir an und vergleichen gemessene Zeiten mit dem Modell'],
 ['7.3', 'Glashaus', 'Gänge, Filmaufträge, Abwärme, Baupläne', 'Versteht man Wärme ohne Erklärung?'],
 ['7.4', 'Stellwerk', 'Zwei Wege, Garantieverträge, Außenstellen', 'Läuft es mit mehreren Orten flüssig?'],
 ['7.5', 'Tower', 'Glasfaser, Börsenrennen, Wenn-dann-Karten', 'Sind die Rennen spannend, aber nicht stressig?'],
 ['7.6', 'Hotel', 'Mieter neu, Nachtruhe, Team', 'Gibst du gern etwas ab?'],
 ['7.7', 'Sendeturm', 'Wall, Angriffe, Notfalleinsätze', 'Ist jeder fremde Raum anders genug?'],
 ['7.8', 'Wolken', 'Tag und Nacht, Speicher, Stromverkauf, lernende Köpfe', 'Ist die Wahl zwischen rechnen und verkaufen echt?'],
 ['7.9', 'Orbit', 'Strahler, Gewicht, Abstimmen zu dritt, Auktion', 'Fühlt sich All anders an als Erde?'],
 ['8.0', 'Mond', 'Entfernung, Selbstheilung, Tresor, Kolonie', 'Trägt das letzte Kapitel?'],
 ['8.1', 'Finale', 'Die letzte Nacht und die Enden', 'War es die Stunden wert?'],
 ['8.2', 'Danach', 'Neustart, Kür, freie Einsätze', 'Hast du Lust weiterzuspielen?'],
];
export const FRAGEN = [
 ['Sollen es am Ende rund 40 statt über 100 Server sein?', 'Ja. Jeder hat dann eine Aufgabe, und niemand baut hundertmal dasselbe. Was bei dir schon steht, bleibt stehen.'],
 ['Dürfen Mieter, Endgegner, Schmelze und Neuanfang später kommen als heute?', 'Ja. Sonst bleibt für die zweite Hälfte wieder nichts Neues. Dein Spielstand behält sie, bis ihr neuer Platz fertig ist.'],
 ['Soll das Spiel ein richtiges Ende mit mehreren Ausgängen bekommen, und der Neustart erst danach?', 'Ja. Danach spielst du frei weiter, so lange du willst.'],
 ['Willst du einen zweiten Speicherplatz für einen frischen Start?', 'Ja. So kannst du jedes Update von vorn testen, ohne deinen Spielstand anzufassen.'],
 ['Soll ich dir beim Bauen die Geheimnisse verschweigen?', 'Ja. Ich schreibe dann nur „eine geheime Stelle ist drin“, und du findest sie selbst. Im Testmenü lägen sie hinter einem eigenen Knopf.'],
];
export const BESTAND = [
 '**Alles hängt an einer Zahl.** Aufträge, Kopfgelder, Reparaturen und Mieten rechnen alle mit deinem laufenden Einkommen. Level kommt direkt aus dem Verdienst. Ohne jede Handarbeit dauert es im Modell 82 statt 67 Stunden, sie lohnt sich also kaum.',
 '**Vieles gibt es doppelt.** Implantate, Könnens-Werte, Chromhirn, Drohnen, Viertelkarten, Ortsziele, Einzelstücke, Großprojekte und Endgegner geben alle vor allem Prozente auf dasselbe Einkommen.',
 '**Das Neue liegt ganz vorn.** Über ein Dutzend Tätigkeiten kommen schon mit Level 1. Mieter gibt es ab Level 4, Drohnen ab 6, den Neuanfang ab 8. Danach folgt keine neue Tätigkeit mehr.',
 '**Das Ende ist leer.** Ab Level 23 gibt es nur noch neun Freischaltungen, auf Level 27 und 29 gar keine.',
 '**Orte sind Räume mit einem Prozentwert.** Jeder hat genau einen festen Bonus, und zum Umziehen reichen Level und Geld. Die drei Ziele je Ort sind freiwillig und zählen dafür nicht.',
 '**Alle 16 Viertel wollen dasselbe,** nämlich mehr Leistung.'];
