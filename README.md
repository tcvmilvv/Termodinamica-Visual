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

## A gramática das páginas

Toda página segue a mesma ordem, e cada item tem um motivo para estar onde está:

1. **Equação no topo, como painel de controle.** O controle fica embaixo do símbolo que ele altera, com o valor atual.
2. **Figura alinhada ao gráfico.** O cilindro divide o eixo com o gráfico: o pistão fica exatamente sobre o ponto da curva. As margens comuns são `ML` e `MR`, em `comum.js`.
3. **Roteiro ao lado.** O aluno prevê, testa e só então vê a explicação. Cada passo monta a própria cena.
4. **Passagem no fim.** A pergunta que esta página deixa em aberto é a que abre a próxima.

**Cor é temperatura**, na mesma escala em todo o site (`tcolor`, de 150 K a 700 K). O amarelo marca áreas com significado. Na página de misturas, a forma e o tom da molécula identificam o gás. Unidades: atm, dm³, K e kJ.

## Estrutura

```
index.html          mapa do gás e lista de tópicos
assets/estilo.css   visual comum a todas as páginas
assets/comum.js     gráficos, cilindro, moléculas, van der Waals, roteiro e navegação
assets/fontes/      Alegreya e Alegreya Sans (licença OFL), para funcionar sem internet
cap1/               uma página HTML por tópico
cap2/
```

Não há etapa de compilação nem dependências: são arquivos HTML, CSS e JavaScript puros.

## Criar uma página nova

1. Copie a página mais parecida (`gas-perfeito.html` para cilindro deitado, `fator-z.html` para cilindro em pé).
2. Acrescente o tópico em `CAP1` ou `CAP2`, em `comum.js`. O índice, a navegação e a passagem usam essa lista.
3. Em `index.html`, desenhe em `DES` o lugar do tópico no mapa.
4. Escreva os passos com `roteiro([...])`: `q` é a pergunta, `op` as opções, `c` o índice da certa, `prep` monta a cena, `visto` diz quando o aluno já observou o fenômeno e `pq` explica.

## Ver localmente

Abra `index.html` no navegador. Se preferir um servidor local:

```
python3 -m http.server 8000
```

e acesse http://localhost:8000.
