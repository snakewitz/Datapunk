# Baut die Klangbank assets/snd aus echten Aufnahmen: python3 tools/klang.py <Quellordner> [fx|note|bett|musik|alle]
# Die Quellen stehen in assets/snd/QUELLEN.md. Gebraucht werden ffmpeg (mit libopus) und numpy.
import sys, os, glob, json, base64, re, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
SR = 48000; Q = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'snd'); os.makedirs(OUT, exist_ok=True)
CACHE = {}
def find(p):
    g = sorted(glob.glob(os.path.join(Q, p))); assert g, 'fehlt: ' + p; return g[0]
def raw(p, ch=1):
    if (p, ch) in CACHE: return CACHE[p, ch]
    if p.startswith('taste:'): # Tastenschalter liegen als FLAC in einem Modul: taste:<Schalter>/<Taste>/<down|up>
        t = open(find(f'npm/clackety/package/dist/generated/{p[6:]}.js')).read(); d = re.search(r'data: "([^"]+)"', t); d = d or re.search(r'"data":\s*"([^"]+)"', t); k = json.loads(re.search(r'"?keys"?:\s*(\{.*\})\s*\}\s*;', t, re.S).group(1)); r = int(re.search(r'"?sampleRate"?:\s*(\d+)', t).group(1))
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', '0', '-i', '-', '-ac', '1', '-f', 'f32le', '-'], input=base64.b64decode(d.group(1)), capture_output=True).stdout, np.float32); CACHE[p, ch] = (x, k, r); return CACHE[p, ch]
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', '0', '-i', find(p), '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    CACHE[p, ch] = x.reshape(-1, ch) if ch > 1 else x; return CACHE[p, ch]
def filt(x, hp=0, lp=0):
    n = len(x); m = n + 4096; X = np.fft.rfft(x, m); f = np.fft.rfftfreq(m, 1 / SR)
    if hp: X *= 1 / np.sqrt(1 + (hp / np.maximum(f, 1e-3)) ** 8)
    if lp: X *= 1 / np.sqrt(1 + (f / lp) ** 6)
    return np.fft.irfft(X, m)[:n].astype(np.float32)
def clean(x, lo, hi, tief=18): # Bandrauschen alter Aufnahmen leiser machen: Rauschprofil aus den leisesten Stellen
    N, H = 1024, 256; w = np.hanning(N) ** .5; y = np.pad(x, (N, N)); k = (len(y) - N) // H + 1; S = np.fft.rfft(np.stack([y[i * H:i * H + N] * w for i in range(k)]), axis=1); A = np.abs(S)
    p = np.percentile(A, 12, axis=0) * 1.6; g = np.clip((A - p) / (A + 1e-9), 10 ** (-tief / 20), 1); g[1:-1] = (g[:-2] + 2 * g[1:-1] + g[2:]) / 4; S *= g; o = np.zeros(len(y)); n = np.zeros(len(y)); F = np.fft.irfft(S, N, axis=1)
    for i in range(k): o[i * H:i * H + N] += F[i] * w; n[i * H:i * H + N] += w * w
    return (o / np.maximum(n, .1))[N:N + len(x)][lo:hi].astype(np.float32)
