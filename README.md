# Senciér Beauty

Vitrine responsiva em português do Brasil para Belle Âme, Libéra, Noir Velvet e Doux Pistacchio. O site usa HTML, CSS e JavaScript com Vite. O build inclui as imagens WebP, os ícones Lucide e as fontes Playfair Display e Archivo.

## Execução

Use Node.js 22.12 ou mais recente e npm.

```sh
npm ci
npm run dev
```

Para conferir a versão de publicação, execute `npm run build` e `npm run preview`. O diretório `dist/` pode ser servido em hospedagem estática, na raiz ou em um subdiretório. O site usa caminhos relativos. Recomenda-se HTTPS para a cópia do pedido.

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

A assinatura em `src/wordmark.svg` foi redesenhada a partir da captura enviada. As imagens em `public/images/` são composições geradas com base nas referências da marca. A foto fornecida mostrava três fragrâncias. A arte de Doux Pistacchio é uma proposta inspirada no quarto item do protótipo. Os modelos ilustrativos de `src/bottle.js` adaptam o desenho em canvas do protótipo.

Antes do lançamento comercial, a equipe deve conferir os rótulos, os dados de composição, a concentração, os preços, as condições de entrega e de troca e o canal de atendimento. As licenças de fontes e ícones ficam em `public/licenses/`.

## Verificação com Playwright

```sh
npx playwright install chromium
npm test
```

A configuração utiliza `/usr/bin/chromium` quando disponível. Para escolher outro executável, defina `CHROMIUM_PATH`. A suíte cria um build novo e inicia um servidor local de teste na porta 4173. Inclui fluxos de compra, teclado, visualização em 360°, persistência, navegação, captura de telas e verificações automáticas com axe-core no Chromium. Os projetos de celular e computador também verificam larguras de 320 a 1920 px. Use `npm test -- --reporter=html` para gerar um relatório com as capturas anexadas.
