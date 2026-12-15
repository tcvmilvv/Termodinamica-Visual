# Termodinâmica visual

Simulações interativas para apoiar as aulas de Termodinâmica Clássica (Físico-Química) na graduação em Química. Cada página trata de uma ideia, com uma simulação, poucos controles e perguntas para o aluno explorar.

## Conteúdo

**Capítulo 1 · As propriedades dos gases**

| Página | Seção | Tema |
| --- | --- | --- |
| `cap1/equilibrio.html` | 1.1 | Equilíbrio mecânico e térmico entre dois gases |
| `cap1/gas-perfeito.html` | 1.2 | Leis de Boyle, Charles e Avogadro |
| `cap1/misturas.html` | 1.2 | Frações molares, pressões parciais e lei de Dalton |
| `cap1/fator-z.html` | 1.3 | Fator de compressibilidade e temperatura de Boyle |
| `cap1/van-der-waals.html` | 1.4–1.5 | Isotermas de van der Waals, construção de Maxwell, ponto crítico e estados correspondentes |

**Capítulo 2 · A Primeira Lei** (rascunho): `cap2/primeira-lei.html`

## Estrutura

```
index.html          página inicial com a lista de tópicos
assets/estilo.css   visual comum a todas as páginas
assets/comum.js     funções compartilhadas (gráficos, partículas, equação cúbica, navegação)
cap1/               uma página HTML por tópico
cap2/
```

Não há etapa de compilação nem dependências: são arquivos HTML, CSS e JavaScript puros.

## Ver localmente

Abra `index.html` no navegador. Se preferir um servidor local:

```
python3 -m http.server 8000
```

e acesse http://localhost:8000.
