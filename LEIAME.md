# Site da Sala de Biorreatores (REA) — LIEB/UFSC

O site tem doze abas: Início, Equipamentos, Geladeiras, Estoques, Reagentes, Vidrarias, Compras, Empréstimos, Protocolos, Registro de uso, Manutenção e Usuários.
Todos os registros ficam numa planilha Google. O site fica no GitHub Pages.

Sem configurar a planilha, o site abre em **modo demonstração**: tudo funciona, mas os registros ficam só no navegador de quem usa. Nesse modo, a senha de edição (ICs e geladeiras) é `1234`. Com a planilha ligada, vale a senha definida em `ADMIN_PIN`.

## Arquivos

| Arquivo | O que é |
| --- | --- |
| `index.html` | O site inteiro |
| `img/` | Mapa de risco; `img/eq/` tem uma foto por equipamento |
| `protocolos/` | Pasta para os PDFs dos POPs |
| `apps-script/Code.gs` | Código que liga o site à planilha |

## 1. Planilha e Apps Script (uma vez)

1. Crie uma planilha no Google Drive, por exemplo "REA — Registros".
2. Na planilha, abra **Extensões › Apps Script**.
3. Apague o conteúdo do editor e cole todo o `apps-script/Code.gs`. Salve.
4. Na lista de funções, escolha `criarAbas` e clique em **Executar**. Autorize quando o Google pedir. Isso cria as abas `uso`, `manutencao`, `ics`, `gavetas`, `itens`, `compras` e `emprestimos`. Se a planilha já existia, rode de novo: as abas que já existem só têm o cabeçalho conferido.
5. Abra **Configurações do projeto** (engrenagem) › **Propriedades do script** › **Adicionar propriedade**:
   - Propriedade: `ADMIN_PIN`
   - Valor: a senha que o responsável vai usar para editar a lista de ICs e o conteúdo das geladeiras.
6. Clique em **Implantar › Nova implantação** › tipo **App da Web**:
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
7. Copie a URL que termina em `/exec`.

## 2. Ligar o site à planilha

No `index.html`, logo no início do script, cole a URL:

```js
const API_URL = "https://script.google.com/macros/s/.../exec";
```

## 3. Publicar no GitHub Pages

1. Crie um repositório (por exemplo `rea-lieb`) e envie todos os arquivos desta pasta.
2. Em **Settings › Pages**, escolha a branch `main` e a pasta `/ (root)`.
3. O site fica em `https://SEU-USUARIO.github.io/rea-lieb/`. Esse é o link para os alunos.

## Quem pode fazer o quê

| Ação | Quem |
| --- | --- |
| Ver sala, equipamentos e protocolos | Qualquer pessoa com o link |
| Registrar uso e manutenção | Qualquer pessoa com o link (só adicionar) |
| Ver nome, orientador, projeto, período, treinamentos e artigo dos ICs | Qualquer pessoa com o link |
| Ver e-mail e telefone dos ICs; cadastrar, editar e excluir ICs | Quem tiver a senha `ADMIN_PIN` |
| Ver o conteúdo das geladeiras | Qualquer pessoa com o link |
| Alterar o conteúdo das geladeiras | Quem tiver a senha `ADMIN_PIN` |
| Ver estoques, reagentes e vidrarias | Qualquer pessoa com o link |
| Cadastrar, editar e excluir itens de estoque, reagentes e vidrarias | Quem tiver a senha `ADMIN_PIN` |
| Marcar vidraria como autoclavada ou usada (com o nome) | Qualquer pessoa com o link |
| Pedir item na lista de compras | Qualquer pessoa com o link |
| Mudar a situação ou excluir um pedido de compra | Quem tiver a senha `ADMIN_PIN` |
| Registrar empréstimo | Qualquer pessoa com o link |
| Ver o contato de quem levou; confirmar devolução; excluir | Quem tiver a senha `ADMIN_PIN` |
| Corrigir ou excluir registros de uso e manutenção | Na planilha, ou pelo site com a senha |

O e-mail e o telefone dos ICs só saem da planilha quando a senha está certa.

