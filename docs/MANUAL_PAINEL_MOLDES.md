# Manual do Painel Administrativo — Loja de Moldes
**Grazyela Couto | Modelagem & Alta Costura**

Este guia ensina como gerenciar o catálogo da Loja de Moldes (`/moldes`), adicionar novos produtos, configurar fotos, definir tamanhos e criar **variações de um mesmo produto com links de compra diferentes**.

---

## 1. Acesso ao Painel

| Item | Valor |
| :--- | :--- |
| **Endereço no ar** | `https://grazyelacouto.com.br/admin` |
| **Endereço local** | `http://localhost:3000/admin` |
| **Senha de acesso** | Definida na variável de ambiente `ADMIN_PASSWORD` |

> **Nota de Segurança:** Por segurança, a senha é configurada no painel da **Vercel** (*Settings → Environment Variables*) ou no arquivo `.env` local na variável `ADMIN_PASSWORD`.

---

## 2. Visão Geral do Painel (Dashboard)

Ao entrar no painel, você verá:

1. **Barra Superior**:
   - Botão **"Ver Loja Ao Vivo ↗"**: abre a vitrine pública (`/moldes`) em uma nova aba para conferir como os clientes veem as alterações.
   - Botão **"Sair"**: encerra a sessão com segurança.
2. **Métricas Rápidas**:
   - Total de moldes ativos no catálogo.
   - Quantidade de categorias ativas.
   - Quantidade de produtos que possuem variações.
3. **Barra de Controle & Pesquisa**:
   - Campo de busca em tempo real (digite o nome do molde, categoria ou tamanho).
   - Botão **"+ Adicionar Novo Molde"** (destacado em vermelho ateliê).
4. **Lista de Produtos Cadastrados**:
   - Mostra cada molde com foto em miniatura, categoria, grade de tamanho, link direto de checkout e selo de variações.

---

## 3. Como Cadastrar um Molde Simples (Produto Único)

Use este fluxo quando o produto tem **apenas um link de compra** (por exemplo, a grade completa é vendida junta):

1. Clique no botão **"+ Adicionar Novo Molde"**.
2. Preencha as informações principais:
   - **Título do Molde**: ex: `Vestido Evasê com Manga Raglan`.
   - **Categoria**: selecione uma categoria existente (*Blazers, Camisas, Saias, Blusas, Vestidos, Calças, Macacões, Casacos*) ou escolha *Outros* para digitar uma nova categoria.
   - **Tamanho / Grade Principal**: ex: `Tamanhos 38 ao 54` ou `Grade Multitamanhos`.
   - **Link de Compra Principal**: cole o link de checkout da Hotmart (ex: `https://hotmart.com/pt-br/marketplace/...`).
3. **Foto do Molde**:
   - **Aba "Enviar do Computador"**: clique ou arraste uma foto do seu computador (JPG, PNG ou WEBP).
   - **Aba "Link / URL Externa"**: cole o link direto da imagem se ela já estiver na Hotmart ou em outro site.
   - **Aba "Imagens do Ateliê"**: selecione rapidamente fotos padrão já disponíveis no site.
4. **Descrição e Destaques (Bullets)**:
   - Escreva um resumo elegante sobre a modelagem, tecido recomendado e caimento.
   - Nos **Destaques**, adicione pontos importantes (ex: *Margem de costura inclusa*, *Gabarito de impressão A4*, *Acesso vitalício*). Você pode clicar em `+ Adicionar outro destaque` ou excluir itens no `✕`.
5. Clique em **"Salvar Molde"**.

---

## 4. Como Cadastrar Variações no Mesmo Produto

Use este recurso quando o **mesmo molde tiver opções ou tamanhos diferentes que possuem links de compra próprios na Hotmart** (por exemplo: você vende o tamanho 38 separado do tamanho 40, ou vende a opção "Molde em PDF" e a opção "Molde + Aula").

### Passo a Passo:
1. No formulário do molde, role até a seção **"Variações do Produto (Mesmo Molde)"**.
2. Ative a **chave seletora** (ela ficará destacada em vermelho ateliê).
3. Uma lista de variações será aberta. Para cada variação, preencha:
   - **Nome / Rótulo da Opção** *(Obrigatório)*: o que o cliente lerá no botão (ex: `Tamanho 38`, `Tamanho 40`, `Grade Completa 38 ao 54`).
   - **Tamanho Correspondente**: (ex: `38`, `40` ou `38 ao 54`).
   - **Link de Compra Desta Variação** *(Obrigatório)*: o link específico de checkout daquela opção na Hotmart.
   - **Preço ou Nota** *(Opcional)*: ex: `R$ 29,90` ou `PDF A4`.
   - **Destaque / Badge** *(Opcional)*: ex: `Mais Vendido` ou `Recomendado`.
4. Para adicionar mais opções, clique em **"+ Adicionar Outra Variação"**.
5. Para remover uma opção, clique em **"Remover ✕"** no cabeçalho daquela variação.
6. Clique em **"Salvar Molde"**.

