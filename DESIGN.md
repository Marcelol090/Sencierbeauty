# Senciér Beauty · Direção de arte e interação

Revisão de 13 de dezembro de 2026 para a loja de body splashes. O ponto de partida foi a vitrine existente, o Guia Oficial de Design e o protótipo da marca. A primeira tarefa de quem chega é encontrar um perfil de perfume e comparar preços. O conteúdo editorial dá contexto à escolha.

## Hierarquia e direção de arte

A capa apresenta Belle Âme em uma única cena de cetim e íris. O frasco diagonal ocupa o lado direito da imagem no desktop. No celular, a imagem vem antes do título, e “Ver fragrâncias” leva diretamente aos produtos. A imagem de aplicação aparece perto das orientações de uso. As duas imagens têm funções diferentes, apresentar o frasco e mostrar a escala na mão.

A abertura usa a nova composição digital `public/images/belle-ame-cetim.webp`, criada com as referências de embalagem do projeto. Ela é uma ilustração de campanha. A vitrine e o 360° compartilham os recortes do catálogo. As quatro fotos originais continuam na ficha de cada produto. As artes de terceiros consultadas serviram apenas para pesquisa.

- Na [categoria Body Mist da PHLUR](https://phlur.com/collections/body-mist), a captura de desktop mostrou frascos em fundos claros, volumes e ações alinhadas, com quatro produtos por linha. Adotamos a escala consistente, com três colunas para acomodar os perfis em português.
- Na [perfumaria Diptyque](https://www.diptyqueparis.com/en_us/l/fragrances.html), a captura mostrou fotografias de contexto, blocos de texto e séries de produtos. A Senciér alterna a escala entre capa, catálogo e ritual. As duas páginas foram inspecionadas visualmente usando capturas de 1440 px no Firecrawl. Essa observação não mede conversão nem descreve o comportamento móvel dessas lojas.
- O [estudo de saúde e beleza do Baymard](https://baymard.com/research-articles/health-and-beauty-ux-research), publicado em fevereiro de 2026, e o [artigo sobre listagens](https://baymard.com/research-articles/product-listing-information) orientaram o uso de imagens complementares e informação comparável. A pesquisa americana serve de referência. Não houve pesquisa própria com clientes da Senciér.

## O que torna a vitrine reconhecível

Em 13 de dezembro de 2026, consultamos dez discussões no Reddit com o Firecrawl. A leitura é qualitativa. Cada comunidade descreve suas próprias prioridades e os votos não permitem estimar a preferência dos clientes da Senciér. O estudo do Baymard citado acima ajudou a separar recomendações de usabilidade para o varejo de preferências estéticas pessoais.

### Encontrar e comparar

- A busca da McMaster-Carr aparece entre os [exemplos de lojas](https://www.reddit.com/r/UXDesign/comments/1izwgqc/which_ecommerce_website_has_the_best_uiux_design/) citados em r/UXDesign. Os comentários sobre [filtros avançados](https://www.reddit.com/r/UXDesign/comments/ye19a4/examples_of_good_advanced_search_design/itvb5y0/) e [as necessidades de quem compra](https://www.reddit.com/r/ecommerce/comments/zqw4x1/mcmaster_one_of_the_best_ecommerce_sites_around/j10dk48/) explicam o elogio. Outra [discussão sobre boas lojas](https://www.reddit.com/r/UXDesign/comments/13mvryq/best_ecommerce_experience/) lembra que a tarefa muda de uma loja para outra. Aqui, quem descreve o perfume como “doce” usa o filtro da vitrine. Quem lembra um ingrediente pode ir direto à busca.
- Em r/fragrance, participantes recomendam [pesquisar por notas](https://www.reddit.com/r/fragrance/comments/14tsdls/where_to_find_perfumes_by_scentingredients/jr422c4/). Para quem escreve “cafe cacau”, o resultado explica em que momentos as notas aparecem em Noir Velvet. A mesma consulta aceita acentos, vírgulas e a ordem inversa.
- Há elogios à [versão móvel do Parfumo](https://www.reddit.com/r/fragrance/comments/1h0bltm/what_site_do_you_like_best_for_learning_about_a/lz2n9wp/) e à [legibilidade da pirâmide do Fragrantica](https://www.reddit.com/r/fragrance/comments/1gunjr7/pros_and_cons_of_fragrantica_and_parfumo/lxwguuc/). Uma pessoa pede especificamente para [comparar o que duas fragrâncias têm em comum](https://www.reddit.com/r/fragrance/comments/aan1l3/is_there_any_site_or_something_where_you_can/). Na Senciér, “Comparar” abre duas colunas alinhadas por fase. Os nomes das fragrâncias funcionam como seletores e acompanham a rolagem da tabela. O destaque usa a grafia completa das notas, ignorando acentos e caixa. A comparação preserva a distinção entre “baunilha” e “baunilha de Madagascar”.
- Em 390 px, “Comparar” ocupa o lugar do quiz na barra inferior. “Me ajude a escolher” continua junto à vitrine e no menu. A dupla parte da seleção visível ou dos primeiros favoritos escolhidos. Quando só há uma fragrância no filtro, a segunda coluna recebe outra opção do catálogo. A seta de retorno da ficha recupera o par, a busca ou os favoritos.

### Como evitar uma página com cara de modelo pronto

Nos debates de r/web_design sobre [padrões repetidos em interfaces geradas](https://www.reddit.com/r/web_design/comments/1wkwns6/what_makes_a_ui_look_ai_generated/) e [sinais de pouco acabamento](https://www.reddit.com/r/web_design/comments/1vgdi27/whats_one_giveaway_that_the_website_was_ai/), aparecem críticas a chamadas minúsculas em caixa alta, slogans genéricos, selos, ícones e transições sem função. Três decisões traduzem essa crítica para o catálogo.

1. A capa já tem o logotipo e o nome do perfume. Retiramos “Coleção Senciér” e os rótulos repetidos antes da meia-lua e da história da marca. O itálico distingue a campanha e as fases do perfume. Os títulos de serviço são diretos. O bloco sobre a Senciér ensina uma combinação de Libéra e Belle Âme.
2. As gravuras de íris, lavanda, cacau e pistache foram geradas com o ImageGen e reunidas em `herbario.webp`. O mesmo desenho identifica o ingrediente na busca, a fragrância na comparação e as cartas junto à meia-lua. São ilustrações, sempre acompanhadas de texto. As fotos de produto, a paleta de marfim e ameixa e o acento rosé malva continuam os mesmos.
3. A rolagem trabalha o vidro, a luz e os ingredientes. O texto, os preços e os controles ficam estáveis. A tabela permite comparar sem iniciar a animação. O próximo teste com clientes deve observar se conseguem localizar os dois doces, dizer o que têm em comum e voltar de uma ficha sem perder a seleção. A validação automática não mede preferência ou conversão.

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

- O scroll nativo controla a página. A foto da capa se desloca em até 7% no desktop e se funde ao marfim durante a saída. A foto do ritual muda de escala em 4%. Os efeitos usam linhas do tempo CSS e ficam estáticos onde não há suporte.
- Ao filtrar, o produto que permanece no mesmo lugar fica parado. Os cartões que mudam de posição indicam a direção em até 18 px por 200 ms. No quiz, voltar inverte o sentido da passagem. A informação sempre está disponível durante essas transições.
- A meia-lua começa fechada. Depois de aberta, a rolagem avança as notas nos dois sentidos. A pessoa pode usar setas, gesto lateral, teclado, seleção direta, “Ir aos kits” ou “Fechar”. Em telas baixas ou com movimento reduzido não há fixação. A preferência do sistema é observada em tempo real.
- Em [Designing Interface Animation](https://rosenfeldmedia.com/books/designing-interface-animation/) e no [trecho publicado em A List Apart](https://alistapart.com/article/designing-interface-animation/), Val Head relaciona movimento, orientação e marca. Os tempos escolhidos também consideram a [prática de Emil Kowalski](https://emilkowal.ski/ui/great-animations), o [guia de scroll do Chrome](https://developer.chrome.com/docs/css-ui/scroll-driven-animations) e o [critério 2.3.3 do W3C](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).
- Discussões sobre [conteúdo que demora a aparecer](https://www.reddit.com/r/web_design/comments/odwxj0/anyone_else_sick_of_fade_in_content_on_scroll/) e [perda de controle do scroll](https://www.reddit.com/r/web_design/comments/6fngzw/horrible_scroll_hijacking_by_apple/) foram consultadas pelos trechos públicos indexados. São opiniões de participantes. Para a Senciér, evitar esconder preços em animações e oferecer uma saída da seção fixa foram decisões de projeto.

### Fragrâncias em movimento

A captura da [loja publicada](https://sencier-beauty.vercel.app/#colecao) em 1440 px no Firecrawl mostrou três fotos retangulares na primeira linha. Cada foto reunia o frasco e os ingredientes em uma única imagem. Em `lucarne.mp4`, entre 28 e 30,5 segundos, a moldura em arco permanece no lugar enquanto os ingredientes se afastam do frasco e ultrapassam a borda. Na Senciér, a moldura recorta apenas o cenário. Mantivemos o marfim da página, o contraste em ameixa e as ações acessíveis em repouso.

| Fragrância | Cenário | Saída | Coração | Fundo |
| --- | --- | --- | --- | --- |
| Belle Âme | Rosé com sombras de galhos | Cassis | Íris | Baunilha |
| Libéra | Lavanda com reflexos de luz | Lavanda | Jasmim | Âmbar |
| Noir Velvet | Vinho com luz lateral | Amêndoa e café | Jasmim | Cacau |
| Doux Pistacchio | Pistache com luz de folhagem | Pistache | Peônia | Chantilly |

Cada recorte representa parte das notas em `src/catalog.js`. Os quatro fundos são novas artes digitais reunidas em [vitrine.webp](public/images/vitrine.webp). As notas usam as mesmas imagens da meia-lua, `acentos.webp` e `acordes.webp`. A foto original substitui o conjunto se a imagem do frasco falhar.

O ponto de abertura máxima no toque fica entre o cabeçalho e a barra inferior, no centro do espaço disponível. No desktop, o ponteiro e o foco do teclado aproximam o frasco em 5,4% e abrem as notas em 460 ms. O coração para favoritar, o nome, o preço e a compra ficam fora das camadas animadas. Em notebooks baixos, a moldura passa de 4∶5 a 11∶12 para manter os preços visíveis ao chegar à coleção.

A implementação segue a seção 07 do Guia Oficial de Design e os [estudos de caso de comércio eletrônico do Chrome](https://developer.chrome.com/blog/css-ui-ecommerce-sda). Em navegadores compatíveis, `view-timeline` vincula o progresso de cada foto à rolagem. Nos demais, `src/portraits.js` calcula a posição para os mesmos quadros de animação. A redução de movimento mantém a composição estática.

### A meia-lua em movimento

Em `lucarne.mp4`, por volta de 2 s, a névoa nasce no alto do frasco e dá passagem à cor seguinte. Aos 20 s, o foco muda para as matérias-primas em cartas ilustradas. A adaptação usa um único frasco no centro da cena e antecipa os ingredientes nas três cartas do convite. Assim, a foto do conjunto fica reservada para os kits.

A leitura de [Motion in UX Design, do estúdio Tubik](https://tubikstudio.com/blog/web-animation/), orientou a escolha de um gesto por interação. Com o Firecrawl, conferimos a vitrine da Senciér, a listagem da PHLUR e a [ficha de Orphéon da Diptyque](https://us.diptyqueparis.com/en-us/products/eau-de-parfum-orpheon-orphp75c). Na ficha, a composição separa a imagem grande, as informações de compra e as fotos de contexto. Na Senciér, a comparação dos preços permanece na grade, o movimento se concentra na meia-lua e a ficha reserva o giro para quem decide examinar o produto.

- Na abertura, um único recuo de câmera revela o cetim. Ao rolar, as cartas de íris, lavanda e pistache se abrem em leque. O navegador controla o progresso do leque. Sem suporte à linha do tempo da rolagem, as cartas já ficam abertas.
- O caminho `#composicoes` abre diretamente a meia-lua. A página inicial mantém a experiência fechada. As miniaturas reutilizam as artes dos frascos e os ingredientes vêm das composições do catálogo.
- A troca de cor leva 440 ms. Os rótulos se alternam em 415 ms, com o borrifador alinhado. A névoa usa quatro quadros combinados em 880 ms. O gesto de arrastar move os frascos sobre um arco. A seleção direta pula os intermediários. As setas do 360° interpolam o ângulo em 270 ms e o controle manual pode interromper o giro.
- O fundo de estúdio, o arco de líquido, os seis detalhes de ingredientes e os quatro quadros de névoa são artes digitais geradas para esta revisão. As ilustrações ajudam a reconhecer as fragrâncias. A lista de notas vem de `src/catalog.js`.
- O navegador carrega as imagens exclusivas da meia-lua quando a seção é aberta. Com movimento reduzido, a folha de quadros da névoa fica fora do carregamento e o giro responde imediatamente. Os preços e controles da ficha ficam disponíveis independentemente da animação.

### Parallax das notas

Cada fragrância tem três planos em torno do frasco. Em Libéra, por exemplo, a lavanda acompanha a saída, o jasmim representa o coração e o âmbar aparece no fundo. Os ingredientes se deslocam em ritmos diferentes com a rolagem, o ponteiro ou o arraste. O texto e os controles permanecem no lugar. Com a preferência por movimento reduzido, a composição fica estática e as seis opções continuam acessíveis.

As ilustrações geradas para as notas e as laterais da cena ficam em duas folhas de imagens, `acordes.webp` e `botanica.webp`. A mesma mistura de cores acompanha a cena e as bordas que a ligam ao convite e aos kits. Isso mantém o fundo contínuo mesmo quando a pessoa inverte o sentido da rolagem.

### Da capa ao ritual

Nas capturas de 1440 px feitas pelo Firecrawl, a [Stripe](https://stripe.com/) usa cor em diagonal na abertura, alinhamentos que continuam nos módulos seguintes e uma faixa escura para reunir conteúdos relacionados. A [Aesop](https://www.aesop.com/us/c/fragrance/) alterna fileiras de produtos com fotos de contexto que ocupam metade ou toda a largura. No vídeo de referência, a cena clara com as cartas aos 20 s dá lugar às duas fotos editoriais e, em seguida, à coleção sobre fundo escuro. Essas observações orientaram a mudança de escala e de cor ao longo da loja.

- **Capa e vitrine.** No desktop, a diagonal acompanha o cetim abaixo do frasco. A borda se alinha à grade com o avanço da página. No celular, o rosé da imagem se estende sob o título e termina em marfim. Os frascos da vitrine ocupam o mesmo espaço mesmo durante a aproximação de câmera.
- **Kits e marca.** Uma imagem de cetim ameixa gerada para a Senciér, `cetim-ameixa.webp`, atravessa as duas seções. O recorte marfim parte da borda inferior do cabeçalho dos kits. Quando o texto quebra em duas linhas, o recorte acompanha a mudança de altura. A imagem de aplicação atravessa a volta ao marfim. As perguntas se alinham à foto na coluna da direita.
- **Movimento.** A rolagem move o cetim em até 5% para cada lado do ponto de repouso. As fotos dos kits e da aplicação passam de 104,5% a 100% dentro dos próprios limites. As técnicas seguem os [exemplos de comércio eletrônico do Chrome](https://developer.chrome.com/blog/css-ui-ecommerce-sda) e o [guia de máscaras CSS do web.dev](https://web.dev/articles/css-masking). A rolagem permanece nativa e o layout é completo com movimento reduzido ou sem suporte a linhas do tempo CSS.
- **Interação.** Um [debate sobre parallax no r/web_design](https://www.reddit.com/r/web_design/comments/2pe82b/a_great_example_of_parallax_scrolling_used_well/), acessível por trechos indexados, destaca o controle da rolagem. Nos testes da Senciér, uma transição da tela inteira ao abrir a meia-lua interferiu no primeiro arraste. A versão final anima apenas a ilustração por 480 ms na abertura e as cartas por 320 ms no retorno. É possível escolher outra fragrância imediatamente.

## Verificação

`npm test` valida o build no Chromium. Inclui a busca por duas notas, a volta da ficha para os favoritos ou para a comparação, a escolha entre uma e duas colunas, compra pelos cards e pela ficha, fallback do 360°, carrinho, descontos, navegação por teclado, toque emulado, redução de movimento e auditoria automática de acessibilidade. Também verifica se o cetim acompanha a rolagem nos dois sentidos enquanto preço e botão mantêm sua posição na grade, além do caminho da seção da marca até a vitrine pelas dúvidas frequentes. Testes em aparelhos físicos e sessões com clientes ainda são recomendados.
