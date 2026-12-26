'use strict';
/* Casos recontados com palavras simples, sem copiar a cartela e sem dar dicas.
   clues: número da pista de cada local, como no verso da cartela. */
const CASES = {
  10: {
    title: 'A criança sequestrada',
    story: [
      'A filha do duque e da duquesa de Dickinshamp, um bebê de apenas 2 meses, foi sequestrada.',
      'A governanta, Anouk Ashwalls, estava levando a menina para passear no parque. Ela conta que um homem chegou perto, tirou o bebê do carrinho e fugiu na direção da farmácia.',
      'Já se passaram cinco dias e os pais continuam sem notícias. O duque queria um filho homem e ficou decepcionado quando nasceu uma menina. A única coisa que ele fez foi avisar a Scotland Yard.',
      'Pela descrição da governanta, a polícia investiga três sequestradores conhecidos: Claude Portang, Vandy Dockley e Louie Lindley.',
      'Portang e Dockley só sequestram para pedir resgate. Já Lindley costuma vender bebês para casais que não podem ter filhos.',
      'Desesperada e chorando, a duquesa procurou Sherlock Holmes e pediu a ele que descubra o que aconteceu.',
    ],
    items: ['Quem sequestrou a menina?', 'Onde a criança está?', 'Por que fizeram isso?'],
    clues: { farmacia: 143, banco: 148, carruagens: 153, docas: 158, hotel: 163, chaveiro: 168, museu: 173, livraria: 178, parque: 183, penhores: 198, teatro: 194, bar: 203, scotland: 188, charutaria: 208 },
  },
};