## Adicionar um protocolo

1. Coloque o PDF na pasta `protocolos/` (ex.: `POP-REA-01-vidrarias.pdf`).
2. No `index.html`, na lista `POPS`, preencha o código e o nome do arquivo:

```js
{cat:"boas", codigo:"POP-REA-01", titulo:"Lavagem e esterilização de vidrarias", arquivo:"POP-REA-01-vidrarias.pdf"},
```

`cat:"equip"` aparece em "Uso dos equipamentos"; `cat:"boas"` em "Boas práticas".

## E-mails da lista de compras

1. No Apps Script, em **Configurações do projeto › Propriedades do script**, crie `EMAIL_COMPRAS` com o e-mail (ou vários, separados por vírgula) que deve receber os pedidos.
2. Escolha a função `testarEmail` e clique em **Executar**. O Google pede uma autorização nova, para enviar e-mails; aceite. Chega um e-mail de teste.
3. Faça **Implantar › Gerenciar implantações › Editar › Nova versão**.

A partir daí, cada pedido novo gera um e-mail. Na aba Compras, com a senha, o botão **Enviar lista em aberto por e-mail** manda todos os pedidos ainda não recebidos, agrupados por categoria.

Para receber a lista automaticamente toda semana: no Apps Script, abra **Acionadores** (ícone de relógio) › **Adicionar acionador** › função `enviarResumoCompras` › origem **Baseado no tempo** › **Semanal**, no dia e horário desejados.

Uma conta Gmail comum pode mandar e-mails para até 100 destinatários por dia pelo Apps Script, o que sobra para este uso.

## Usuários

Cada pessoa com acesso à sala é cadastrada na aba Usuários e recebe um nome de usuário único (ex.: `fernando.c`), gerado a partir do nome e que pode ser ajustado antes de salvar. Depois de salvo, ele não muda. Esse usuário é pedido no registro de uso, na manutenção, na lista de compras, nos empréstimos e na marcação de vidrarias: o site só aceita usuários cadastrados e ativos (sem data de fim, ou com fim ainda não passado). Use o mesmo usuário nas etiquetas da geladeira, dos reagentes e dos frascos.

## Carregar listas de uma vez (estoques, reagentes, vidrarias)

A aba `itens` da planilha guarda os três inventários. Cada linha é um item, e a coluna `categoria` diz onde ele aparece: `estoque1` (Armário 1), `estoque2` (Armário 2), `reagente` ou `vidraria`. Para carregar uma lista grande, cole as linhas direto na planilha, deixando `id` com um código único por linha (por exemplo `E1-001`). Datas no formato `AAAA-MM-DD`.

Um item de estoque com `minimo` preenchido aparece como "Abaixo do mínimo" quando a quantidade chegar nele, com o botão "Pedir compra".

## Links de agendamento

No `index.html`, na lista `AGENDA`, cole o link da agenda Google de cada equipamento:

```js
const AGENDA = { BR1:"https://calendar.google.com/...", BR3:"", ... };
```

Só os equipamentos que estão em `AGENDA` aparecem em "Com agendamento". Enquanto o link estiver vazio, a página mostra "link em breve".

## Geladeiras

A lista `GELADEIRAS` define o nome de cada geladeira e seus compartimentos (`comps`). Mude os compartimentos para os que existem de fato. O conteúdo de cada um é editado no próprio site, com a senha.

## Fotos dos equipamentos

As fotos ficam em `img/eq/`. Para trocar, envie a nova foto com o mesmo nome. Para um equipamento novo, adicione a foto e a linha correspondente em `FOTOS`.

## Mudar um equipamento

Os equipamentos estão na lista `EQUIP` do `index.html`. Cada um tem `id` (curto e fixo, usado nos registros), nome, modelo, local, finalidade, informações técnicas, riscos e cuidados. Não mude o `id` de um equipamento que já tem registros.

## Ao alterar o Code.gs

Depois de editar o código no Apps Script, use **Implantar › Gerenciar implantações › Editar › Nova versão**. Assim a URL `/exec` continua a mesma.
