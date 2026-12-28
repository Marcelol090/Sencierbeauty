# Senciér Beauty · Direção de arte e interação

Revisão de 27 de dezembro de 2026 para a loja de body splashes. O ponto de partida foi a vitrine existente, o Guia Oficial de Design e o protótipo da marca. A primeira tarefa de quem chega é encontrar um perfil de perfume e comparar preços. O conteúdo editorial dá contexto à escolha.

## Referências de implementação

A referência principal de interface é [deslop-ui](https://github.com/gwevans/skills). Na capa, o frasco é o foco e há uma única ação de compra em destaque. Os padrões de [rolagem](https://github.com/scrolltide/ai-studio-skill), [componentes](https://github.com/scrolltide/components-skill), [shaders](https://github.com/scrolltide/shaders-skill), [seções](https://github.com/scrolltide/sections-skill) e [interface](https://github.com/scrolltide/ui-skill) foram adaptados à estrutura HTML, CSS e JavaScript da loja. A marca mantém a tipografia e a paleta próprias.

## Referências visuais para a meia-lua

- [PARFS no Behance](https://www.behance.net/gallery/235097547/PARFS-Perfume-Ecommerce-Website-Web-Design-Figma) orientou a separação entre produto e texto. O frasco ocupa o centro. O preço acompanha a ação de abrir a ficha e o link para a vitrine permite pular a sequência.
- [VERVA no Dribbble](https://dribbble.com/shots/27934041-VERVA-Perfume-Landing-Page-Design-Motion) inspirou a troca conjunta da cor de fundo e dos ingredientes de cada fragrância.
- A [demonstração de profundidade da Adobe](https://helpx.adobe.com/in_hi/after-effects/how-to/animate-picture.html) e o [guia de velocidade entre quadros](https://helpx.adobe.com/ca/after-effects/desktop/animate-in-after-effects/speed-between-keyframes/speed.html) orientaram os deslocamentos em velocidades diferentes. A água termina de assentar depois do frasco. As imagens da campanha são as da Senciér.

## Grade e materiais da coleção de sete fragrâncias

A pesquisa pelo Firecrawl incluiu [PARFS 2.0 no Behance](https://www.behance.net/gallery/259393947/PARFS-20-Luxury-Perfume-E-commerce-Website-UIUX) e [Noir no Dribbble](https://dribbble.com/shots/27844432-Noir-Perfume-eCommerce-Website). A solução da Senciér usa fotos com a mesma linha de base, fundo próprio por fragrância e ações alinhadas dentro da fileira. O teste de fragrâncias ocupa o oitavo espaço com o tríptico fornecido pela marca.

A apresentação de vidro e as altas luzes em [Rose Nocturne](https://www.behance.net/gallery/228459107/Rose-Nocturne-Perfume-Commercial) e o vídeo enviado como referência de textura orientaram o acabamento. O site usa o material da Senciér. Nenhum quadro nem áudio do vídeo foi incorporado.

Para a luz, estudamos [Water Caustics Hero do shaderscn](https://www.shaderscn.com/shaders/water-caustics-hero) e [Grain Gradient do Paper](https://shaders.paper.design/grain-gradient). Em `src/silk.js`, uma única superfície WebGL2 calcula luz e granulação, com o brilho concentrado em volta do frasco. O teste do Scrolltide cobre o ciclo, a pausa fora da tela e a recuperação de contexto.

## Hierarquia e direção de arte

A meia-lua da capa combina o jardim, o arco de água, o frasco e a ilustração das notas. Belle Âme abre a seleção. Cada troca atualiza a paleta e a ficha de destino. No celular, o nome aparece acima do frasco e as setas ficam ao alcance dos polegares. A foto de aplicação mostra a escala na mão mais adiante.

O Dossiê 360° usa os recortes do catálogo. O atalho para o verso desloca o frasco para dar espaço a uma transcrição legível do rótulo ilustrativo. A foto fica disponível até carregar o recorte.

- Na [categoria Body Mist da PHLUR](https://phlur.com/collections/body-mist), a captura de desktop mostrou frascos em fundos claros, volumes e ações alinhadas, com quatro produtos por linha. Adotamos a escala consistente, com quatro colunas no desktop.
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
2. As gravuras de íris, lavanda, cacau e pistache foram geradas com o ImageGen e reunidas em `herbario.webp`. O mesmo desenho identifica o ingrediente na busca e a fragrância na comparação. São ilustrações, sempre acompanhadas de texto. As fotos de produto, a paleta de marfim e ameixa e o acento rosé malva continuam os mesmos.
3. A rolagem trabalha o vidro, a luz e os ingredientes. O texto, os preços e os controles ficam estáveis. A tabela permite comparar sem iniciar a animação. O próximo teste com clientes deve observar se conseguem localizar os dois doces, dizer o que têm em comum e voltar de uma ficha sem perder a seleção. A validação automática não mede preferência ou conversão.

## Grade e componentes

A página usa a grade de 12, 8 e 4 colunas do guia. A largura útil chega a 1320 px. As calhas principais são de 24 px no desktop e 16 px no celular. A vitrine mantém quatro colunas no computador, duas no tablet e no celular e uma abaixo de 360 px. Filtrar mantém a escala dos retratos.

No celular, uma faixa horizontal reúne sete miniaturas de ingredientes com nomes visíveis. A faixa acompanha a seleção sem mover a página. Em 390 × 844, os seis intervalos de 16 svh ocupam 810 px de rolagem. Uma margem de 4% de cada lado da troca evita reiniciar a animação quando o dedo oscila. O atalho **Ver coleção** salta direto para a grade. No tablet vertical, as fases dividem uma linha abaixo do produto. O nome, a foto e o preço na vitrine ficam alinhados e o botão + adiciona uma unidade de 200 mL.

O filtro Doces reúne Belle Âme, Doux Pistacchio e Praliné. O guia de escolha recomenda uma das sete fragrâncias.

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

A meia-lua abre a loja. A rolagem nativa percorre seis intervalos para sete cenas. O frasco inclina, o brilho se desloca sobre o vidro e o arco de água e as notas reagem em planos distintos. A seleção por toque, teclado e arraste sincroniza a posição da página. A ação de abrir a ficha e o atalho para a coleção permanecem no lugar.

A luz de fundo em WebGL2 pausa fora da tela. O cenário funciona também sem WebGL. Com movimento reduzido e em janelas baixas, o visitante percorre a seleção manualmente sem fixar a cena. A navegação da loja permanece disponível em qualquer momento.

### Fragrâncias em movimento

A captura da [loja publicada](https://sencier-beauty.vercel.app/#colecao) em 1440 px no Firecrawl mostrou três fotos retangulares na primeira linha. Cada foto reunia o frasco e os ingredientes em uma única imagem. Em `lucarne.mp4`, entre 28 e 30,5 segundos, a moldura em arco permanece no lugar enquanto os ingredientes se afastam do frasco e ultrapassam a borda. Na Senciér, a moldura recorta apenas o cenário. Mantivemos o marfim da página, o contraste em ameixa e as ações acessíveis em repouso.

| Fragrância | Cenário | Saída | Coração | Fundo |
| --- | --- | --- | --- | --- |
| Belle Âme | Rosé com sombras de galhos | Cassis | Íris | Baunilha |
| Libéra | Lavanda com reflexos de luz | Lavanda | Jasmim | Âmbar |
| Noir Velvet | Vinho com luz lateral | Amêndoa e café | Jasmim | Cacau |
| Doux Pistacchio | Pistache com luz de folhagem | Pistache | Peônia | Chantilly |
| Énigme | Champanhe | Pera e cítricos | Flor de laranjeira | Baunilha e âmbar |
| Rosé Pétillant | Rosa | Orvalho | Flor de cerejeira | Pétalas de rosa |
| Praliné | Mel | Avelã | Caramelo e mel | Creme |

Cada recorte representa parte das notas em `src/catalog.js`. Os quatro fundos originais estão em [vitrine.webp](public/images/vitrine.webp). Os três novos usam a cor da fragrância e a luz difusa de `luz.webp`. As notas usam as mesmas imagens da meia-lua, `acentos.webp` e `acordes.webp`. A foto original substitui o conjunto se a imagem do frasco falhar.

O ponto de abertura máxima no toque fica entre o cabeçalho e a barra inferior, no centro do espaço disponível. No desktop, o ponteiro e o foco do teclado aproximam o frasco em 5,4% e abrem as notas em 460 ms. O coração para favoritar, o nome, o preço e a compra ficam fora das camadas animadas. Em notebooks baixos, a moldura passa de 4∶5 a 11∶12 para manter os preços visíveis ao chegar à coleção.

A implementação segue a seção 07 do Guia Oficial de Design e os [estudos de caso de comércio eletrônico do Chrome](https://developer.chrome.com/blog/css-ui-ecommerce-sda). Em navegadores compatíveis, `view-timeline` vincula o progresso de cada foto à rolagem. Nos demais, `src/portraits.js` calcula a posição para os mesmos quadros de animação. A redução de movimento mantém a composição estática.

## Ficha e atendimento

Em telas pequenas, a área de leitura termina acima da faixa de compra. O verso do Dossiê 360° mantém as instruções ao lado da ilustração. O rodapé abre o atendimento sem montar um pedido e dá acesso às condições de frete e trocas.

## Verificação

`npm test` valida o build no Chromium. Inclui a busca por duas notas, a volta da ficha para os favoritos ou para a comparação, a escolha entre uma e duas colunas, compra pelos cards e pela ficha, fallback do 360°, carrinho, preços dos kits, navegação por teclado, toque emulado, redução de movimento e auditoria automática de acessibilidade. Também verifica se a composição acompanha a rolagem nos dois sentidos enquanto preço e botão mantêm sua posição na grade, além do caminho da seção da marca até a vitrine pelas dúvidas frequentes. Testes em aparelhos físicos e sessões com clientes ainda são recomendados.
