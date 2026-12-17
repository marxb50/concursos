"""Incorpora os lotes de fichas de Parnamirim ao aplicativo offline."""
import json
import re
from pathlib import Path


def gerar(root=None):
    root = Path(root) if root else Path(__file__).resolve().parent
    planos = json.loads((root / 'parnamirim-fichas-manifest.json').read_text(encoding='utf-8'))
    dados = {}
    numeros = set()
    totais = {}
    for disciplina, plano in planos.items():
        pasta = root / 'output' / 'flow-parnamirim' / disciplina
        lotes = []
        quantidade = {'total': 0, 'teoria': 0, 'questoes': 0}
        for indice, (arquivo, titulo) in enumerate(plano['arquivos'], 1):
            fichas = json.loads((pasta / arquivo).read_text(encoding='utf-8'))
            tamanho = {'portugues':59, 'matematica':9, 'informatica':3}[disciplina] if arquivo.endswith('-complementar.json') else 100
            if len(fichas) != tamanho:
                raise ValueError(f'{arquivo}: esperado um lote de {tamanho} fichas.')
            pratica = [len(f.get('cards', [])) >= 6 and f['cards'][4]['titulo'] == 'GABARITO' for f in fichas]
            if len(set(pratica)) != 1:
                raise ValueError(f'{arquivo}: mistura fichas de teoria e questões.')
            classe = 'questoes' if pratica[0] else 'teoria'
            for ficha in fichas:
                numero = str(ficha['numero'])
                if numero in numeros:
                    raise ValueError(f'Número repetido: {numero}.')
                numeros.add(numero)
                if not ficha.get('titulo') or len(ficha.get('cards', [])) != 6:
                    raise ValueError(f'{arquivo}: ficha incompleta: {numero}.')
                if not isinstance(ficha.get('fluxo_central', {}).get('passos'), list) or len(ficha['fluxo_central']['passos']) != 3:
                    raise ValueError(f'{arquivo}: fluxo inválido na ficha {numero}.')
                if len(ficha.get('bloco_lateral', {}).get('itens', [])) != 4:
                    raise ValueError(f'{arquivo}: painel lateral inválido na ficha {numero}.')
                if pratica[0]:
                    alternativas = {c['titulo']: c['texto'] for c in ficha['cards'][:4]}
                    gabarito = re.match(r'^([ABCD])\s*·\s*(.*)$', ficha['cards'][4]['texto'])
                    if set(alternativas) != set('ABCD') or not gabarito or alternativas[gabarito.group(1)] != gabarito.group(2):
                        raise ValueError(f'{arquivo}: gabarito não confere na ficha {numero}.')
            quantidade['total'] += len(fichas)
            quantidade[classe] += len(fichas)
            lotes.append({'id': f'{indice:02}', 'titulo': titulo, 'tipo': classe, 'fichas': fichas})
        dados[disciplina] = {'nome': plano['nome'], 'lotes': lotes}
        totais[disciplina] = quantidade

    esperados = {
        'portugues': {'total': 1059, 'teoria': 359, 'questoes': 700},
        'matematica': {'total': 509, 'teoria': 109, 'questoes': 400},
        'informatica': {'total': 503, 'teoria': 103, 'questoes': 400},
    }
    if totais != esperados:
        raise ValueError(f'Cobertura de fichas diferente da prevista: {totais}')
    serializado = json.dumps(dados, ensure_ascii=False, separators=(',', ':'))
    serializado = serializado.replace('<', r'\u003c').replace('\u2028', r'\u2028').replace('\u2029', r'\u2029')
    saida = root / 'parnamirim-fichas-dados.js'
    saida.write_text('const ParnamirimFichasDados = ' + serializado + ';\n', encoding='utf-8')
    print('Parnamirim · 571 fichas de teoria e 1.500 questões.')
    return saida


if __name__ == '__main__':
    gerar()
