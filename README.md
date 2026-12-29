# Senciér Beauty

Vitrine responsiva em português do Brasil para Belle Âme, Libéra, Noir Velvet, Doux Pistacchio, Énigme, Rosé Pétillant e Praliné. O site usa HTML, CSS e JavaScript com Vite. O build inclui as imagens WebP, os ícones Lucide e as fontes Bodoni Moda e Archivo. A direção visual, as fontes consultadas e as decisões de interação estão em [DESIGN.md](DESIGN.md).

## Execução

Use Node.js 22.12 ou mais recente e npm.

```sh
npm ci
npm run dev
```

Para conferir a versão de publicação, execute `npm run build` e `npm run preview`. O diretório `dist/` pode ser servido em hospedagem estática, na raiz ou em um subdiretório. O site usa caminhos relativos. Recomenda-se HTTPS para a cópia do pedido.

## Escolha da fragrância

A meia-lua da capa começa em Belle Âme. Role a página, use as setas, escolha um nome ou arraste o frasco para percorrer as sete fragrâncias. **Ver produto** abre a ficha selecionada. **Ver coleção** leva diretamente à vitrine. No celular, a faixa de nomes acompanha a seleção e aceita deslize horizontal. Em `#colecao`, cada card mostra o nome, um resumo do perfil, o volume de 200 mL e o preço. O filtro **Doces** reúne Belle Âme, Doux Pistacchio e Praliné. **Me ajude a escolher** abre o quiz.

A vitrine tem quatro colunas no desktop, duas de 360 a 940 px e uma abaixo de 360 px. Na comparação em 390 × 844 px, as duas colunas permitem ver os dois produtos doces e seus preços juntos. O teste do Playwright também captura a versão de uma coluna com o mesmo filtro.

* **Buscar** aceita o nome, o perfil ou várias notas. Experimente “café cacau” para ver em quais fases de Noir Velvet elas aparecem. As gravuras funcionam como atalhos de busca.
* **Comparar notas** no desktop e **Comparar** na barra inferior do celular mostram duas fragrâncias com notas em comum, volume e preço. Para trocar um perfume, selecione o nome da coluna. Também é possível começar com dois favoritos. Ao voltar da ficha pela seta, a seleção anterior é recuperada.
* Em **Fragrâncias**, o frasco e as três notas de cada produto acompanham a rolagem. No desktop, passar o ponteiro ou usar Tab aproxima o frasco. No celular, as notas se abrem no centro da tela. A preferência de movimento reduzido mantém todos os elementos em repouso. A direção de arte e as referências estão em [DESIGN.md](DESIGN.md).
* Os links `#composicoes` e `#meia-lua` levam à abertura. Em telas baixas ou com movimento reduzido, os controles continuam disponíveis e a página rola direto para a vitrine.
* A ficha de cada fragrância tem endereço próprio, como `#produto/belle-ame`. As notas, o volume, o preço e a compra ficam disponíveis antes de acionar **Ver em 360°**. O giro é ilustrativo.
* A oitava posição da grade abre o teste de fragrâncias. Filtrar a coleção oculta esse atalho e mantém o botão junto aos filtros.

### Inspirações olfativas

As associações abaixo orientam o conteúdo editorial. As notas da coleção original vêm do protótipo. Os links levam às páginas das respectivas marcas, consultadas via Firecrawl para conferir os perfis olfativos. As referências não indicam equivalência de fórmulas ou vínculo comercial.