def cut(p, t, d, o): # schneidet genau am Einsatz, blendet aus und bringt alles auf gleiche Lautheit
    if p.startswith('taste:'):
        s, key, w = p.split('/'); x, K, r = raw(s); a, n = K[key][w][int(t)]; y = x[a:a + n]; y = np.interp(np.arange(int(len(y) * SR / r)) * r / SR, np.arange(len(y)), y).astype(np.float32)
    else:
        x = raw(p); a, b = int(t * SR), int((t + d) * SR); lo, hi = max(0, a - SR * 2), min(len(x), b + SR * 2); y = clean(x[lo:hi], a - lo, min(b, len(x)) - lo) if o.get('band') else x[a:b].copy()
    y = filt(y, o.get('hp', 45), o.get('lp', 0))
    if o.get('rate'): y = np.interp(np.arange(0, len(y) - 1, o['rate']), np.arange(len(y)), y).astype(np.float32)
    m = np.abs(y).max() + 1e-9; k = 0 if o.get('weich') else max(0, int(np.argmax(np.abs(y) > m * .09)) - 96); y = y[k:]
    e = np.sqrt(np.convolve(y * y, np.ones(480) / 480, 'same')); top = e.max(); q = np.nonzero(e > top * .004)[0]; y = y[:min(len(y), q[-1] + 960)]
    f = min(len(y) // 3, int(o.get('aus', .03) * SR)); y[-f:] *= np.linspace(1, 0, f) ** 2; h = int(o.get('ein', .001) * SR); y[:h] *= np.linspace(0, 1, h)
    L = 2400; c = np.cumsum(np.pad(y * y, L).astype(np.float64)); r = np.sqrt((c[L:] - c[:-L]).max() / L); y = y * min(.16 / (r + 1e-9), .92 / (np.abs(y).max() + 1e-9)) # gleiche Lautheit je 50 ms
    return y
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'klangliste.py')).read())
def opus(x, name, kb, ch=1):
    subprocess.run(['ffmpeg', '-y', '-v', '16', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', '-c:a', 'libopus', '-b:a', f'{kb}k', '-vbr', 'on', '-frame_duration', '20', '-map_metadata', '-1', os.path.join(OUT, name + '.ogg')], input=np.asarray(x, np.float32).tobytes(), check=True)
def bank(L, name, kb):
    pos = 4800; parts = [np.zeros(4800, np.float32)]; J = {}; T = [(n, i, v) for n, V in L.items() for i, v in enumerate(V)]
    for n, i, v in T:
        if callable(v): r = v(); y, extra = r
        else: p, t, d, *o = v; y, extra = cut(p, t, d, o[0] if o else {}), None
        J.setdefault(n, []).append([round(pos / SR, 4), round(len(y) / SR, 4)] + ([extra] if extra is not None else [])); g = 2880 + (-(len(y) + 2880)) % 960; parts += [y, np.zeros(g, np.float32)]; pos += len(y) + g
    x = np.concatenate(parts); opus(x, name, kb); json.dump(J, open(os.path.join(OUT, name + '.json'), 'w'), separators=(',', ':')); print(name, len(T), 'Aufnahmen', round(pos / SR, 1), 's', os.path.getsize(os.path.join(OUT, name + '.ogg')) // 1024, 'KB')
def notes(p, first, count): # chromatische Tonleiter in einzelne Töne zerlegen, die Tonhöhe wird nachgemessen
    x = raw(p); e = np.sqrt(np.convolve(x * x, np.ones(960) / 960, 'same'))[::240]; top = e.max(); L = []; i = 0
    d = np.log(e + top * 1e-4); on = [k for k in range(4, len(d) - 8) if d[k + 6] - d[k - 4] > 1.2 and e[k + 2:k + 20].max() > top * .06]; last = -999
    for k in on:
        if k - last > 120: L.append(k)
        last = k
    return x, [max(0, k * 240 - 480) for k in L]
def pitch(y, f0): # gemessene Tonhöhe nahe am erwarteten Wert
    n = 1 << 17; S = np.abs(np.fft.rfft(y[2400:2400 + 48000] * np.hanning(len(y[2400:2400 + 48000])), n)); f = np.fft.rfftfreq(n, 1 / SR); b = (f > f0 * .94) & (f < f0 * 1.065); k = np.nonzero(b)[0]; return f[k[np.argmax(S[k])]], S[k].max() / S.max()
def loop(p, t, d, o): # nahtlose Schleife: Ende blendet in den Anfang, Lautheit wird über die Länge beruhigt
    m = int(o.get('naht', 2.5) * SR); n = int(d * SR); x = np.frombuffer(subprocess.run(['ffmpeg', '-v', '0', '-ss', str(t), '-i', find(p), '-ac', '2', '-ar', str(SR), '-t', str(d + 3), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2); y = x[:n + m].copy(); assert len(y) == n + m, f'{p} zu kurz: {len(x)/SR:.1f}'
    y = np.stack([filt(y[:, c], o.get('hp', 30), o.get('lp', 0)) for c in (0, 1)], 1)
    if np.abs(y[:, 0] - y[:, 1]).max() < 1e-4: # Mono wird breit: zweite Seite kommt aus einer anderen Stelle
        s = (n + m) // 2; B = np.roll(y[:, 0], s); f = SR; B[s - f:s + f] = B[s - f:s + f]; y[:, 1] = B * .75 + y[:, 1] * .45; y[:, 0] = y[:, 0] * 1.05
    c = np.cumsum(np.concatenate([[0], (y ** 2).mean(1).astype(np.float64)])); i = np.arange(n + m); u = np.maximum(0, i - SR // 2); v = np.minimum(n + m, i + SR // 2); r = np.sqrt((c[v] - c[u]) / (v - u) + 1e-12); z = np.median(r); g = (z / r) ** o.get('ruhe', .5); y *= np.clip(g, .3, 1.8)[:, None]
    w = np.sin(np.linspace(0, np.pi / 2, m))[:, None]; q = y[:n].copy(); q[:m] = q[:m] * w + y[n:n + m] * w[::-1]; q *= .09 / np.sqrt((q ** 2).mean()); k = np.abs(q).max(); q = np.tanh(q / .8) * .8 if k > .8 else q
    return np.concatenate([q[-4800:], q, q[:4800]]) # Schleife läuft von 0,1 s bis 0,1 s + d
if __name__ == '__main__':
    was = sys.argv[2] if len(sys.argv) > 2 else 'alle'
    if was in ('fx', 'alle'): bank(FX, 'fx', 72)
    if was in ('note', 'alle'): bank(NOTE, 'note', 72)
    if was in ('fern', 'alle'): bank(FERN, 'fern', 64)
    if was in ('bett', 'alle'):
        def b(k): p, t, d, *o = BETT[k]; o = o[0] if o else {}; opus(loop(p, t, d, o), 'b_' + k, o.get('kb', 64), 2); return k, d
        with ThreadPoolExecutor(3) as ex: json.dump(dict(ex.map(b, BETT)), open(os.path.join(OUT, 'bett.json'), 'w'), separators=(',', ':'))
        print('Betten', len(BETT), sum(os.path.getsize(f) for f in glob.glob(OUT + '/b_*.ogg')) // 1024, 'KB')
    if was in ('musik', 'alle'):
        for k, p in MUSIK.items(): subprocess.run(['ffmpeg', '-y', '-v', '16', '-i', find(p), '-af', 'loudnorm=I=-18:TP=-2:LRA=9', '-ar', '48000', '-c:a', 'libopus', '-b:a', '80k', '-map', '0:a', '-map_metadata', '-1', os.path.join(OUT, k + '.ogg')], check=True); print(k, os.path.getsize(os.path.join(OUT, k + '.ogg')) // 1024, 'KB')
