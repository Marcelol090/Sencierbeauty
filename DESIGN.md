# Senciér Beauty · Direção de arte e interação

Revisão de 27 de dezembro de 2026 para a loja de body splashes. O ponto de partida foi a vitrine existente, o Guia Oficial de Design e o protótipo da marca. A primeira tarefa de quem chega é encontrar um perfil de perfume e comparar preços. O conteúdo editorial dá contexto à escolha.

## Referências de implementação

A referência principal de interface é [deslop-ui](https://github.com/gwevans/skills). Na capa, o frasco é o foco e há uma única ação de compra em destaque. Os padrões de [rolagem](https://github.com/scrolltide/ai-studio-skill), [componentes](https://github.com/scrolltide/components-skill), [shaders](https://github.com/scrolltide/shaders-skill), [seções](https://github.com/scrolltide/sections-skill) e [interface](https://github.com/scrolltide/ui-skill) foram adaptados à estrutura HTML, CSS e JavaScript da loja. A marca mantém a tipografia e a paleta próprias.

## Hierarquia e direção de arte

A meia-lua da capa combina o jardim, o arco de água, o frasco e a ilustração das notas. Belle Âme abre a seleção. Cada troca atualiza a paleta e a ficha de destino. No celular, as setas ladeiam o frasco acima do título. A foto de aplicação mostra a escala na mão mais adiante.

O Dossiê 360° usa os recortes do catálogo. O atalho para o verso desloca o frasco para dar espaço a uma transcrição legível do rótulo ilustrativo. A foto fica disponível até carregar o recorte.

- Na [categoria Body Mist da PHLUR](https://phlur.com/collections/body-mist), a captura de desktop mostrou frascos em fundos claros, volumes e ações alinhadas, com quatro produtos por linha. Adotamos a escala consistente, com três colunas para acomodar os perfis em português.
- Na [perfumaria Diptyque](https://www.diptyqueparis.com/en_us/l/fragrances.html), a captura mostrou fotografias de contexto, blocos de texto e séries de produtos. A Senciér alterna a escala entre capa, catálogo e ritual. As duas páginas foram inspecionadas visualmente usando capturas de 1440 px no Firecrawl. Essa observação não mede conversão nem descreve o comportamento móvel dessas lojas.
- O [estudo de saúde e beleza do Baymard](https://baymard.com/research-articles/health-and-beauty-ux-research), publicado em fevereiro de 2026, e o [artigo sobre listagens](https://baymard.com/research-articles/product-listing-information) orientaram o uso de imagens complementares e informação comparável. A pesquisa americana serve de referência. Não houve pesquisa própria com clientes da Senciér.

## Grade e componentes

A página usa a grade de 12, 8 e 4 colunas do guia. A largura útil chega a 1320 px. As calhas principais são de 24 px no desktop e 16 px no celular. Para a vitrine, `repeat(auto-fill, minmax(...))` mantém a largura de cada posição depois de filtrar. O cálculo limita a linha a três produtos no desktop e dois abaixo de 941 px. Cada produto precisa de pelo menos 156 px no celular. Quando o espaço é menor, a grade quebra para uma coluna. Referência técnica em [Una Kravets, One line layouts](https://web.dev/articles/one-line-layouts).

Em 390 × 844 px, duas fotos de 171 × 214 px deixam nome, perfil, 200 mL e R$ 64,90 visíveis ao mesmo tempo. Na alternativa de uma coluna, só o primeiro preço cabe. O botão + adiciona 200 mL. Tocar no nome ou na foto abre a ficha, onde os três volumes, as notas e o botão de compra ficam disponíveis mesmo se o 360° não carregar.

O filtro Doces inclui as famílias Floral Gourmand e Gourmand Cremoso. “Me ajude a escolher” fica na mesma área dos filtros. Os dois perfumes em prévia têm identificação própria e ficam fora da sacola.

## Tipografia e cor

| Elemento | Decisão de projeto |
| --- | --- |
| Marca | Manter o desenho vetorial original da Senciér |
| Títulos | Bodoni Moda variável, tamanho óptico 14 na capa e 10 nos demais títulos. Itálico reservado para ênfase |
| Leitura | Archivo em 16 px nos perfis e 18 px nos preços. Texto sem truncamento |
| Fundo e contraste | Marfim `#fffdf9`, tinta `#341a22`, ameixa `#45212e` |
| Acentos | Rosé malva `#863e55` em links e detalhes. O filtro ativo também tem peso maior e sublinhado |

O trabalho de Ellen Lupton em [Thinking with Type, 3ª edição](https://papress.com/products/thinking-with-type-3-edition) orientou a separação entre títulos, texto, alinhamento e grade. [Tiffany Wardle, The Type Founders](https://thetypefounders.com/world-of-type/typography-trends-in-2026/) destaca o uso contextual de tipografia expressiva e contida. No primeiro ensaio, a configuração automática da Bodoni deixava traços quase invisíveis. A revisão óptica preserva as hastes finas em telas menores.

A pesquisa [All the Feels, Adobe, 2026](https://www.adobe.com/express/learn/blog/microtrend-all-the-feels) inspirou a atenção ao tecido, vidro e metal. A [previsão WGSN e Coloro para 2027](https://www.wgsn.com/en/blog/colour-year-2027-luminous-blue) aponta Luminous Blue. Como a identidade já é reconhecível pelos tons quentes, mantivemos a paleta da marca. Previsões de moda não comprovam preferência de compra.

## Movimento e rolagem

- O scroll nativo controla a página. Na capa, a água e as notas se afastam enquanto o frasco inclina até 14°. O shader de cetim em `src/silk.js` desenha em até 240 mil pixels, pausa fora de tela e com um diálogo aberto e mantém a arte visível sem WebGL2. A redução de movimento deixa a capa estática.
- Ao filtrar, o produto que permanece no mesmo lugar fica parado. Os cartões que mudam de posição indicam a direção em até 18 px por 200 ms. No quiz, voltar inverte o sentido da passagem. A informação sempre está disponível durante essas transições.
- A seção com as seis composições começa fechada. Depois de aberta, a rolagem avança as notas nos dois sentidos. A pessoa pode usar setas, gesto lateral, teclado, seleção direta, “Ir aos kits” ou “Fechar”. Em telas baixas ou com movimento reduzido não há fixação. A preferência do sistema é observada em tempo real.
- Em [Designing Interface Animation](https://rosenfeldmedia.com/books/designing-interface-animation/) e no [trecho publicado em A List Apart](https://alistapart.com/article/designing-interface-animation/), Val Head relaciona movimento, orientação e marca. Os tempos escolhidos também consideram a [prática de Emil Kowalski](https://emilkowal.ski/ui/great-animations), o [guia de scroll do Chrome](https://developer.chrome.com/docs/css-ui/scroll-driven-animations) e o [critério 2.3.3 do W3C](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).
- Discussões sobre [conteúdo que demora a aparecer](https://www.reddit.com/r/web_design/comments/odwxj0/anyone_else_sick_of_fade_in_content_on_scroll/) e [perda de controle do scroll](https://www.reddit.com/r/web_design/comments/6fngzw/horrible_scroll_hijacking_by_apple/) foram consultadas pelos trechos públicos indexados. São opiniões de participantes. Para a Senciér, evitar esconder preços em animações e oferecer uma saída da seção fixa foram decisões de projeto.

### A meia-lua em movimento

Em `lucarne.mp4`, por volta de 2 s, a névoa nasce no alto do frasco e dá passagem à cor seguinte. Aos 20 s, o foco muda para as matérias-primas em cartas ilustradas. A adaptação usa um único frasco no centro da cena e antecipa os ingredientes nas três cartas do convite. Assim, a foto do conjunto fica reservada para os kits.

A leitura de [Motion in UX Design, do estúdio Tubik](https://tubikstudio.com/blog/web-animation/), orientou a escolha de um gesto por interação. Com o Firecrawl, conferimos a vitrine da Senciér, a listagem da PHLUR e a [ficha de Orphéon da Diptyque](https://us.diptyqueparis.com/en-us/products/eau-de-parfum-orpheon-orphp75c). Na ficha, a composição separa a imagem grande, as informações de compra e as fotos de contexto. Na Senciér, a comparação dos preços permanece na grade, o movimento se concentra na meia-lua e a ficha reserva o giro para quem decide examinar o produto.

- Ao rolar, as cartas de íris, lavanda e pistache se abrem em leque. O navegador controla o progresso do leque. Sem suporte à linha do tempo da rolagem, as cartas já ficam abertas.
- O caminho `#composicoes` abre diretamente a meia-lua. A página inicial mantém a experiência fechada. As miniaturas reutilizam as artes dos frascos e os ingredientes vêm das composições do catálogo.
- A troca de cor leva 440 ms. Os rótulos se alternam em 415 ms, com o borrifador alinhado. A névoa usa quatro quadros combinados em 880 ms. O gesto de arrastar move os frascos sobre um arco. A seleção direta pula os intermediários. As setas do 360° interpolam o ângulo em 270 ms e o controle manual pode interromper o giro.
- O fundo de estúdio, o arco de líquido, os seis detalhes de ingredientes e os quatro quadros de névoa são artes digitais geradas para esta revisão. As ilustrações ajudam a reconhecer as fragrâncias. A lista de notas vem de `src/catalog.js`.
- A capa pede apenas as artes do destaque atual. A abertura das seis composições traz os outros recortes. Se três quadros de rolagem consecutivos levarem mais de 28 ms cada, a seção reduz os filtros e as máscaras até a próxima carga. Com movimento reduzido, a folha de quadros da névoa fica fora do carregamento e o giro responde imediatamente. Os preços e controles da ficha ficam disponíveis independentemente da animação.

### Parallax das notas

Cada fragrância tem três planos em torno do frasco. Em Libéra, por exemplo, a lavanda acompanha a saída, o jasmim representa o coração e o âmbar aparece no fundo. Os ingredientes se deslocam em ritmos diferentes com a rolagem, o ponteiro ou o arraste. O texto e os controles permanecem no lugar. Com a preferência por movimento reduzido, a composição fica estática e as seis opções continuam acessíveis.

As ilustrações geradas para as notas e as laterais da cena ficam em duas folhas de imagens, `acordes.webp` e `botanica.webp`. A mesma mistura de cores acompanha a cena e as bordas que a ligam ao convite e aos kits. Isso mantém o fundo contínuo mesmo quando a pessoa inverte o sentido da rolagem.

### Da capa ao ritual

Nas capturas de 1440 px feitas pelo Firecrawl, a [Stripe](https://stripe.com/) usa cor em diagonal na abertura, alinhamentos que continuam nos módulos seguintes e uma faixa escura para reunir conteúdos relacionados. A [Aesop](https://www.aesop.com/us/c/fragrance/) alterna fileiras de produtos com fotos de contexto que ocupam metade ou toda a largura. No vídeo de referência, a cena clara com as cartas aos 20 s dá lugar às duas fotos editoriais e, em seguida, à coleção sobre fundo escuro. Essas observações orientaram a mudança de escala e de cor ao longo da loja.

- **Capa e vitrine.** A rolagem movimenta a arte da capa independentemente do texto e dos botões. Na vitrine, as fotos mantêm a escala durante a rolagem e o convite usa fundo liso para destacar as três cartas.
- **Kits e marca.** Uma imagem de cetim ameixa gerada para a Senciér, `cetim-ameixa.webp`, atravessa as duas seções. O recorte marfim parte da borda inferior do cabeçalho dos kits. Quando o texto quebra em duas linhas, o recorte acompanha a mudança de altura. A imagem de aplicação atravessa a volta ao marfim. As perguntas se alinham à foto na coluna da direita.
- **Movimento.** A rolagem move o cetim em até 5% para cada lado do ponto de repouso. As fotos de kits e do ritual passam de 104,5% a 100% dentro dos próprios limites. As técnicas seguem os [exemplos de comércio eletrônico do Chrome](https://developer.chrome.com/blog/css-ui-ecommerce-sda) e o [guia de máscaras CSS do web.dev](https://web.dev/articles/css-masking). A rolagem permanece nativa e o layout é completo com movimento reduzido ou sem suporte a linhas do tempo CSS.
- **Interação.** Um [debate sobre parallax no r/web_design](https://www.reddit.com/r/web_design/comments/2pe82b/a_great_example_of_parallax_scrolling_used_well/), acessível por trechos indexados, destaca o controle da rolagem. Nos testes da Senciér, uma transição da tela inteira ao abrir a meia-lua interferiu no primeiro arraste. A versão final anima apenas a ilustração por 480 ms na abertura e as cartas por 320 ms no retorno. É possível escolher outra fragrância imediatamente.

## Verificação

`npm test` valida o build no Chromium. Inclui a comparação entre uma e duas colunas, compra pelos cards e pela ficha, fallback do 360°, carrinho, descontos, navegação por teclado, toque emulado, redução de movimento e auditoria automática de acessibilidade. Também verifica se o cetim acompanha a rolagem nos dois sentidos enquanto preço e botão mantêm sua posição na grade, além do caminho da seção da marca até a vitrine pelas dúvidas frequentes. Testes em aparelhos físicos e sessões com clientes ainda são recomendados.