| Senciér | Inspiração |
| --- | --- |
| Noir Velvet | [Good Girl](https://www.carolinaherrera.com/us/en/p-fragrance/good-girl-eau-de-parfum) |
| Belle Âme | [La Vie Est Belle](https://www.lancome-usa.com/fragrance/fragrance-by-collection/la-vie-est-belle/la-vie-est-belle-eau-de-parfum/100606.html) |
| Libéra | [Libre](https://www.yslbeautyus.com/fragrance/womens-fragrances/libre/libre-eau-de-parfum/109YSL.html) |
| Doux Pistacchio | [Kayali Yum Pistachio Gelato 33](https://us.kayali.com/products/yum-pistachio-gelato-33) |

## Deploy na Vercel

O projeto `sencier-beauty` está ligado a este repositório. A Vercel usa o preset Vite, executa `npm run build` e serve a pasta `dist`. A configuração está em `vercel.json`.

Para revisar uma alteração, execute `npm test`, envie uma branch de trabalho e confira o endereço de prévia gerado pela Vercel. Teste a vitrine, a ficha do produto e a sacola antes de publicar.

A integração com a Vercel publica a branch `main` em [sencier-beauty.vercel.app](https://sencier-beauty.vercel.app/).

## Funcionamento

- O menu da coleção e as fotos abrem os detalhes. Os filtros separam as famílias do catálogo. A busca aceita nomes, famílias, os termos dos filtros e notas sem exigir acentos. A busca por “rosa” destaca Rosé Pétillant.
- Cada ficha traz saída, coração, fundo e uma ilustração giratória. No Dossiê 360°, use arraste, setas ou o controle deslizante. **Ver verso** exibe o modo de uso e os cuidados em texto ampliado. A foto de referência é do frasco de 200 mL.
- O quiz sugere a fragrância mais escolhida. Em caso de três respostas diferentes, prevalece a preferência pelas notas.
- Favoritos, sacola e tema são guardados no navegador. As abas da mesma loja sincronizam sacola e favoritos sem misturar os dados. Quando o armazenamento é bloqueado, os dados duram até o recarregamento.
- A sacola abre uma conversa com o pedido preenchido. O cliente revisa e envia no WhatsApp. O número comercial fica em `WHATSAPP` em `src/catalog.js`, com código de país e DDD. Também é possível copiar o texto. Se a cópia automática falhar, o texto pode ser selecionado manualmente. O atendimento confirma o pedido, o frete e o pagamento. O site não envia mensagens, cobra valores nem gerencia estoque.

## Catálogo e condições

Ajuste `src/catalog.js` para atualizar produtos, notas, kits, preços em centavos e cálculo do pedido. Confira também os textos comerciais em `index.html` e `src/main.js`.

O catálogo usa um único frasco de 200 mL. O preço em centavos fica em `BOTTLE.price`. Os kits somam as unidades sem desconto e o frete grátis começa em R$ 149. Itens salvos com volumes descontinuados são excluídos da sacola na leitura, sem conversão em novos pedidos.

| Opção | Preço |
| --- | ---: |
| Frasco de 200 mL | R$ 45,90 |
| Trio Assinatura | R$ 137,70 |
| Quarteto Casa | R$ 183,60 |

## Identidade e revisão da marca

A assinatura em `src/wordmark.svg` foi redesenhada a partir da captura enviada. A marca forneceu as fotos de Énigme, Praliné e Noir Velvet e o tríptico da coleção. A foto individual de Rosé Pétillant e os novos recortes foram produzidos com ImageGen a partir dessas referências. O Dossiê 360° é uma simulação com o modo de uso no verso.

As notas das três novas fragrâncias foram aprovadas pelo responsável pela loja. Os dados de formulação dessas três fragrâncias permanecem ausentes até o envio das respectivas fichas técnicas. As licenças de fontes e ícones ficam em `public/licenses/`.

## Verificação com Playwright

```sh
npx playwright install chromium
npm test
```

A configuração utiliza `/usr/bin/chromium` quando disponível. Para escolher outro executável, defina `CHROMIUM_PATH`. A suíte cria um build novo e inicia um servidor local de teste na porta 4173. As duas resoluções principais são 390 × 844 e 1440 × 900 px. Inclui rolagem progressiva e reversa, gestos de toque, movimento reduzido, fluxos de compra, teclado, visualização em 360°, persistência, navegação, captura de telas e verificações automáticas com axe-core no Chromium. Os projetos de celular e computador também verificam larguras de 320 a 1920 px. Use `npm test -- --reporter=html` para gerar um relatório com as capturas anexadas.

## Desempenho

Com a prévia do build aberta, execute `node scripts/frames.mjs` em outro terminal. Se a porta mudar, passe a URL da prévia como argumento. Para repetir sem aceleração gráfica no PowerShell, defina `$env:SOFTWARE="1"` antes de executar e remova a variável depois com `Remove-Item Env:SOFTWARE`.

O roteiro mede os intervalos de `requestAnimationFrame` durante a rolagem pelas sete composições, o parallax da vitrine e o giro pelo controle deslizante. Compare a média, o percentil 95 em milissegundos e o número de intervalos acima de 25 ms. Confira se o shader desenhou quadros. A simulação muda a janela e o toque. O hardware continua sendo o computador que roda o teste.

Para repetir apenas a abertura, use `node scripts/frames.mjs --hero --runs 3`. Cada rodada cria páginas novas no mesmo navegador. A medição começa após a preparação das imagens. Compare também o percentil 99, o pior intervalo e os registros acima de 25 e 50 ms. Esses números medem o ritmo das chamadas do navegador, sem garantir a apresentação de todos os quadros pela tela.

Para medir a primeira visita, execute `node scripts/frames.mjs --hero --cold --runs 3`. Cada resolução inicia um novo processo do Chromium. O teste solicita a rolagem após `DOMContentLoaded`, sem aguardar as imagens, as fontes ou a pausa de 800 ms. O bloco `startup` separa a primeira pintura de conteúdo e os intervalos observados até o primeiro quadro do gesto. Em `worstStalls`, confira a posição e a fragrância nos intervalos longos. O sistema operacional e o driver de vídeo podem manter caches entre rodadas.

Em um celular, abra a loja com `/?fps=1` e toque em **Medir FPS**. Durante oito segundos, a abertura percorre as sete fragrâncias e volta ao início. O cabeçalho exibe a média e o pior intervalo. Toque no resultado para repetir ou abra o endereço sem o parâmetro para voltar à loja normal. O teste respeita a redução de movimento, para quando a página fica oculta e não transmite resultados.
