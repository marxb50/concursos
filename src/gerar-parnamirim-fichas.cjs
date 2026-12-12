'use strict';
const fs = require('node:fs');
const path = require('node:path');

function gerar(root = __dirname) {
  const ler = nome => fs.readFileSync(path.join(root, nome), 'utf8');
  const plano = JSON.parse(ler('parnamirim-fichas-manifest.json'));
  const dados = {};
  for (const [disciplina, materia] of Object.entries(plano)) {
    dados[disciplina] = {
      nome: materia.nome,
      lotes: materia.arquivos.map(([arquivo, titulo], i) => ({
        id: String(i + 1).padStart(2, '0'),
        titulo,
        tipo: arquivo.includes('teoria-do-programa') || (disciplina === 'portugues' && i < 3) ? 'teoria' : 'questoes',
        fichas: JSON.parse(ler(path.join('output', 'flow-parnamirim', disciplina, arquivo)))
      }))
    };
  }
  const serializado = JSON.stringify(dados).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const destino = path.join(root, 'parnamirim-fichas-dados.js');
  fs.writeFileSync(destino, `const ParnamirimFichasDados = ${serializado};\n`, 'utf8');
  return destino;
}

module.exports = {gerar};
