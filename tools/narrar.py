"""Grava a narração dos casos de cases.js em audio/<caso>-ela.mp3 e audio/<caso>-ele.mp3.

Uso: python3 tools/narrar.py PASTA_DO_MODELO [caso ...]
Precisa de node, ffmpeg e `pip install sherpa-onnx numpy`. Modelo (Supertonic 3):
https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2
"""
import json, pathlib, re, subprocess, sys
import numpy as np
import sherpa_onnx as so

VOICES = {'ela': 1, 'ele': 6}
root = pathlib.Path(__file__).resolve().parent.parent
model = pathlib.Path(sys.argv[1])
cases = json.loads(subprocess.check_output(['node', '-e',
    "const fs=require('fs');console.log(JSON.stringify(require('vm').runInNewContext(fs.readFileSync(process.argv[1],'utf8')+';CASES')))",
    str(root / 'cases.js')]))

f = lambda name: str(model / name)
config = so.OfflineTtsConfig()
config.model.num_threads = 4
config.model.supertonic = so.OfflineTtsSupertonicModelConfig(
    duration_predictor=f('duration_predictor.int8.onnx'), text_encoder=f('text_encoder.int8.onnx'),
    vector_estimator=f('vector_estimator.int8.onnx'), vocoder=f('vocoder.int8.onnx'),
    tts_json=f('tts.json'), unicode_indexer=f('unicode_indexer.bin'), voice_style=f('voice.bin'))
tts = so.OfflineTts(config)

(root / 'audio').mkdir(exist_ok=True)
for no in sys.argv[2:] or cases:
    case = cases[no]
    blocks = [[f"Caso {no}. {case['title']}."]] + [re.findall(r'[^.!?]+[.!?]+', p) for p in case['story']]
    blocks += [['Descubra:']] + [[f"Item {'abcdef'[i]}: {q}"] for i, q in enumerate(case['items'])]
    for name, sid in VOICES.items():
        g = so.GenerationConfig()
        g.sid, g.speed, g.num_steps, g.extra = sid, 1.0, 12, {'lang': 'pt'}
        out = []
        for block in blocks:
            for sentence in block:
                audio = tts.generate(sentence.strip(), g)
                rate, wave = audio.sample_rate, np.array(audio.samples, 'float32')
                loud = np.where(abs(wave) > .01)[0]
                out += [wave[max(0, loud[0] - 800):loud[-1] + 1600], np.zeros(int(rate * .3), 'float32')]
            out.append(np.zeros(int(rate * .4), 'float32'))
        wave = np.concatenate(out)
        wave = (wave / abs(wave).max() * .9).astype('float32')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-',
                        '-b:a', '56k', str(root / 'audio' / f'{no}-{name}.mp3')], input=wave.tobytes(), check=True)
        print(no, name, round(len(wave) / rate), 's')
