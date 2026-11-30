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
