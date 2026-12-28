# Senciér Beauty

Vitrine responsiva em português do Brasil para Belle Âme, Libéra, Noir Velvet e Doux Pistacchio. O site usa HTML, CSS e JavaScript com Vite. O build inclui as imagens WebP, os ícones Lucide e as fontes Bodoni Moda e Archivo. A direção visual, as fontes consultadas e as decisões de interação estão em [DESIGN.md](DESIGN.md).

## Execução

Use Node.js 22.12 ou mais recente e npm.

```sh
npm ci
npm run dev
```

Para conferir a versão de publicação, execute `npm run build` e `npm run preview`. O diretório `dist/` pode ser servido em hospedagem estática, na raiz ou em um subdiretório. O site usa caminhos relativos. Recomenda-se HTTPS para a cópia do pedido.

## Escolha da fragrância

A meia-lua da capa começa em Belle Âme. Role a página, use as setas, escolha um nome ou arraste o frasco para percorrer as seis fragrâncias. Quatro têm ficha de compra. **Ver produto** abre a ficha selecionada. **Ver fragrâncias** leva à comparação de preços. Em `#colecao`, cada card mostra o nome, um resumo do perfil, o volume de 200 mL e o preço. O filtro **Doces** reúne Belle Âme e Doux Pistacchio. **Me ajude a escolher** abre o quiz.

A vitrine tem quatro colunas no desktop, duas de 360 a 940 px e uma abaixo de 360 px. Na comparação em 390 × 844 px, as duas colunas permitem ver os dois produtos doces e seus preços juntos. O teste do Playwright também captura a versão de uma coluna com o mesmo filtro.

* **Buscar** aceita o nome, o perfil ou várias notas. Experimente “café cacau” para ver em quais fases de Noir Velvet elas aparecem. As gravuras funcionam como atalhos de busca.
* **Comparar notas** no desktop e **Comparar** na barra inferior do celular mostram duas fragrâncias com notas em comum, volume e preço. Para trocar um perfume, selecione o nome da coluna. Também é possível começar com dois favoritos. Ao voltar da ficha pela seta, a seleção anterior é recuperada.
* Em **Fragrâncias**, o frasco e as três notas de cada produto acompanham a rolagem. No desktop, passar o ponteiro ou usar Tab aproxima o frasco. No celular, as notas se abrem no centro da tela. A preferência de movimento reduzido mantém todos os elementos em repouso. A direção de arte e as referências estão em [DESIGN.md](DESIGN.md).
* Os links `#composicoes` e `#meia-lua` levam à abertura. Em telas baixas ou com movimento reduzido, os controles continuam disponíveis e a página rola direto para a vitrine.
* A ficha de cada fragrância tem endereço próprio, como `#produto/belle-ame`. As notas, os volumes, o preço e a compra ficam disponíveis antes de acionar **Ver em 360°**. O giro é ilustrativo.
* O catálogo em `src/catalog.js` mantém quatro itens à venda. Ambre Caramel e Sol Doré são prévias da meia-lua, com nomes e notas pendentes de aprovação da Senciér. Ficam fora da vitrine, da sacola, dos kits e das recomendações de compra.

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

## Deploy na Vercel

O projeto `sencier-beauty` está ligado a este repositório. A Vercel usa o preset Vite, executa `npm run build` e serve a pasta `dist`. A configuração está em `vercel.json`.

Para revisar uma alteração, execute `npm test`, envie uma branch de trabalho e confira o endereço de prévia gerado pela Vercel. Teste a vitrine, a ficha do produto e a sacola antes de publicar.

Com a integração padrão, o merge na `main` inicia o deploy de produção. A primeira versão da `main` desativou essa automação. A remoção da exceção em `vercel.json` volta a permitir o deploy automático a partir do próprio merge.

## Funcionamento

