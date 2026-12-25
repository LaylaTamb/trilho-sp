# Trilho SP

Aplicativo Next.js 15, React 19, TypeScript, Tailwind e Leaflet. Os dados e a autenticação estão no projeto [Metro](https://supabase.com/dashboard/project/uvbqjtgnnukmxuqyridl). O projeto Vitrine não faz parte desta aplicação.

## Rodar e conferir

Use Node 22 ou 24. Execute `npm ci` e `npm run dev`. Para testar o modo instalável, execute `npm run build` e `npm start` e abra http://localhost:3000. Em um celular, a instalação exige HTTPS. No Android use Instalar aplicativo no navegador. No Safari do iOS, use Compartilhar e Adicionar à Tela de Início.

A lista funciona sem conexão após o primeiro carregamento completo. Login, gravação, mural, progresso atualizado e geração do PNG dependem de internet. O service worker guarda recursos estáticos e a página pública. Ele não armazena respostas de autenticação, cards nem mapas externos. A base local de estações vem de data/network.json.

As rotas de navegação usam fragmentos, como /#lista, /#estacao/sp140 e /#perfil/usuario. As estações compartilhadas contam uma vez na rede e uma vez em cada linha. Marcar uma conexão ativa apenas as linhas já em operação nessa estação. A porcentagem, as metas e o card consideram somente estações abertas. O card mostra a distribuição e a média das notas de estações, incluindo zeros e meias estrelas. Estações sem nota e avaliações de linhas ficam fora dessa média. Uma linha tracejada indica um segmento previsto. As linhas do mapa conectam coordenadas em ordem e não representam a geometria exata dos trilhos ou o itinerário de cada serviço.

## Interação e aparência

Em `/#frotas`, o catálogo de metrô e monotrilho separa a circulação habitual do acervo histórico. Filtre pela linha ou use os botões de linha nas fichas. Toque nas fotos para ampliá-las. O serviço de cache guarda as fotos consultadas. Os créditos estão em data/credits.json e as referências em FONTES.md.

O botão Detalhes abre a ficha da estação e a média pública. Voltar retoma o formulário de onde você veio. Ao acessar uma ficha por link direto, Voltar abre a lista. A extensão da plataforma e o número de vias ficaram fora da interface, com os registros originais preservados no banco.

Cada estrela tem duas áreas de toque. A esquerda soma meia estrela e a direita completa a estrela. Zero é uma nota válida. Limpar remove a nota da estação. O banco aceita apenas múltiplos de 0,5 entre 0 e 5.

Estações previstas aparecem tracejadas e ficam bloqueadas para visitas e avaliações. Para incluir uma abertura no progresso, atualize planned em stations e nos vínculos já inaugurados em station_lines. Uma estação existente com conexão prevista continua acessível pelas linhas em funcionamento. A preferência de tema é local ao navegador e pode ser alterada pelo sol ou pela lua no cabeçalho. Créditos e termos ficam ao final do perfil.

## Revisão antes da publicação

Consulte [as fontes das fichas técnicas](FONTES.md). Os campos complementares são opcionais. Para atualizar o snapshot e a carga de novas instalações, edite scripts/facilities.mjs e rode `npm run seed`. A ficha do aplicativo conectado lê as alterações feitas diretamente no banco.

Abra [o editor SQL do Metro](https://supabase.com/dashboard/project/uvbqjtgnnukmxuqyridl/sql/new) e execute supabase/revisao.sql. Os exemplos de edição estão comentados. No Table Editor é possível editar stations, lines e station_lines diretamente. Não troque IDs de estações que já tenham visitas. A aplicação consulta o banco ao abrir. Atualize também o snapshot local se quiser refletir as alterações sem internet.

- 15 linhas, 210 locais e 245 vínculos no recorte inicial. As expansões consideradas são uma seleção de trechos anunciados das linhas cadastradas. Não é um inventário completo dos projetos futuros.
- 36 posições aproximadas têm estimated=true. Entre elas, 24 têm planned=true. Uma estação existente pode ter uma nova conexão prevista, indicada por station_lines.planned. Conferir os vínculos em Penha, São Joaquim, Higienópolis-Mackenzie e Ipiranga.
- Conferir os hexadecimais com os manuais das concessionárias, as extensões e o ramal de Congonhas, as paradas compartilhadas na Luz e Barra Funda, a mudança de operadores, os nomes comerciais e os distritos. Os códigos de cor são aproximações da identidade das linhas quando não foi encontrada especificação oficial. O campo neighborhood usa o distrito ou município de referência quando não há bairro detalhado.
- As duas Lapas são separadas. Paulista e Consolação formam uma conexão única. A data de uma conexão pode refletir apenas uma das plataformas.
- scripts/cem.mjs extrai o DBF e o SHP do arquivo MEOP25_RMSP_CEM em data/. O resultado intermediário já está em data/cem.json. scripts/seed.mjs define a ordem, as conexões e as estimativas. `npm run seed` regenera supabase/seed.sql e data/network.json sem acessar o banco. O seed ignora IDs existentes. Não substitui correções manuais no banco.

### Fontes consultadas

- [CEM/USP, MEOP25_RMSP_CEM, 2025, DOI 10.55881/CEM.db.met006](https://centrodametropole.fflch.usp.br/pt-br/node/17668) fornece os pontos em SIRGAS 2000, distritos e anos. [GeoSampa](https://metadados.geosampa.prefeitura.sp.gov.br/geonetwork/intranet/search?keyword=Transporte) é a referência complementar para verificação de camadas municipais.
- [Metrô](https://www.metro.sp.gov.br/pt_BR/sua-viagem/linhas-estacoes/), [expansão da Linha 2](https://www.metro.sp.gov.br/obras/linha-2-verde/), [Linha 17](https://www.metro.sp.gov.br/2026/04/01/a-linha-17-ouro-chegou/), [Linha Uni](https://www.linhauni.com.br/linha-6-laranja) e [operação assistida da Linha 6](https://www.metrocptm.com.br/linha-6-laranja-fecha-essa-semana-e-retorna-somente-em-janeiro/).
- [CPTM](https://www.cptm.sp.gov.br/cptm/sua-viagem/linhas-e-estacoes/), [TIC Trens](https://www.tictrens.com.br/linha7-rubi), [ViaQuatro](https://trilhos.motiva.com.br/viaquatro/), [ViaMobilidade](https://trilhos.motiva.com.br/viamobilidade8e9/linha-8---diamante/ambuita/) e [Varginha](https://trilhos.motiva.com.br/viamobilidade8e9/linha-9---esmeralda/varginha/).
- [OpenStreetMap](https://www.openstreetmap.org/copyright) fornece o mapa de fundo. Antes de ampliar o tráfego, confira a [política do serviço de mapas](https://operations.osmfoundation.org/policies/tiles/).

## Banco, testes e publicação

O Metro já recebeu as migrações de supabase/migrations, o seed e a Edge Function cadastro. Em outro ambiente Supabase, aplique as migrações em ordem e depois o seed. Publique supabase/functions/cadastro e supabase/functions/conta com verificação de JWT ativada. Configure NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY e SUPABASE_ANON_KEY (chave anon JWT compatível com a verificação da função). Os valores padrão apontam para o Metro e são chaves de acesso público, sem privilégios administrativos. A credencial administrativa fica exclusivamente no ambiente da Edge Function.

Cadastro usa auth.admin.createUser com confirmação interna. A senha apenas passa pela rota HTTPS e pelo Supabase Auth. A recuperação usa um e-mail opcional confirmado por link. Avalie limites de cadastro e proteção contra automação antes de uma campanha pública. As políticas de leitura permitem consultar visitas, perfis, avaliações e selos. Pedidos ficam restritos aos participantes. Selos permanentes são concedidos por gatilhos do Postgres, inclusive para os dois lados da amizade. Os 15 critérios geram 29 selos possíveis nesta rede. No perfil, cada pessoa pode escolher ou remover sua linha e estação favoritas de forma independente das notas. As escolhas são públicas e vão para o card em PNG de 1080 × 1920 (9:16). A rota usa as fontes locais com Fontkit e next/og.

Execute `npm run build` e `npm test` com Microsoft Edge instalado. O Playwright inicia um servidor local na porta 3131. TEST_SIGNUP=1 habilita o cenário opcional que cria uma conta real de teste com nome aleatório qa_ no Supabase configurado. Remova apenas essa conta pelo painel Auth ao terminar. supabase/test.sql testa permissões e conquistas em uma transação revertida.

Após a revisão, publique a raiz como projeto Next.js na Vercel com `npx vercel` para prévia e `npx vercel --prod` para produção. Verifique instalação e compartilhamento no telefone. Quando alterar o conjunto de arquivos armazenados, atualize a versão em public/sw.js.

## Configuração da recuperação de conta

As migrações recuperacao_perfil e sync_display_name e a função conta já estão no projeto Metro. O site continua aceitando cadastro sem e-mail. Cada endereço confirmado pode recuperar uma única conta. Trocar o usuário muda o login e o endereço público do perfil. Os vínculos continuam associados ao mesmo ID.

1. Em https://resend.com/domains adicione um domínio que você controla, por exemplo `mail.seudominio.com.br`. Copie os registros DNS indicados pelo Resend no painel do seu provedor, incluindo SPF e DKIM. Aguarde o estado Verified. Desative o rastreamento de cliques nos e-mails de conta para preservar os links.
2. Em https://resend.com/api-keys crie uma chave com permissão Sending access restrita ao domínio verificado.
3. Em https://supabase.com/dashboard/project/uvbqjtgnnukmxuqyridl/functions/secrets adicione os três valores abaixo. Substitua os exemplos pelos seus dados. Nunca envie a chave para o GitHub nem use NEXT_PUBLIC_ para ela.

| Nome | Valor |
| --- | --- |
| RESEND_API_KEY | Chave criada no Resend |
| RECOVERY_FROM | `Trilho SP <conta@mail.seudominio.com.br>` |
| APP_URL | https://seu-site.vercel.app |

Use a URL HTTPS definitiva da produção, sem caminho. O domínio do remetente deve ser exatamente o verificado. Você não precisa configurar SMTP. Os links usam /conta e expiram em 30 minutos. O token é enviado no fragmento da URL e o banco guarda apenas seu hash. Um novo pedido substitui o link anterior após o intervalo mínimo de um minuto.

4. Publique o código pela branch main vinculada à Vercel. No Perfil, abra Editar perfil, informe o e-mail e a senha atual, envie e confirme o link. Saia, escolha Entrar → Esqueci minha senha e confira a redefinição e o login. Para verificar a entrega consulte os registros de envio no Resend. Sem e-mail confirmado é necessário ainda ter acesso à conta para habilitar a recuperação.

## Grupos e avatares

A migração grupos_avatares foi aplicada ao Metro. Em outro ambiente aplique as migrações em ordem. Os avatares são SVGs desenhados localmente. O perfil público guarda apenas o animal e as duas cores hexadecimais.

Em Grupos, quem cria um grupo escolhe um símbolo e convida pelo nome de usuário. Uma pessoa pode participar de vários grupos, independentemente das amizades. Convites pendentes são visíveis apenas para quem administra e para a pessoa convidada. Participantes confirmados podem comparar as visitas de todos na rede e em cada linha. A aba atualiza os dados ao receber foco e a cada 30 segundos enquanto estiver visível.

A administração pode cancelar convites ou remover participantes. Sair de um grupo preserva visitas, amizades e conquistas. Quando a conta responsável é excluída, a administração é transferida ao membro que aceitou primeiro e continua no grupo. Se não houver outro participante confirmado, o grupo e os convites pendentes são excluídos.

O teste tests/groups.spec.ts utiliza duas contas temporárias e só roda com TEST_SIGNUP=1. Use um ambiente de testes. Um teste interrompido pode deixar contas temporárias com os nomes exibidos no terminal.

## Painel de consulta

A seção Administração aparece no perfil próprio da conta autorizada pela migração painel_consulta. O UUID é fixo e a função verifica a sessão ativa no servidor em cada chamada. Alterar o @ não muda a permissão. Excluir a conta e recriar o mesmo nome gera um UUID diferente e exige uma nova migração para reatribuir o acesso.

O painel exibe totais e uma lista com 20 registros por página. As janelas de 7 e 30 dias são móveis. As visitas contam estações abertas, e as avaliações somam notas de estações e linhas. A data de cadastro é exibida no fuso de São Paulo. Os perfis individuais continuam públicos. O relatório não inclui endereços de recuperação nem credenciais.

Mantenha o esquema panel_internal fora dos esquemas expostos na API. Em outro projeto, configure o UUID da conta responsável antes de aplicar a migração. O teste tests/admin.spec.ts cobre visitante e, com TEST_SIGNUP=1, conta temporária sem permissão.
