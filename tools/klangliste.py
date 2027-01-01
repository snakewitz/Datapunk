# Welche Stelle welcher Aufnahme wird welcher Klang: Name: [(Datei, Sekunde, Dauer, Optionen)]. band = Bandrauschen mindern
I = lambda n: f'iowa/foundobjects1_{n}.aif*'; RED = lambda n: f'roh/*{n}*'; K = lambda n: f'npm/game-sound-effects/package/public/sounds/{n}.mp3'; W = lambda n: f'npm/media-cut-workbench-sounds-sfx/package/audio/{n}-*.wav'
B = {'band': 1}; many = lambda f, T, d, o=None: [(f, t, d if not isinstance(t, tuple) else t[1], o or {}) if not isinstance(t, tuple) else (f, t[0], t[1], o or {}) for t in T]
S = 'npm/supersonic-scsynth-samples/package/samples/'
FX = {
    # Bedienen: echte Tastenschalter, Kippschalter und Relais
    'taste': [(f'taste:{s}/default/down', i, 0) for s in ('topre', 'drop-holy-panda', 'novelkeys-cream') for i in range(5)],
    'tasteauf': [(f'taste:{s}/default/up', 0, 0) for s in ('topre', 'drop-holy-panda', 'novelkeys-cream', 'ibm-buckling-spring', 'gateron-ink-black')],
    'tief': [(f'taste:{s}/{k}/down', 0, 0) for s, k in (('novelkeys-cream', 'Space'), ('novelkeys-cream', 'Enter'), ('topre', 'Space'), ('topre', 'Enter'), ('drop-holy-panda', 'Enter'), ('topre', 'Backspace'))],
    'schalter': [(K(f'ui-audio/switch{i}'), 0, .45, {'lp': 9000}) for i in (10, 11, 15, 16, 17, 19, 21, 23, 25, 26)],
    'licht': many(RED('MECHSwtch'), [(1.5, .3), (2.24, .25), (3.03, .3), (3.79, .25), (4.41, .25)], 0, B),
    'relais': many(RED('MECHClik'), [(6.46, .2), (8.15, .16), (10.45, .16), (12.65, .16), (15.76, .26), (19.46, .26)], 0, B),
    'riegel': many(RED('MECHLock'), [(2.42, .3), (2.88, .25), (4.21, .22), (17.01, .24), (18.26, .3), (20.13, .28), (22.1, .3), (23.3, .25), (25.6, .26), (26.05, .2)], 0, B),
    'klinke': many(RED('R30_22'), [(12.67, .3), (14.5, .3), (17.98, .22), (35.93, .3)], 0, B) + many(I('MechanicalMetals'), [(46.8, .32), (48.1, .35), (52.33, .35), (55.4, .45)], 0),
    # Stecken und Ziehen
    'stecker': many(I('Rubber'), [.72, 1.5, 2.98, 3.65, 5.99, 8.24, 23.39, 24.55], .12, {'hp': 60}),
    'plastik': many(RED('R16_39'), [(7.4, .24), (14.16, .2), (6.72, .3), (8.86, .3), (9.62, .24)], 0, B),
    'hoerer': many(RED('R20_19'), [(7.48, .28), (8.82, .24), (10.26, .24), (13.33, .32), (14.97, .22), (16.53, .26)], 0, B),
    'korken': many(RED('R30_41'), [(1.82, .32), (3.48, .26), (5.79, .24), (7.19, .24), (8.91, .3)], 0, B),
    'gummiband': many(I('RubberBands'), [(7.37, .32), (10.88, .4), (31.15, .26), (33.87, .22), (35.34, .24), (36.88, .2), (39.12, .3)], 0),
    'binder': many(I('Combs'), [(3.1, .24), (5.3, .2), (10.57, .24), (13.36, .32), (14.76, .3), (43.72, .5), (33.9, .3), (39.4, .42)], 0, {'lp': 11000}), # Kamm klingt wie ein Kabelbinder, der zugezogen wird
    # Einbauen: Schublade, Schienen, Stahl
    'einschub': [(RED('R16_38'), 7.62, 1.25, B), (RED('R16_38'), 15.68, 1.35, B)],
    'lade': [(RED('R16_38'), 8.28, .55, B), (RED('R16_38'), 16.62, .5, B), (RED('R16_38'), 26.82, .5, B)],
    'schiene': many(I('MechanicalMetals'), [(34.78, .5), (39.36, .4), (41.3, .7), (43.06, .36), (27.1, .5), (29.5, .4)], 0, {'lp': 9000}),
    'stahl': many(RED('METLImpt_Metal_hits'), [(.53, .6), (2.86, .6), (5.1, .5), (8.03, .55), (10.37, .55), (12.78, .42), (15.27, .36)], 0, B),
    'blech': many(RED('R08_55'), [(.97, .5), (4.15, .7), (7.8, .9), (5.47, .3)], 0, B) + [(RED('R16_31'), .28, 1.4, B)],
    'dose': many(I('SmallMetals'), [(12.38, .5), (14.6, .24), (16.46, .5), (18.16, .28), (19.95, .5), (21.73, .24), (22.96, .4)], 0),
    'wumms': many(I('Fabric'), [(17.63, .44), (19.36, .44), (20.9, .34), (25.43, .44), (26.98, .5), (28.53, .44)], 0, {'hp': 30}) + [(I('Wood1'), 18.18, .56, {'hp': 30})],
    'karton': many(I('Cardboard2'), [(8.07, .16), (9.27, .16), (10.35, .22)], 0) + many(I('PackingCardboard'), [(9.68, .42), (13.0, .36), (16.97, .34)], 0),
    'holz': many(I('Wood1'), [(8.25, .5), (9.97, .34), (11.14, .2), (6.07, .28)], 0),
    'druck': [(RED('R29_27'), .55, 1.1, {'hp': 28}), (RED('R29_27'), 6.3, 1.7, {'hp': 28}), (RED('R29_27'), 9.44, 1.3, {'hp': 28}), (RED('R29_27'), 11.09, 1.6, {'hp': 28})],
    # Werkzeug und Antrieb
    'ratsche': many(RED('R18_01'), [(9.6, .16), (10.52, .18), (16.0, .26), (19.08, .2), (20.36, .24), (3.02, .12)], 0, B) + [(W(133), 0, .2, {})],
    'anriss': many(RED('crank_car'), [(.95, .8), (2.95, .9), (3.95, .8), (4.95, .8), (5.95, .9), (6.95, .8)], 0, {'aus': .12}), 'husten': [(RED('crank_car'), 15, 1.9, {'aus': .4}), (RED('crank_car'), 16.5, 2.2, {'aus': .5})], 'motoran': [(RED('R05_48'), 5, 5.4, {'aus': 2.2, 'weich': 1})], 'tuckern': [(RED('go_cart'), 4, 3.2, {'aus': 1.6, 'ein': .25, 'weich': 1})],
    'surren': [(I('MechanicalMetals'), 9.8, .95, {'lp': 12000}), (I('MechanicalMetals'), 11.75, 1.1, {'lp': 12000}), (RED('R18_19'), .54, .8, B), (RED('R18_19'), 2.55, 1.3, B)],
    'servo': [(RED('MOTRSrvo'), a, d, {'band': 1, 'ein': .03, 'aus': .12, 'weich': 1, 'hp': 120}) for a, d in ((1.0, .5), (4.2, .6), (9.1, .55), (19.68, .7), (21.2, .5), (26.1, .9))],
    'bohrer': [(K('opengameart/drill-2'), 0, 1.0, {'aus': .2}), (K('opengameart/drill-1'), .02, 1.3, {'aus': .3})],
    # Luft, Strom, Schwung
    'luft': many(RED('AIRBrst_Steam'), [(.1, .75), (1.27, .8), (3.48, .74), (4.52, .66), (6.59, .68), (9.94, .76), (11.09, .85), (14.4, .9)], 0, {'band': 1, 'hp': 120, 'aus': .1}),
    'spray': [(RED('AIRHiss'), a, .3, {'band': 1, 'ein': .012, 'aus': .1, 'hp': 300, 'weich': 1}) for a in (8.2, 9.3, 15.2, 19.5, 25.1, 27.3)],
    'funke': many(RED('ELECArc'), [(14.93, .28), (17.76, .24), (15.63, .5), (27.6, .6), (8.6, .3), (12.1, .34), (22.8, .28)], 0, {'hp': 260, 'band': 1}),
    'wusch': [(W('001'), 0, .4, {}), (W('002'), 0, .5, {}), (W('003'), 0, .4, {}), (I('Swooshes'), 35.35, .95, {'aus': .1}), (I('Swooshes'), 37.88, .72, {'aus': .1}), (I('Swooshes'), 23.36, .95, {'aus': .1})],
    'schwung': [(W('008'), 0, .15, {}), (W('009'), 0, .4, {}), (W('005'), 0, .9, {'aus': .1})],
    # Kleinteile, Geld, Papier
    'muenze': many(I('SmallMetals'), [73.5, 74.72, 75.89, 77.04, 78.16], .22, {'lp': 11000}) + [(K('rpg-audio/handleCoins2'), 0, .34, {})],
    'muenzen': [(K('rpg-audio/handleCoins'), 0, .85, {}), (RED('R15_81'), .3, .95, B), (RED('R15_81'), 1.15, .9, B), (RED('R15_81'), 2.52, 1.2, B)],
    'kasse': [(K('opengameart/cash-1'), 0, 1.35, {'aus': .3})],
    'papier': many(RED('R17_54'), [(2.5, .34), (3.23, .26), (9.22, .5), (10.75, .46)], 0, B) + [(K(f'rpg-audio/bookFlip{i}'), 0, .7, {}) for i in (2, 3)],
    'stoff': [(K(f'rpg-audio/cloth{i}'), 0, .6, {}) for i in (1, 2, 3, 4)],
    'scherben': [(RED('METLCrsh'), 0, 1.7, {'band': 1, 'aus': .3}), (RED('METLCrsh'), 1.3, 1.6, {'band': 1, 'aus': .4})],
    'krach': [(RED('METLImpt_Metal_objects'), 0, 2.2, {'band': 1, 'aus': .4}), (RED('METLMvmt_Moving'), .14, 1.5, {'band': 1, 'aus': .3})],
    'knack': [(K('rpg-audio/chop'), 0, .25, {})] + many(RED('R16_40'), [(4.33, .3), (6.46, .3), (7.33, .3)], 0, B),
    'platz': many(RED('R04_31'), [(2.94, .3), (3.97, .36), (5.64, .32), (7.29, .34)], 0, B), 'konfetti': [(W(181), 0, .6, {}), (W(182), 0, .5, {})],
    'schritt': [(K(f'rpg-audio/footstep0{i}'), 0, .3, {'lp': 3800}) for i in range(10)],
    'foto': [(K('opengameart/camera-1'), 0, 1.38, {})], 'knarz': [(K(f'rpg-audio/creak{i}'), 0, .8, {}) for i in (1, 2, 3)] + many(RED('CREAKS_Boat_creaking.'), [(8.66, 1.1), (10.34, .55), (2.2, 1.6)], 0, B),
    'blub': [(K(f'opengameart/bubbles-{i}'), 0, .6, {}) for i in (2, 3, 5)], 'wahl': [(RED('R18_23'), a, d, {'aus': .1}) for a, d in ((11.33, .9), (12.95, .75), (9.1, .8), (33.2, .9))],
    # Hochwasser: hineinplatschen, waten, der Schwall am Anfang und das Gurgeln beim Ablaufen
    'platsch': many(RED('R23_09'), [(.35, .85), (2.15, .9), (3.75, .85)], 0, {'hp': 70, 'aus': .25}) + many(RED('R23_10'), [(.55, .5), (1.35, .5), (6.35, .5), (10.3, .5)], 0, {'hp': 70, 'aus': .2}),
    'wate': many(RED('R23_06'), [(.55, .62), (1.75, .6), (3.1, .6), (3.85, .62), (5.5, .6), (6.7, .55)], 0, {'hp': 60, 'lp': 5200, 'aus': .22, 'ein': .04, 'weich': 1}),
    # Netzcafé: Jubel und Raunen im Saal
    'jubel': [(RED('R02_15'), .9, 3.7, {'aus': 1.3, 'weich': 1, 'ein': .03}), (RED('R15_62'), 5.8, 4.1, {'aus': 1.3, 'weich': 1, 'ein': .05}), (RED('R07_42'), .4, 7, {'aus': 2.2, 'weich': 1, 'ein': .05})], 'raunen': [(RED('R27_20'), t, 1.5, {'aus': .6, 'weich': 1, 'ein': .03}) for t in (.9, 14, 23.4)],
    'schwall': [(RED('WATRSplsh_Swim'), .5, 4.2, {'ein': .5, 'aus': 1.4, 'weich': 1, 'lp': 7000})], 'gurgel': [(RED('R13_57'), .6, 6.5, {'ein': .25, 'aus': 2.2, 'weich': 1})],
    'tropfen': many(RED('aporee_15326'), [(5.59, .3), (6.93, .32), (10.5, .36), (17.52, .4), (28.9, .3), (32.17, .36), (82.45, .4), (98.55, .4), (99.51, .5), (112.08, .5), (121.87, .36), (128.28, .16)], 0, {'band': 1, 'hp': 200, 'aus': .1}),
    'katze': [(K('opengameart/cat-1'), 0, .9, {}), (K('opengameart/cat-2'), 0, 1.3, {'aus': .2}), (K('opengameart/cat-3'), 0, 2, {'aus': .2})], 'schaf': [(K(f'opengameart/sheep-{i}'), 0, 1, {'aus': .1}) for i in (1, 2, 3)],
    'frosch': [(K(f'opengameart/frog-{i}'), 0, 1.1, {}) for i in (1, 2, 3, 4)], 'ente': [(K('freesound/duck-1'), 0, .25, {})], 'fernschreiber': [(RED('COMTelm_Teletype'), a, .9, {'band': 1, 'ein': .02, 'aus': .1, 'weich': 1}) for a in (2, 6, 10)],
}
# Instrumente: aus chromatischen Tonleitern einzelne Töne, Tonhöhe (Hz) steht dabei
def top(y): # Tonhöhe als stärkster Teilton, bei tiefen Saiten als Abstand der Teiltöne
    y = np.pad(y, (0, max(0, 57600 - len(y))))[1200:49200]; n = 1 << 18; S = np.abs(np.fft.rfft(y * np.hanning(len(y)), n)); f = np.fft.rfftfreq(n, 1 / SR); b = (f > 38) & (f < 2200); g = f[b][::3]; H = sum(np.interp(g * h, f, S) ** .5 / h ** .3 for h in (1, 2, 3)); return g[np.argmax(H)]
