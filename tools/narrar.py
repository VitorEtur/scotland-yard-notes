"""Grava a narração dos casos de cases.js em audio/<caso>-ela.mp3 e audio/<caso>-ele.mp3.

Uso: python3 tools/narrar.py PASTA_DO_MODELO [caso ...]
Precisa de node, ffmpeg e `pip install sherpa-onnx==1.13.8 numpy` (a versão 2 não fala pt-BR com este modelo).
Modelo (Kokoro 1.0, licença Apache 2.0):
https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_0.tar.bz2
"""
import json, pathlib, re, subprocess, sys
import numpy as np
import sherpa_onnx as so

VOICES = {'ela': 42, 'ele': 43}  # pf_dora e pm_alex, vozes brasileiras
root = pathlib.Path(__file__).resolve().parent.parent
model = pathlib.Path(sys.argv[1])
say = json.loads((root / 'tools/pronuncia.json').read_text())  # nomes ingleses escritos como se fala
cases = json.loads(subprocess.check_output(['node', '-e',
    "const fs=require('fs');console.log(JSON.stringify(require('vm').runInNewContext(fs.readFileSync(process.argv[1],'utf8')+';CASES')))",
    str(root / 'cases.js')]))

f = lambda name: str(model / name)
config = so.OfflineTtsConfig()
config.model.num_threads = 4
config.model.kokoro = so.OfflineTtsKokoroModelConfig(
    model=f('model.onnx'), voices=f('voices.bin'), tokens=f('tokens.txt'), data_dir=f('espeak-ng-data'),
    lexicon=f('lexicon-us-en.txt'), dict_dir=f('dict'), lang='pt-br')
tts = so.OfflineTts(config)

(root / 'audio').mkdir(exist_ok=True)
for no in sys.argv[2:] or cases:
    case = cases[no]
    blocks = [[f"Caso {no}. {case['title']}."]] + [re.findall(r'[^.!?]+[.!?]+', p) for p in case['story']]
    blocks += [['Descubra:']] + [[f"Item {'abcdef'[i]}: {q}"] for i, q in enumerate(case['items'])]
    for name, sid in VOICES.items():
        out = []
        for block in blocks:
            for sentence in block:
                audio = tts.generate(re.sub(r'\w+', lambda m: say.get(m[0], m[0]), sentence.strip()), sid=sid, speed=.95)
                rate, wave = audio.sample_rate, np.array(audio.samples, 'float32')
                loud = np.where(abs(wave) > .01)[0]
                out += [wave[max(0, loud[0] - 800):loud[-1] + 1600], np.zeros(int(rate * .3), 'float32')]
            out.append(np.zeros(int(rate * .4), 'float32'))
        wave = np.concatenate(out)
        wave = (wave / abs(wave).max() * .9).astype('float32')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-',
                        '-b:a', '56k', str(root / 'audio' / f'{no}-{name}.mp3')], input=wave.tobytes(), check=True)
        print(no, name, round(len(wave) / rate), 's')