- O menu da coleção e as fotos abrem os detalhes. Os filtros separam as famílias do catálogo. A busca aceita nomes, famílias e notas sem exigir acentos.
- Cada ficha traz saída, coração, fundo e uma ilustração giratória. No Dossiê 360°, use arraste, setas ou o controle deslizante. **Ver verso** exibe o modo de uso e os cuidados em texto ampliado. A foto de referência é do frasco de 200 mL.
- O quiz sugere a fragrância mais escolhida. Em caso de três respostas diferentes, prevalece a preferência pelas notas.
- Favoritos, sacola e tema são guardados no navegador. Quando o armazenamento é bloqueado, os dados duram até o recarregamento.
- A sacola abre uma conversa com o pedido preenchido. O cliente revisa e envia no WhatsApp. O número comercial fica em `WHATSAPP` em `src/catalog.js`, com código de país e DDD. Também é possível copiar o texto. Se a cópia automática falhar, o texto pode ser selecionado manualmente. O atendimento confirma o pedido, o frete e o pagamento. O site não envia mensagens, cobra valores nem gerencia estoque.

## Catálogo e condições

Ajuste `src/catalog.js` para atualizar produtos, notas, kits, preços em centavos e cálculo do pedido. Confira também os textos comerciais em `index.html` e `src/main.js`.

| Volume | Preço por frasco |
| --- | ---: |
| 200 mL | R$ 64,90 |
| 30 mL | R$ 28,90 |
| 15 mL | R$ 16,90 |

Conforme o protótipo, três frascos de 200 mL recebem R$ 30 de desconto no total. Com quatro ou mais, o desconto é de R$ 15 por frasco de 200 mL. O frete grátis vale a partir de R$ 149 após os descontos. Os volumes menores entram no valor do frete grátis, mas não na contagem do kit.

## Identidade e revisão da marca

A assinatura em `src/wordmark.svg` foi redesenhada a partir da captura enviada. As imagens em `public/images/` são composições geradas com base nas referências da marca. A foto fornecida mostrava três fragrâncias. A arte de Doux Pistacchio é uma proposta inspirada no quarto item do protótipo. Os modelos ilustrativos de `src/bottle.js` projetam as artes dos frascos da meia-lua sobre o frasco cilíndrico e mostram uma ficha de uso no verso.

Antes do lançamento comercial, a equipe deve conferir os rótulos, os dados de composição, a concentração, os preços, as condições de entrega e de troca e o canal de atendimento. As licenças de fontes e ícones ficam em `public/licenses/`.

## Verificação com Playwright

```sh
npx playwright install chromium
npm test
```

A configuração utiliza `/usr/bin/chromium` quando disponível. Para escolher outro executável, defina `CHROMIUM_PATH`. A suíte cria um build novo e inicia um servidor local de teste na porta 4173. As duas resoluções principais são 390 × 844 e 1440 × 900 px. Inclui rolagem progressiva e reversa, gestos de toque, movimento reduzido, fluxos de compra, teclado, visualização em 360°, persistência, navegação, captura de telas e verificações automáticas com axe-core no Chromium. Os projetos de celular e computador também verificam larguras de 320 a 1920 px. Use `npm test -- --reporter=html` para gerar um relatório com as capturas anexadas.

## Desempenho

Com a prévia do build aberta, execute `node scripts/frames.mjs` em outro terminal. Se a porta mudar, passe a URL da prévia como argumento. Para repetir sem aceleração gráfica no PowerShell, defina `$env:SOFTWARE="1"` antes de executar e remova a variável depois com `Remove-Item Env:SOFTWARE`.

O roteiro mede os intervalos de `requestAnimationFrame` durante a rolagem pelas seis composições, o parallax da vitrine e o giro pelo controle deslizante. Compare a média, o percentil 95 em milissegundos e o número de intervalos acima de 25 ms. Confira se o shader desenhou quadros. A simulação muda a janela e o toque. O hardware continua sendo o computador que roda o teste.