def ton(p, first, count, i, d, o=None):
    def f():
        x, on = notes(p, first, count); f1 = 440 * 2 ** ((first + i - 69) / 12); i_ = min(range(len(on)), key=lambda k: abs(1200 * np.log2(top(x[on[k]:on[k] + 57600]) / f1)) + abs(k - i) * 5); assert abs(1200 * np.log2(top(x[on[i_]:on[i_] + 57600]) / f1)) < 45, f'{p} Ton {i} nicht gefunden'
        f0 = 440 * 2 ** ((first + i - 69) / 12); y = x[on[i_]:on[i_] + int(d * SR)].copy(); hz, rein = pitch(y, f0); y = y[max(0, int(np.argmax(np.abs(y) > np.abs(y).max() * .05)) - 60):]; n = int(d * .5 * SR); y = y[:min(len(y), int(d * SR))]; n = min(n, len(y)); y[-n:] *= np.linspace(1, 0, n) ** 1.5
        L = 4800; y = filt(y, 40); y *= min(.15 / np.sqrt(np.convolve(y * y, np.ones(L) / L, 'same').max()), .92 / np.abs(y).max()); return y, round(float(hz), 2)
    return f
def einzel(p, midi, d, t=0, ein=.004): # einzelner Ton aus einer Datei
    def f():
        x = raw(p)[int(t * SR):]; k = max(0, int(np.argmax(np.abs(x) > np.abs(x).max() * .05)) - 90); y = x[k:k + int(d * SR)].copy(); f0 = 440 * 2 ** ((midi - 69) / 12); hz, _ = pitch(np.pad(y, (0, SR)), f0) if midi else (0, 0); n = int(len(y) * .45); y[-n:] *= np.linspace(1, 0, n) ** 1.5; h = int(ein * SR); y[:h] *= np.linspace(0, 1, h)
        L = 4800; y = filt(y, 30); y *= min(.15 / np.sqrt(np.convolve(y * y, np.ones(L) / L, 'same').max()), .92 / np.abs(y).max()); return y, round(float(hz), 2)
    return f
