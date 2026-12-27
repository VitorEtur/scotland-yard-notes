/* Tranca o texto original de um caso com a chave da turma e grava em originals.js.
   Uso: node tools/original.js CHAVE CASO texto.txt
   Não guarde a chave nem o texto aberto neste repositório: ele é público. */
const fs = require('fs'), path = require('path'), vm = require('vm'), { webcrypto: c } = require('crypto');
(async () => {
  const [, , pass, no, file] = process.argv, out = path.join(__dirname, '..', 'originals.js');
  const all = fs.existsSync(out) ? { ...vm.runInNewContext(fs.readFileSync(out, 'utf8') + ';ORIGINALS') } : {};
  const key = await c.subtle.importKey('raw', await c.subtle.digest('SHA-256', Buffer.from('original:' + pass)), 'AES-GCM', false, ['encrypt', 'decrypt']);
  for (const [n, data] of Object.entries(all)) { // recusa uma chave diferente da já usada
    const b = Buffer.from(data, 'base64');
    await c.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, key, b.subarray(12)).catch(() => { throw Error(`A chave não abre o caso ${n}`); });
  }
  const iv = c.getRandomValues(new Uint8Array(12));
  const body = await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, Buffer.from(fs.readFileSync(file, 'utf8').trim()));
  all[no] = Buffer.concat([iv, Buffer.from(body)]).toString('base64');
  fs.writeFileSync(out, `'use strict';\n/* Textos originais trancados com a chave da turma. Gerado por tools/original.js. */\nconst ORIGINALS = ${JSON.stringify(all, null, 1)};\n`);
})().catch(e => { console.error(e.message); process.exit(1); });
