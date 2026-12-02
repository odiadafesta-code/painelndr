# NDR CENTRAL V2.0.2 — implantação segura

## O que mudou
- Interface Compacto Premium, responsiva para desktop e celular.
- Portal inteiro bloqueado até autenticação; catálogo não é exibido antes do login.
- Login Supabase com senha e TOTP obrigatório (Google Authenticator, Microsoft Authenticator ou app compatível).
- Primeiro acesso sem fator TOTP verificado inicia o cadastro por QR Code; depois exige código de confirmação.
- Operações de escrita verificam AAL2 no cliente e as políticas RLS também exigem AAL2 no banco.
- Sessão do navegador limitada a 2 horas; encerramento por 15 minutos de inatividade.
- Sessão armazenada em sessionStorage, não em localStorage persistente.

## IMPORTANTE — configuração Supabase necessária
O pacote não consegue alterar configurações remotas do seu projeto Supabase. Faça estes passos antes de liberar o domínio. Atenção: o ZIP de origem contém valores de exemplo em `assets/config.js`; preserve o arquivo `assets/config.js` real que já está publicado, ou recoloque nele a Project URL e a chave publishable/anon atuais do seu projeto antes de publicar. Nunca use `service_role` nesse arquivo.

1. Abra o projeto `ndr-central` no Supabase → Authentication → Settings / Multi-Factor Authentication.
2. Habilite TOTP como fator permitido.
3. Em Authentication → Settings → Session Management, configure o limite máximo de sessão para 2 horas e o timeout de inatividade para 15 minutos, se esses controles estiverem disponíveis no seu plano/projeto. A configuração do lado do servidor é necessária para que a regra não dependa apenas do navegador.
4. No SQL Editor, execute o arquivo `supabase/upgrade-v2-security.sql`. Ele atualiza apenas as políticas de escrita e a função de autorização; não apaga dados.
5. Confirme que o usuário administrador atual continua com `role = 'admin'` em `public.profiles`.
6. Em Authentication → Users, mantenha somente a conta administrativa autorizada. Desative signups públicos.
7. Confirme em Authentication → URL Configuration que `https://painel.ndrsom.com.br` está entre os URLs permitidos.

## Publicar
1. Descompacte `ndr-central-netlify-v2.0.zip`.
2. No projeto Netlify atual, abra Deploys → manual deploy (ou arraste a pasta `ndr-central-netlify-v2.0` descompactada para a área de deploy).
3. Não crie outro site Netlify e não altere DNS. O domínio atual deve permanecer associado ao mesmo projeto.
4. Aguarde o deploy e teste primeiro em uma janela privada.

## Teste obrigatório antes de uso
- Sem login, a página inicial e os sistemas não devem aparecer; a API também deve recusar leitura anônima da tabela `systems`.
- Entrar com e-mail/senha deve solicitar cadastro TOTP no primeiro acesso, ou código TOTP nos acessos seguintes.
- Sem AAL2, insert/update/delete devem ser recusados pelo RLS.
- Após login, esperar 15 minutos sem atividade deve encerrar a sessão.
- Após 2 horas, a sessão deve encerrar mesmo com atividade.
- Testar no iPhone e no computador.

## Limites e observações
- O código aplica um limite de sessão no navegador e o RLS exige AAL2. Para uma garantia também no servidor, ajuste os timeouts no painel Supabase conforme descrito acima.
- O SSO para os outros sites ainda não está implementado. Cada sistema precisará integrar-se ao mesmo provedor de identidade antes de dispensar seu próprio login.
- A primeira conta que entrar e não tiver TOTP será conduzida pelo fluxo de cadastro. Faça isso com o usuário administrador correto.
- Guarde os códigos de recuperação fornecidos pelo autenticador/provedor em local seguro; não compartilhe QR Code nem segredo TOTP.