### Como o cliente interage na vitrine (`/moldes`):
- O card do molde exibirá botões elegantes com as opções cadastradas.
- Ao clicar em uma opção (ex: `Tamanho 38`), o tamanho no topo do card e o botão **"Comprar Molde na Hotmart →"** mudam instantaneamente para o link específico configurado para aquela opção!

---

## 5. Gerenciando Produtos Cadastrados

No próprio card do produto na tela inicial do painel, você tem os seguintes controles:

| Botão | O que faz |
| :--- | :--- |
| **▲ / ▼** *(Setas)* | Reordena a posição do produto na vitrine da loja (o que estiver no topo aparece primeiro para os clientes). |
| **Duplicar** | Cria uma cópia exata do produto. Muito útil para cadastrar novos moldes parecidos sem ter que digitar tudo do zero. |
| **Editar** | Abre o formulário completo para alterar título, foto, links, tamanhos ou variações. |
| **Excluir** | Remove o produto da vitrine após confirmação. |

---

## 6. Dicas e Boas Práticas

- **Proporção das Imagens:** O formato ideal para as fotos dos moldes é **quadrado (1:1)**, com resolução recomendada de **500 × 500 pixels** a **800 × 800 pixels**.
- **Links da Hotmart:** Você pode usar tanto o link de checkout direto (ex: `https://pay.hotmart.com/...`) quanto a página do produto no marketplace (ex: `https://hotmart.com/pt-br/marketplace/produtos/...`).
- **Revalidação Instantânea:** Toda alteração feita no painel atualiza a vitrine em `/moldes` automaticamente.

## 7. Upload direto dos arquivos digitais para o R2

O upload direto evita transferir PDFs e ZIPs pela Vercel. Antes de ativá-lo:

1. Crie um bucket R2 privado separado do bucket usado por imagens públicas. Configure na Vercel as credenciais do R2, a conexão `DATABASE_URL` e `R2_DIGITAL_BUCKET_NAME` com o nome do novo bucket. Não publique credenciais no repositório.
2. No bucket privado, em **Settings → CORS Policy**, adicione uma regra para as origens do painel. Preserve quaisquer regras existentes:

   ```json
   {
     "AllowedOrigins": [
       "https://grazyelacouto.com.br",
       "https://www.grazyelacouto.com.br",
       "http://localhost:3000"
     ],
     "AllowedMethods": ["PUT"],
     "AllowedHeaders": ["Content-Type"],
     "MaxAgeSeconds": 3600
   }
   ```

3. Configure `R2_DIRECT_UPLOAD_ENABLED=true` nas variáveis de ambiente da Vercel e faça um novo deploy. Sem essa variável, o painel continua usando o upload anterior.
4. Teste o envio de um PDF e seu download em um pedido de teste. URLs assinadas expiram após cinco minutos. Para manter os arquivos privados, use um bucket sem acesso público direto aos objetos digitais.

O site ainda consulta a Vercel para autenticar e gerar os links temporários; o conteúdo dos arquivos enviados diretamente ao R2 não passa pela Vercel.

Se o painel informar que o molde excede o limite de envio, verifique se as imagens
ou os arquivos foram incorporados ao formulário. Ative o upload direto e envie
novamente os PDFs e ZIPs; para imagens, use arquivos menores ou URLs de imagens
hospedadas. Não feche o formulário antes de substituir os arquivos.

### Migração dos arquivos antigos incorporados

Os pedidos guardam cópias dos arquivos existentes no momento da compra. Alterar apenas o catálogo não atualiza essas cópias. O script abaixo migra os arquivos `data:` no catálogo, nas variações e nos itens dos pedidos; arquivos locais e URLs externas não são alterados.

1. Antes de migrar, publique a versão que reconhece `r2-digital` e configure `R2_DIGITAL_BUCKET_NAME` no ambiente de produção. A versão anterior não consegue baixar arquivos do bucket privado.
2. Faça um backup do banco Neon e confirme que as credenciais locais apontam para o banco e buckets corretos. Configure `DATABASE_URL`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_R2_ACCESS_KEY_ID`, `CLOUDFLARE_R2_SECRET_ACCESS_KEY`, `CLOUDFLARE_R2_BUCKET_NAME` (bucket atual) e `R2_DIGITAL_BUCKET_NAME` (bucket privado) no ambiente local.
3. Pause alterações no catálogo e novos pedidos durante a migração.
4. Rode `node scripts/migrate-moldes-r2.cjs` para simular sem alterar dados.
5. Confira os totais e execute `node scripts/migrate-moldes-r2.cjs --apply`. O script verifica o conteúdo no R2 antes de trocar cada referência e interrompe em caso de conflito ou erro.
6. Rode novamente a simulação. Confira se não restam arquivos incorporados e teste downloads de pedidos antigos antes de retomar as operações.

O processo pode ser executado novamente após interrupções. Se um registro tiver simultaneamente uma chave R2 e dados incorporados, ele interrompe a migração para revisão manual, sem substituir esse registro.
