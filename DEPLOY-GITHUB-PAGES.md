# NDR CENTRAL 3.4.0 — pacote completo

Este pacote combina o visual premium 3.4 aprovado com o portal público e a administração real do NDR CENTRAL 3.0.0.

## Conteúdo
- `index.html`: portal premium e formulários reais de login, recuperação e administração.
- `assets/app.js`: autenticação Supabase, autorização por perfil admin, CRUD de sistemas, sessão máxima de 2h e logout após 15 min de inatividade.
- `assets/config.js`: URL e chave pública (publishable) do projeto Supabase já configuradas.
- `assets/styles.css`: visual premium 3.4 e estilos da administração.
- `supabase/`: schema e scripts de atualização de políticas.

## Publicação GitHub Pages
1. Faça backup do conteúdo atual do repositório `painelndr`.
2. Substitua os arquivos do repositório pelo conteúdo desta pasta (não envie a pasta externa como subdiretório).
3. Mantenha GitHub Pages apontando para `main` e `/ (root)`.
4. Aguarde a implantação e teste `https://painel.ndrsom.com.br`.

## Supabase
O app usa o projeto Supabase configurado em `assets/config.js`. A área administrativa exige login por e-mail/senha e perfil `admin` na tabela `profiles`. O catálogo público usa leitura pública conforme a política do portal público.

**Atenção:** o pacote inclui `supabase/upgrade-v3-public-portal.sql`. Não execute scripts SQL novamente sem comparar o estado atual do banco. O script pode ser necessário caso a política pública do catálogo ainda não tenha sido aplicada; preserve as políticas existentes.

A chave presente em `assets/config.js` é uma chave publicável, própria para uso no navegador. Nunca coloque `service_role` no frontend.
