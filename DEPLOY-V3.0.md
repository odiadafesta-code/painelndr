# NDR CENTRAL 3.4.0 — publicação

## Comportamento
- A página inicial e o catálogo de sistemas são públicos, sem login.
- O botão de engrenagem abre a administração. Somente essa área exige e-mail e senha Supabase.
- A tela administrativa/login ocupa a tela inteira, preta, centralizada e sem borda/cartão; clicar fora não fecha nem altera a tela. Use o X para fechar.
- A versão 3.4.0 aparece na barra superior, rodapé e tela de administração/login.
- A autenticação administrativa não exige TOTP/AAL2 no fluxo do painel. A permissão de escrita continua restrita ao perfil admin via RLS.

## Publicar
1. Faça backup da publicação atual.
2. Publique o conteúdo desta pasta no Netlify.
3. Faça Ctrl+F5 em https://painel.ndrsom.com.br.
4. Confirme que a lista pública carrega. Abra a engrenagem para testar o login administrativo.

## Supabase
Execute `supabase/upgrade-v3-public-portal.sql` no SQL Editor. Isso libera apenas SELECT do catálogo para anon/authenticated e mantém INSERT/UPDATE/DELETE apenas para perfil admin. Não remove fatores TOTP cadastrados na conta; apenas não exige AAL2 para administrar este painel.
