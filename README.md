# Senciér Beauty

Vitrine responsiva em português do Brasil para Belle Âme, Libéra, Noir Velvet e Doux Pistacchio. O site usa HTML, CSS e JavaScript com Vite. O build inclui as imagens WebP, os ícones Lucide e as fontes Playfair Display e Archivo.

## Execução

Use Node.js 22.12 ou mais recente e npm.

```sh
npm ci
npm run dev
```

Para conferir a versão de publicação, execute `npm run build` e `npm run preview`. O diretório `dist/` pode ser servido em hospedagem estática, na raiz ou em um subdiretório. O site usa caminhos relativos. Recomenda-se HTTPS para a cópia do pedido.

## Coleção em movimento

A abertura reúne seis frascos em uma meia-lua. Use as setas, arraste os frascos ou toque no nome central para pular à composição correspondente. A página também pode ser percorrida com a rolagem comum, nos dois sentidos.

* Em `#composicoes`, a rolagem avança pelas seis pirâmides olfativas. Os pontos e as setas permitem escolher outra fragrância diretamente. No celular, também é possível deslizar para os lados.
* Em `#dossie`, o seletor muda o frasco. Arraste ou use o controle deslizante para girar a ilustração. Os botões Frente e Verso mostram as duas faces. As artes e os dados de uso são ilustrativos.
* Com menos movimento no sistema ou em janelas de pouca altura, o painel deixa de prender a posição e mantém os controles de navegação. A grade tem 12, 8 ou 4 colunas.
* O catálogo comercial em `#colecao` continua com quatro itens. Ambre Caramel e Sol Doré são propostas de nome e de notas, pendentes de aprovação da Senciér. As duas prévias ficam fora da sacola, dos kits e das recomendações de compra. Os dados ficam em `src/catalog.js`. A roda, o painel de notas e o dossiê ficam em `src/experience.js` e `src/experience.css`.

### Inspirações olfativas

As associações abaixo orientam o conteúdo editorial. As notas da coleção original vêm do protótipo. Os links levam às páginas das respectivas marcas, consultadas via Firecrawl para conferir os perfis olfativos. As referências não indicam equivalência de fórmulas ou vínculo comercial.

| Senciér | Inspiração |
| --- | --- |
| Noir Velvet | [Good Girl](https://www.carolinaherrera.com/us/en/p-fragrance/good-girl-eau-de-parfum) |
| Belle Âme | [La Vie Est Belle](https://www.lancome-usa.com/fragrance/fragrance-by-collection/la-vie-est-belle/la-vie-est-belle-eau-de-parfum/100606.html) |
| Libéra | [Libre](https://www.yslbeautyus.com/fragrance/womens-fragrances/libre/libre-eau-de-parfum/109YSL.html) |
| Doux Pistacchio | [Kayali Yum Pistachio Gelato 33](https://us.kayali.com/products/yum-pistachio-gelato-33) |
| Ambre Caramel (prévia) | [Cheirosa 71](https://soldejaneiro.com/products/cheirosa-71-body-fragrance-mist) |
| Sol Doré (prévia) | [Cheirosa 62](https://soldejaneiro.com/products/cheirosa-62-hair-body-fragrance-mist) |

## Prévia na Vercel

Para atualizar uma prévia estática, execute os testes e publique o conteúdo de `dist/` na Vercel com o preset Other e sem comando de build no servidor. Alternativamente, ao importar o código-fonte em um novo projeto Vite, use `npm run build` e a pasta de saída `dist`. O deploy da prévia usa apenas os arquivos estáticos necessários ao site, sem as capturas ou os arquivos de desenvolvimento.


## Funcionamento

- O menu da coleção e as fotos abrem os detalhes. Os filtros separam as famílias do catálogo. A busca aceita nomes, famílias e notas sem exigir acentos.
- Cada ficha traz saída, coração, fundo e uma ilustração giratória. Use arraste, setas ou o controle deslizante. A foto de referência é do frasco de 200 mL.
- O quiz sugere a fragrância mais escolhida. Em caso de três respostas diferentes, prevalece a preferência pelas notas.
- Favoritos, sacola e tema são guardados no navegador. Quando o armazenamento é bloqueado, os dados duram até o recarregamento.
- A sacola gera texto para colar no WhatsApp. Se a cópia automática falhar, o texto pode ser selecionado manualmente. O atendimento confirma o pedido, o frete e o pagamento. O site não envia mensagens, cobra valores nem gerencia estoque.

## Catálogo e condições

Ajuste `src/catalog.js` para atualizar produtos, notas, kits, preços em centavos e cálculo do pedido. Confira também os textos comerciais em `index.html` e `src/main.js`.

| Volume | Preço por frasco |
| --- | ---: |
| 200 mL | R$ 64,90 |
| 30 mL | R$ 28,90 |
| 15 mL | R$ 16,90 |

Conforme o protótipo, três frascos de 200 mL recebem R$ 30 de desconto no total. Com quatro ou mais, o desconto é de R$ 15 por frasco de 200 mL. O frete grátis vale a partir de R$ 149 após os descontos. Os volumes menores entram no valor do frete grátis, mas não na contagem do kit.

## Identidade e revisão da marca

A assinatura em `src/wordmark.svg` foi redesenhada a partir da captura enviada. As imagens em `public/images/` são composições geradas com base nas referências da marca. A foto fornecida mostrava três fragrâncias. A arte de Doux Pistacchio é uma proposta inspirada no quarto item do protótipo. Os modelos ilustrativos de `src/bottle.js` projetam as artes da abertura sobre o frasco cilíndrico e mostram uma ficha de uso no verso.

Antes do lançamento comercial, a equipe deve conferir os rótulos, os dados de composição, a concentração, os preços, as condições de entrega e de troca e o canal de atendimento. As licenças de fontes e ícones ficam em `public/licenses/`.

## Verificação com Playwright

```sh
npx playwright install chromium
npm test
```

A configuração utiliza `/usr/bin/chromium` quando disponível. Para escolher outro executável, defina `CHROMIUM_PATH`. A suíte cria um build novo e inicia um servidor local de teste na porta 4173. Inclui rolagem progressiva e reversa, gestos de toque, movimento reduzido, fluxos de compra, teclado, visualização em 360°, persistência, navegação, captura de telas e verificações automáticas com axe-core no Chromium. Os projetos de celular e computador também verificam larguras de 320 a 1920 px. Use `npm test -- --reporter=html` para gerar um relatório com as capturas anexadas.