MA = 'iowa/marimba_Marimba.yarn.mf.{}.aif'; VI = 'iowa/vibraphone_Vibraphone.sustain.mf.{}.aif'; DB = 'iowa/doublebass_Bass.pizz.mf.{}.aiff'; VS = 'npm/_minicut_music-samples-2/package/VSCO-2-CE/'; P1 = 'npm/_minicut_music-samples-*/package/VSCO-2-CE/'
NOTE = {
    'marimba': [ton(MA.format(n), m, 12, i, 1.3) for n, m in (('C3B3', 48), ('C4B4', 60), ('C5B5', 72)) for i in (0, 4, 8)] + [ton(MA.format('C6B6'), 84, 12, i, .8) for i in (0, 5)],
    'vibra': [ton(VI.format(n), m, 12, i, 3) for n, m in (('C3B3', 48), ('C4B4', 60), ('C5B5', 72)) for i in (0, 4, 8)] + [ton(VI.format('C6F6'), 84, 6, 0, 2.4)],
    'crotal': [einzel(f'iowa/crotales_crotale.{n}.ff.aif', m, 2.6, 0, .001) for n, m in (('C6', 84), ('G6', 91), ('E7', 100))],
    'bass': [ton(DB.format('sulE.E1B1'), 28, 8, i, 2.2) for i in (0, 4, 7)] + [ton(DB.format('sulA.C2B2'), 36, 12, i, 2.2) for i in (2, 6, 10)] + [ton(DB.format('sulG.C3B3'), 48, 12, i, 1.8) for i in (2, 6)],
    'cello': [einzel(VS + f'Strings/Cello Section/susvib/susvib_{n}_v1_1.wav', m, 6, 0, .05) for n, m in (('C1', 36), ('G1', 43), ('D2', 50), ('A2', 57), ('E3', 64), ('B3', 71))],
    'geige': [einzel(VS + f'Strings/Violin Section/susVib/VlnEns_susVib_{n}_v1.wav', m, 6, 0, .05) for n, m in (('A3', 69), ('E4', 76))],
    'klavier': [einzel(P1 + f'Keys/Upright Piano/Player_dyn2_rr1_0{n:02d}.wav', m, 4) for n, m in ((10, 41), (14, 49), (18, 57), (22, 65), (26, 73), (30, 81))], 'pauke': [einzel(VS + 'VSCO 1 Percussion/drums/bass/' + n, 0, 1.6) for n in ('bdrum_mp_1.wav', 'bdrum_mp_2.wav', 'bdrum_ff_1.wav')],
    'ride': [einzel(f'iowa/cymbals_21ride.stick.normal.{n}.aif', 0, 2.2) for n in ('pp', 'mf')], 'hihat': [einzel(f'iowa/cymbals_hihat.footclose.{n}.aif', 0, .5) for n in ('pp', 'mf')], 'besen': [einzel(S + n + '.flac', 0, .4) for n in ('drum_snare_soft', 'sn_dolf')], 'triangel': [einzel('iowa/handpercussion_8triangle.mf.aif', 0, 2)], 'holzblock': [einzel('iowa/handpercussion_clave1.mf.aif', 0, .3)],
}
# Ferne, lange Klänge, erst nach dem Start geladen
fern = lambda f, t, d, **o: (RED(f), t, d, {'aus': 1.2, 'ein': .02, 'hp': 28, **o})
FERN = {
    'donner': [fern('R30_28', 0, 10), fern('R30_30', 0, 13), fern('R22_13', 6.6, 14), fern('THUN_Thunderclap_strong_but', 0, 10), fern('THUN_Thunder_claps_with', 0, 14)], 'grollen': [fern('THUN_Rolling', 0, 14, ein=.6, aus=3), fern('THUN_Thunder_long', 0, 14, ein=.6, aus=3), fern('THUN_Thunderclap_strong_dis', 0, 10, ein=.3, aus=2)],
    'feuerwerk': [fern('FRWKComr_L', a, d, ein=.004, aus=.8, lp=1600) for a, d in ((3.12, 1.3), (5.3, 1.4), (7.7, 1.5), (9.9, 1.4), (12, 1.3))], 'bahn': [fern('R08_20', 0, 13, ein=2.5, aus=3, weich=1)], 'horn': [fern('HORNAir_Fog_horn_with', 0, 9), fern('HORNAir_Two', 0, 2.8, aus=.4)],
    'auto': [fern('Light_traffic', a, 9, ein=3, aus=3.5, weich=1, hp=90) for a in (24, 55, 64)], 'ping': [fern('BOATSub_Sonar_ping.', 0, 1.5, aus=.6)], 'durchsage': [fern('Blowers', a, 5, ein=.15, aus=.5, weich=1, hp=350, lp=2600) for a in (20,)], 'scheppern': [fern('Banging_around', a, d, aus=.5) for a, d in ((6.8, 1), (50.4, .9), (78.3, 1), (51.5, 2.2), (113.3, 1.7))], 'dampf': [fern('R17_34', 2, 4, aus=1.5, ein=.2), fern('R19_40', 1, 5, aus=1.5, ein=.2)], 'skala': [fern('COMRadio', a, 3, aus=.4, ein=.05) for a in (4, 24, 46, 64)],
}
# Betten: nahtlose Schleifen je Ort und Wetter. ruhe = wie stark Lautstärkeschwankungen geglättet werden
BETT = {
    'server': (RED('aporee_19027'), 20, 26), 'trafo': (RED('aporee_33854'), 20, 18, {'kb': 48}), 'summen': (RED('R21_41'), 12, 18, {'kb': 40}),
    'regen': (RED('aporee_73657'), 30, 30, {'kb': 80, 'ruhe': .6}), 'dach': (RED('aporee_61629'), 200, 26, {'ruhe': .5}), 'nah': (RED('aporee_71303'), 30, 30, {'kb': 80, 'ruhe': .4}), 'rinne': (RED('aporee_23977'), 12, 26, {'ruhe': .4}),
    'wind': (RED('WIND_Gusty'), 0, 18, {'kb': 48, 'ruhe': .2}), 'heulen': (RED('WIND_Whistling'), 6, 26, {'kb': 48, 'ruhe': .2}), 'stadt': (RED('Distant_traffic_rumble'), 8, 26, {'kb': 48, 'ruhe': .7}), 'nacht': (RED('aporee_13544'), 40, 30, {'ruhe': .6}),
    'cafe': (RED('AMBRest_Cafe'), 10, 30, {'ruhe': .6}), 'saal': (RED('Medium_party_crowd'), 12, 30, {'ruhe': .7}), 'lobby': (RED('AMBPubl_Large'), .5, 19, {'ruhe': .5}), 'kueche': (RED('AMBRest_Restaurant'), 4, 30, {'ruhe': .6}), 'halle': (RED('AMBInd_Factory'), 1, 16, {'kb': 48}), 'luefter': (RED('MACHHvac'), 1, 19, {'kb': 48}), 'uboot': (RED('Submarine_control'), 4, 30, {'kb': 56, 'ruhe': .7}), 'bahnhof': (RED('AMBPrisn'), 1, 16, {'kb': 48}), 'brunnen': (RED('WATRFoun'), 1, 19, {'ruhe': .3}), 'maschine': (RED('MACHMed'), 1, 16, {'kb': 48}), 'wasser': (RED('R23_11'), 4.4, 14, {'kb': 56, 'ruhe': .7}),
}
M = 'musik/Loyalty_Freak_Music_'; R = M + 'INSTRUMENTAL_R_B_BEATS_TO_SING_OR_RAP_ON_'; SF = 'musik/SoftAndFurious_YouKnowWhereToFindMe_'
MUSIK = {'m_regen1': R + '05*', 'm_regen2': R + '08*', 'm_regen3': R + '06*', 'm_auto1': SF + '09*', 'm_auto2': SF + '07*', 'm_auto3': SF + '03*'}
