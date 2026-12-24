# Fichas das estações

## Catálogo de frotas

As fichas de metrô e monotrilho usam linhas de referência, sem rastreamento em tempo real. A categoria histórica inclui séries modernizadas, em reserva ou fora da operação regular. Os lotes da ViaQuatro aparecem separados. A tabela de linhas no banco mantém referências de frota históricas e atuais. As fichas abaixo consideram remanejamentos documentados até dezembro de 2026.

- [Metrô · séries e modernizações](https://www.metro.sp.gov.br/tecnologia/trens-frota/), [evolução tecnológica](https://www.metro.sp.gov.br/tecnologia/evolucao/) e [infraestrutura de 2026](https://transparencia.metrosp.com.br/sites/default/files/Infraestrutura%20-%202026.pdf).
- [Distribuição após os remanejamentos](https://viatrolebus.com.br/2024/04/frota-i-e-g-realocadas-metro-de-sp-faz-mudancas-em-trens/), [reserva da Frota E](https://www.metrocptm.com.br/trens-com-portas-mais-largas-sao-realocados-para-a-linha-3-vermelha/) e [situação das frotas F e P](https://www.metrocptm.com.br/com-demanda-recorde-linha-5-lilas-segue-com-frota-de-trens-apertada/).
- [Série 600](https://revistaferroviaria.com.br/2024/06/veja-14-detalhes-sobre-os-novos-trens-da-serie-600-da-linha-6-laranja/) e [inventário de séries, lotes e fabricantes](https://pt.wikipedia.org/wiki/Frota_do_Metropolitano_de_S%C3%A3o_Paulo). Veja também as fontes por linha a seguir.
- Fotos do Wikimedia Commons convertidas em WebP e redimensionadas, com enquadramento visual na grade. Consulte [créditos, originais e licenças](data/credits.json). Cada foto conserva a licença indicada individualmente. A foto da Frota N apresenta o protótipo.

## Critérios do cadastro

Levantamento inicial de dezembro de 2026. O arquivo scripts/facilities.mjs reúne a seleção usada no seed. A consulta supabase/revisao.sql lista cada estação com suas linhas e os novos campos.

A gestão considera quem opera a linha, independentemente de quem é dono da infraestrutura. A Linha 17 consta como operação pública do Metrô na fase consultada. Revisar quando terminar a operação transitória. As frotas indicam séries ou fabricantes documentados em cada linha. Uma referência histórica não garante alocação exclusiva nem a composição em serviço hoje.

Em conexões, o ano vem da estação de referência no cadastro. O campo facilities_scope identifica quando os dados físicos correspondem a uma plataforma ou parte do complexo. A quantidade de plataformas considera ilhas e laterais descritas nas fichas, sem contar cada face de uma ilha duas vezes. A quantidade de vias é independente. A extensão vem de projetos ou de informes de obra e requer verificação em campo. Em São Mateus, a documentação de projeto diverge da ficha da estação, portanto as medidas ficaram em aberto.

Nos terminais externos, a posição fora da catraca ferroviária foi inferida pela localização. O campo restroom indica a disponibilidade documentada, sem garantia de que um sanitário esteja aberto ou gratuito em determinado horário. Quando há banheiro confirmado, mas não o lado, foi usado available. Não use none para uma lacuna de informação. O mesmo princípio vale para tombamento, em que NULL não significa que o imóvel não é tombado. O ano de reforma é o último identificado na fonte consultada.

## Fontes por tema

- [Metrô • Estruturas por estação](<https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/>)
- [Metrô • Localização de sanitários](<https://www.metro.sp.gov.br/sua-viagem/acessibilidade/sanitario-publico/>)
- [Metrô • Frotas das linhas 1, 2, 3 e 15](<https://www.metro.sp.gov.br/tecnologia/trens-frota/>)
- [Linha 4](<https://www.dellner.com/wp-content/uploads/2022/08/Dellner-in-the-South-American-markets-2025.pdf#page=14>)
- [Linha 5](<https://www.viamobilidade.com.br/assets/viamobilidade/ccr-viamobilidade/public/media/page/content/files/20231227134416258-Carta%20de%20Servi%C3%A7os_viamobilidade.pdf#page=2>)
- [Linha 6](<https://www.alstom.com/pt/press-releases-news/2026/7/alstom-celebra-inicio-da-operacao-da-linha-6-laranja-com-trens-produzidos-em-taubate>)
- [Linha 7](<https://tictrens.s3.dualstack.sa-east-1.amazonaws.com/assets/gallery/docs/carta-de-servicos-ao-passageiro-tic-trens-20251204.pdf#page=3>)
- [Linhas 8 e 9](<https://www.viamobilidade.com.br/assets/viamobilidade/ccr-viamobilidade/public/media/page/content/files/20240320113030922-L8e9%20%7B%204%C2%AA%20Em.%20de%20Deb.%20-%20Prospecto%20Definitivo.pdf#page=584>)
- [Linha 10](<https://www.cptm.sp.gov.br/wcm/connect/cptm_content/cptm/noticias/cptm-inicia-testes-de-wi-fi-embarcado-em-trem-da-linha-10-turquesa-a-partir-de-sexta-feira-22>)
- [Linha 11](<https://www.cptm.sp.gov.br/esg-consciente/Governanca/BalancosDemonstrativos/Balan%C3%A7o%20Social%202014.PDF#page=10>)
- [Linha 12](<https://www.metrocptm.com.br/trem-da-serie-2070-volta-a-circular-na-linha-12-safira/>)
- [Linha 13](<https://www.cptm.sp.gov.br/dx/api/dam/v1/collections/e793710a-001e-4232-b202-73af2387cfe1/items/4260f5c1-cd0d-4e84-a45a-4729290a6634/renditions/480af0cc-bfe8-47ae-b6c7-5212c6dcd920?binary=true#page=17>)
- [Linha 17](<https://www.metro.sp.gov.br/pt_BR/2025/08/14/chega-terceiro-trem-da-linha-17-ouro/>)
- [Banheiros da Linha 5](<https://trilhos.motiva.com.br/linha-5-lilas/noticias/2026/dezembro/motiva-amplia-recursos-de-acessibilidade-e-registra-mais-de-108-/>)
- [Extensão das plataformas da Linha 15](<https://www.metro.sp.gov.br/2018/02/20/20-02-2018-alckmin-realiza-primeira-viagem-de-inspecao-em-novo-trecho-da-linha-15-prata-do-metro/>)
- [Projeto da Linha 15](<https://www.parceriaseminvestimentos.sp.gov.br/dx/api/dam/v1/collections/c608e9e1-cc41-4239-9abb-c14de1135591/items/183df056-450b-48b3-a742-ee33b1a8b21d/renditions/bb2d7c9b-6ebc-495b-baad-9eb146faecd8?binary=true#page=3>)
- [Higienópolis-Mackenzie](<https://www.metro.sp.gov.br/2013/11/22/22-11-2013-metro-realiza-obras-na-futura-estacao-higienopolis-mackenzie-neste-domingo-dia-24/>)
- [Oscar Freire](<https://www.metro.sp.gov.br/2013/09/27/27-09-2013-metro-executa-obras-na-futura-estacao-oscar-feire-neste-domingo/>)
- [Ambuitá](<https://trilhos.motiva.com.br/viamobilidade8e9/linha-8---diamante/ambuita/>)
- [Tombamento da Luz](<https://drive.prefeitura.sp.gov.br/cidade/upload/5a6c7_RES.%20SC%20N%2025%20-%20Estacao%20da%20Luz.pdf#page=1>)
- [Tombamento de Júlio Prestes](<https://drive.prefeitura.sp.gov.br/cidade/upload/ec7a3_RES.%20SC%20N%2027%20-%20Estacao%20Julio%20Prestes.pdf#page=1>)
- [Varginha](<https://www.al.sp.gov.br/repositorio/ementario/anexos/608d404b-1cfd-479d-abf2-4d82560f5d02.pdf#page=475>)
- [Campo Belo](<https://www.metro.sp.gov.br/2019/04/08/08-04-2019-metro-entrega-estacao-campo-belo-e-conclui-ampliacao-da-linha-5-lilas/>)
- [Abertura da Linha 6](<https://prefeitura.sp.gov.br/w/linha-6-laranja-inaugura-nova-fase-para-a-brasil%C3%A2ndia-e-aproxima-a-zona-norte-do-centro-de-s%C3%A3o-paulo>)
- [Linha 6 subterrânea](<https://www.bibliotecajuridica.sp.gov.br/conheca-as-obras-da-linha-6-laranja-que-ligara-a-brasilandia-ao-centro-de-sao-paulo/>)
- [Linha 4 subterrânea](<https://prefeitura.sp.gov.br/web/comunicacao/w/noticias/115947>)

Os anos originalmente importados do [CEM/USP](https://centrodametropole.fflch.usp.br/pt-br/node/17668) foram mantidos onde não havia correção específica. Para Oratório, considerou-se o início do [atendimento ao público em 2014](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-15-prata/).

## Páginas individuais do Metrô

- [Estação Jabaquara-Comitê Paralímpico Brasileiro](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-jabaquara/)
- [Estação Conceição](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-conceicao/)
- [Estação São Judas](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-sao-judas/)
- [Estação Saúde](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-saude/)
- [Estação Praça da Árvore](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-praca-arvore/)
- [Estação Santa Cruz](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-santa-cruz/)
- [Estação Vila Mariana](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-vila-mariana/)
- [Estação Ana Rosa](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-ana-rosa/)
- [Estação Paraíso](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-paraiso/)
- [Estação Vergueiro-Sebrae](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-vergueiro/)
- [Estação São Joaquim](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-sao-joaquim/)
- [Estação Japão-Liberdade](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-liberdade/)
- [Estação Sé](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-se/)
- [Estação São Bento](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-sao-bento/)
- [Estação Luz](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-luz/)
- [Estação Tiradentes](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-tiradentes/)
- [Estação Armênia](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-armenia/)
- [Estação Portuguesa-Tietê](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-portuguesa-tiete/)
- [Estação Carandiru](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-carandiru/)
- [Estação Santana](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-santana/)
- [Estação Jardim São Paulo-Ayrton Senna](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-jardim-sao-paulo/)
- [Estação Parada Inglesa](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-parada-inglesa/)
- [Estação Tucuruvi](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-1-azul/estacao-tucuruvi/)
- [Estação Vila Prudente](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-2-verde/estacao-vila-prudente/)
- [Estação Tamanduateí](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-2-verde/estacao-tamanduatei/)
- [Estação Sacomã](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-2-verde/estacao-sacoma/)
- [Estação Alto do Ipiranga](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-2-verde/estacao-alto-ipiranga/)
- [Estação Santos-Imigrantes](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-2-verde/estacao-santos-imigrantes/)
- [Estação Chácara Klabin](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-2-verde/estacao-chacara-klabin/)
- [Estação Brigadeiro](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-2-verde/estacao-brigadeiro/)
- [Estação Trianon-Masp](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-2-verde/estacao-trianon-masp/)
- [Estação Consolação](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-2-verde/estacao-consolacao/)
- [Estação Clínicas](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-2-verde/estacao-clinicas/)
- [Estação S. N. Sra. Fátima-Sumaré](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-2-verde/estacao-sumare/)
- [Estação Vila Madalena](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-2-verde/estacao-vila-madalena/)
- [Estação Corinthians-Itaquera](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-itaquera/)
- [Estação Artur Alvim](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-artur-alvim/)
- [Estação Patriarca-Vila Ré](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-patriarca/)
- [Estação Guilhermina-Esperança](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-guilhermina-esperanca/)
- [Estação Vila Matilde](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-vila-matilde/)
- [Estação Penha-Lojas Besni](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-penha/)
- [Estação Carrão-Assaí Atacadista](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-carrao/)
- [Estação Tatuapé](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-tatuape/)
- [Estação Belém](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-belem/)
- [Estação Bresser-Mooca](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-bresser-mooca/)
- [Estação Brás](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-bras/)
- [Estação Pedro II](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-pedro-II/)
- [Estação Anhangabaú](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-anhangabau/)
- [Estação República](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-republica/)
- [Estação Santa Cecília](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-santa-cecilia/)
- [Estação Marechal Deodoro](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-marechal-deodoro/)
- [Estação Palmeiras-Barra Funda](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-3-vermelha/estacao-barra-funda/)
- [Estação Vila Prudente](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-15-prata/estacao-vila-prudente/)
- [Estação Oratório](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-15-prata/estacao-oratorio/)
- [Estação São Lucas](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-15-prata/estacao-sao-lucas/)
- [Estação Camilo Haddad](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-15-prata/estacao-camilo-haddad/)
- [Estação Vila Tolstói](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-15-prata/estacao-vila-tolstoi/)
- [Estação Vila União](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-15-prata/estacao-vila-uniao/)
- [Estação Jardim Planalto](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-15-prata/estacao-jd-planalto/)
- [Estação Sapopemba](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-15-prata/estacao-sapopemba/)
- [Estação Fazenda da Juta](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-15-prata/estacao-fazenda-da-juta/)
- [Estação São Mateus](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-15-prata/estacao-sao-mateus/)
- [Estação Jardim Colonial](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-15-prata/estacao-jd-colonial/)
- [Estação Morumbi](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-17-ouro/estacao-morumbi/)
- [Estação Chucri Zaidan](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-17-ouro/estacao-chucri-zaidan/)
- [Estação Vila Cordeiro](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-17-ouro/estacao-vila-cordeiro/)
- [Estação Campo Belo](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-17-ouro/estacao-campo-belo/)
- [Estação Vereador José Diniz](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-17-ouro/estacao-vereador-jose-diniz/)
- [Estação Brooklin Paulista](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-17-ouro/estacao-brooklin-paulista/)
- [Estação Aeroporto de Congonhas](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-17-ouro/estacao-aeroporto-de-congonhas/)
- [Estação Washington Luís](https://www.metro.sp.gov.br/sua-viagem/linhas-estacoes/linha-17-ouro/estacao-washington-luis/)
