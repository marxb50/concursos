"""Confere o banco de Parnamirim e opcionalmente exporta os gabaritos comentados."""
import argparse
import json
import re
from pathlib import Path

from auditar_calculos_parnamirim import resolver

BASE = Path(__file__).resolve().parent
FAIXAS = {
    'portugues': (1, 301, 1000),
    'matematica': (1001, 1101, 1500),
    'informatica': (1501, 1601, 2000),
}
COMPLEMENTARES = {
    'portugues': range(2001, 2060),
    'matematica': range(2060, 2069),
    'informatica': range(2069, 2072),
}


def ler_json(arquivo):
    return json.loads(arquivo.read_text(encoding='utf-8'))


def ler_banco(arquivo, prefixo):
    texto = (BASE / arquivo).read_text(encoding='utf-8').strip()
    if not texto.startswith(prefixo):
        raise ValueError(f'Formato inesperado em {arquivo}')
    return json.loads(texto[len(prefixo):].removesuffix(';'))


def conferir(ok, ponto):
    if not ok:
        raise ValueError(f'Inconsistência em {ponto}')


def carregar(materia, arquivos, lotes):
    inicio, primeira, ultima = FAIXAS[materia]
    banco = {}
    conferir(len(arquivos) == len(lotes), materia)
    for (nome, _), lote in zip(arquivos, lotes):
        dados = ler_json(BASE / 'output' / 'flow-parnamirim' / materia / nome)
        conferir(dados == lote['fichas'], f'{nome} e versão web')
        for f in dados:
            n = int(f['numero'])
            conferir(f['numero'] == f'{n:03}' and n not in banco, f'numeração {n}')
            conferir(lote['tipo'] == ('questoes' if primeira <= n <= ultima else 'teoria'), f'tipo {n}')
            banco[n] = f
    conferir(set(banco) == set(range(inicio, ultima + 1)) | set(COMPLEMENTARES[materia]), f'faixa de {materia}')
    return banco


def conferir_questao(q, f, fichas):
    n = int(q['id'])
    cards = f['cards']
    conferir(len(cards) == 6 and [x['titulo'] for x in cards[:4]] == list('ABCD'), f'cartões {n}')
    opcoes = [x['texto'] for x in cards[:4]]
    conferir(opcoes == q['opcoes'] and len({x.strip().casefold() for x in opcoes if x.strip()}) == 4,
             f'alternativas {n}')
    conferir(q['enunciado'].strip() and q['enunciado'] == f['conceito_chave'], f'enunciado {n}')
    conferir(q['contexto'] + q['pistas'] == f['bloco_lateral']['itens'], f'contexto {n}')
    k = q['correta']
    conferir(k in range(4) and cards[4]['titulo'] == 'GABARITO', f'índice {n}')
    conferir(cards[4]['texto'] == 'ABCD'[k] + ' · ' + opcoes[k], f'letra ou resposta {n}')
    conferir(cards[5]['titulo'] in ('COMENTÁRIO', 'RESOLUÇÃO') and q['comentario'].strip()
             and cards[5]['texto'] == q['comentario'], f'explicação {n}')
    conferir(q['apoio'] in fichas, f'apoio {n}')
    if 1101 <= n <= 1500 or 1701 <= n <= 1750:
        esperado = resolver(n, q['enunciado'], q['contexto'], opcoes)
        conferir(esperado == opcoes[k], f'cálculo {n}, esperado {esperado}')
    if n == 1994:
        valores = re.search(r'há (\d+), (\d+) e (\d+)\.', q['enunciado']).groups()
        conferir(str(sum(map(int, valores))) == opcoes[k], f'SOMA {n}')
    if n == 587:
        conferir('telefonarei' in q['comentario'].lower() and 'amanhã' in opcoes[k], n)
    if n == 847:
        conferir('lâm-pa-da' in q['comentario'], n)
    if n == 1310:
        conferir('semelhança' in q['enunciado'], n)
    if n == 1997:
        conferir(q['apoio'] == '1565' and opcoes[k] == 'site:', n)


def conferir_materia(m, banco):
    inicio, primeira, ultima = FAIXAS[m['id']]
    vistos = set()
    apoios = 0
    extras = COMPLEMENTARES[m['id']]
    for grupo in m['assuntos']:
        fichas = {f['id'] for f in grupo['fichas']}
        questoes = {q['id'] for q in grupo['questoes']}
        conferir(grupo['principal'] in fichas and set(grupo['treino']) <= questoes, grupo['nome'])
        for item in grupo['fichas'] + grupo['questoes']:
            n = int(item['id'])
            f = banco[n]
            conferir(n not in vistos and f['numero'] == item['id'], f'ID {n}')
            vistos.add(n)
            conferir(f['categoria'].startswith(m['nome'].upper() + ' · '), f'matéria {n}')
            conferir(f['subtitulo'] == grupo['nome'] and f['titulo'] == item['titulo'], f'assunto {n}')
        for item in grupo['fichas']:
            n = int(item['id'])
            conferir((inicio <= n < primeira or n in extras) and item['aplicacao'] in questoes | {None}, f'ficha {n}')
            conferir(item['pegadinha'] == banco[n]['pegadinha'] and item['pegadinha'].strip(), f'pegadinha {n}')
            if n in extras:
                qid = banco[n]['atividade']
                conferir(qid == item['aplicacao'] and any(
                    q['id'] == qid and q['apoio'] == item['id'] for q in grupo['questoes']
                ), f'ida e volta na ficha {n}')
                vid, titulo, canal, _, segundos = banco[n]['aula_youtube']
                conferir(vid == item['aula'] and re.fullmatch(r'[\w-]{11}', vid) and 0 < segundos < 1800 and any(
                    (a['id'], a['titulo'], a['canal'], a['segundos']) == (vid, titulo, canal, segundos)
                    for a in grupo['aulas']
                ), f'YouTube na ficha {n}')
            conferir(item['exemplo'] == banco[n]['cards'][0]['texto'] == banco[n]['exemplo_rapido'],
                     f'exemplo {n}')
        for q in grupo['questoes']:
            n = int(q['id'])
            conferir(primeira <= n <= ultima, f'questão {n}')
            conferir_questao(q, banco[n], fichas)
            apoios += int(bool(q['apoio']))
    conferir(vistos == set(banco), f"cobertura de {m['nome']}")
    print(f"{m['nome']} · {primeira-inicio+len(extras)} fichas · {ultima-primeira+1} questões · {apoios} apoios diretos")


