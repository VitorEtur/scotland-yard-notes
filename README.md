# Scotland Yard Notes

Caderneta para jogar Scotland Yard (Grow) pelo celular, sem lápis nem papel.

- 14 locais, anotações gerais e respostas de a) até f), como na caderneta do jogo.
- Montador de charadas, contagem de 30 segundos e histórico dos 60 casos.
- Tudo fica no `localStorage` do aparelho. Na sala online só circulam o nome e o peão.
- `cases.js` traz os casos recontados com palavras simples. Os textos originais ficam trancados em `originals.js` e só abrem com a chave da turma. As pistas e as soluções não estão aqui: é preciso ter o jogo.

## Novo caso

Inclua o caso em `cases.js` e grave a narração com `tools/narrar.py`. O texto original é trancado com `tools/original.js`.

HTML, CSS e JavaScript puros, sem build. A sala (`room.js`) usa os servidores MQTT públicos da EMQX e da HiveMQ, com mensagens cifradas pelo código da sala.
`mqtt.min.js` é o [MQTT.js](https://github.com/mqttjs/MQTT.js) 5.18.1 (licença MIT).

Projeto de fã, sem vínculo com a Grow.
