# Implantação guiada — NDR CENTRAL V1.1

## Antes de começar
Você precisa de:
- Conta Netlify existente.
- Conta Supabase.
- Acesso ao Registro.br para configurar DNS.
- O ZIP desta versão.

## Sequência obrigatória
1. Criar projeto Supabase.
2. Executar `supabase/schema.sql`.
3. Criar usuário em Authentication → Users.
4. Promover o usuário para admin com o SQL do README.
5. Copiar Project URL e anon/public key para `assets/config.js`.
6. Fazer deploy manual no Netlify.
7. Testar login e operações CRUD no endereço `*.netlify.app`.
8. Adicionar `painel.ndrsom.com.br` no Netlify.
9. Criar no Registro.br o registro DNS exato informado pelo Netlify.
10. Confirmar HTTPS e testar no celular.

**Não altere registros DNS existentes de `ndrsom.com.br` ou dos outros subdomínios.** Adicione somente o registro específico para o host `painel`, usando o destino indicado pelo Netlify.