def md(texto):
    return re.sub(r'([\\`*_<>[\]$|~])', r'\\\1', texto)


def indice(materias):
    linhas = ['# 71 fichas de aplicação', '',
              'Escolha uma ficha para estudar no site. A atividade aparece abaixo da teoria. '
              'No Android 1.3.0, toque na lupa da tela inicial e digite o número da ficha.', '',
              'Cada aula abre no YouTube e requer internet. A teoria e os exercícios ficam no aplicativo.', '']
    for materia in materias:
        mid = materia['id']
        linhas += ['## ' + materia['nome'], '', '| Ficha e tema | Atividade | Videoaula |',
                   '| --- | --- | --- |']
        pares = [(f, next(a for a in g['aulas'] if a['id'] == f['aula']))
                 for g in materia['assuntos'] for f in g['fichas'] if int(f['id']) in COMPLEMENTARES[mid]]
        for f, a in sorted(pares, key=lambda par: par[0]['id']):
            n, q = f['id'], f['aplicacao']
            url = f'https://marxb50.github.io/concursos/#parnamirim/estudo/{mid}/ficha-{n}'
            minutos, segundos = divmod(a['segundos'], 60)
            linhas.append(f"| [{n} · {md(f['titulo'])}]({url}) | [{q}]({mid}.md#questão-{q}) | "
                          f"[{md(a['canal'])} · {minutos} min {segundos:02} s](https://www.youtube.com/watch?v={a['id']}) |")
        linhas.append('')
    (BASE / 'auditoria-parnamirim' / 'fichas.md').write_bytes('\n'.join(linhas).encode('utf-8'))


def exportar(m):
    linhas = [f"# {m['nome']} · Gabarito comentado", '', '[Voltar à auditoria](README.md)', '',
              'Use a busca desta página para localizar o número da questão. '
              'A numeração é a mesma do site e do aplicativo.', '']
    for grupo in m['assuntos']:
        linhas += [f"## {grupo['nome']}", '']
        for q in sorted(grupo['questoes'], key=lambda x: int(x['id'])):
            k = q['correta']
            linhas += [f"### Questão {q['id']}", '']
            for texto in q['contexto']:
                linhas += ['> ' + md(texto), '>']
            if q['contexto']:
                linhas[-1] = ''
            linhas += [md(q['enunciado']), '']
            for i, opcao in enumerate(q['opcoes']):
                linhas.append(f"- {'ABCD'[i]}) {md(opcao)}")
            linhas += ['', f"**Resposta {'ABCD'[k]}.** " + md(q['comentario']), '']
            if int(q['apoio']) in COMPLEMENTARES[m['id']]:
                url = f"https://marxb50.github.io/concursos/#parnamirim/estudo/{m['id']}/ficha-{q['apoio']}"
                linhas += [f"[Reveja a ficha {q['apoio']}]({url}).", '']
            else:
                linhas += [f"Reveja a ficha {q['apoio']}.", '']
    pasta = BASE / 'auditoria-parnamirim'
    pasta.mkdir(exist_ok=True)
    (pasta / (m['id'] + '.md')).write_bytes(('\n'.join(linhas).rstrip() + '\n').encode('utf-8'))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--exportar', action='store_true', help='Gera os três gabaritos em Markdown')
    args = parser.parse_args()
    manifesto = ler_json(BASE / 'parnamirim-fichas-manifest.json')
    site = ler_banco('parnamirim-fichas-dados.js', 'const ParnamirimFichasDados = ')
    materias = ler_banco('android/www/dados.js', 'const BANCO = ')['materias']
    conferir([m['id'] for m in materias] == list(FAIXAS) and set(site) == set(FAIXAS), 'matérias')
    for m in materias:
        mid = m['id']
        banco = carregar(mid, manifesto[mid]['arquivos'], site[mid]['lotes'])
        conferir_materia(m, banco)
    if args.exportar:
        for m in materias:
            exportar(m)
        indice(materias)
    alertas = [f['pegadinha'] for m in materias for g in m['assuntos'] for f in g['fichas']]
    conferir(len(set(alertas)) == 571, 'alertas repetidos')
    print('OK · 1.500 questões · 571 fichas · 400 verificações de Matemática e 51 de planilhas')


if __name__ == '__main__':
    main()
