# Site da Sala de Biorreatores (REA) — LIEB/UFSC

O site tem seis abas: Sala e mapa de risco, Equipamentos, Protocolos, Registro de uso, Manutenção e ICs.
Os registros de uso, manutenção e ICs ficam numa planilha Google. O site fica no GitHub Pages.

Sem configurar a planilha, o site abre em **modo demonstração**: tudo funciona, mas os registros ficam só no navegador de quem usa. Nesse modo, a senha de edição dos ICs é `1234`.

## Arquivos

| Arquivo | O que é |
| --- | --- |
| `index.html` | O site inteiro |
| `img/` | Mapa de risco e fotos das paredes |
| `protocolos/` | Pasta para os PDFs dos POPs |
| `apps-script/Code.gs` | Código que liga o site à planilha |

## 1. Planilha e Apps Script (uma vez)

1. Crie uma planilha no Google Drive, por exemplo "REA — Registros".
2. Na planilha, abra **Extensões › Apps Script**.
3. Apague o conteúdo do editor e cole todo o `apps-script/Code.gs`. Salve.
4. Na lista de funções, escolha `criarAbas` e clique em **Executar**. Autorize quando o Google pedir. Isso cria as abas `uso`, `manutencao` e `ics`.
5. Abra **Configurações do projeto** (engrenagem) › **Propriedades do script** › **Adicionar propriedade**:
   - Propriedade: `ADMIN_PIN`
   - Valor: a senha que o responsável vai usar para editar a lista de ICs.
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
| Corrigir ou apagar uso e manutenção | Só na planilha, pelo responsável |
| Ver nome, orientador, projeto, período, treinamentos e artigo dos ICs | Qualquer pessoa com o link |
| Ver e-mail e telefone dos ICs; cadastrar, editar e excluir ICs | Quem tiver a senha `ADMIN_PIN` |

O e-mail e o telefone dos ICs só saem da planilha quando a senha está certa.

## Adicionar um protocolo

1. Coloque o PDF na pasta `protocolos/` (ex.: `POP-REA-01-vidrarias.pdf`).
2. No `index.html`, na lista `POPS`, preencha o código e o nome do arquivo:

```js
{cat:"boas", codigo:"POP-REA-01", titulo:"Lavagem e esterilização de vidrarias", arquivo:"POP-REA-01-vidrarias.pdf"},
```

`cat:"equip"` aparece em "Uso dos equipamentos"; `cat:"boas"` em "Boas práticas".

## Mudar um equipamento

Os equipamentos estão na lista `EQUIP` do `index.html`. Cada um tem `id` (curto e fixo, usado nos registros), nome, modelo, local, finalidade, informações técnicas, riscos e cuidados. Não mude o `id` de um equipamento que já tem registros.

## Ao alterar o Code.gs

Depois de editar o código no Apps Script, use **Implantar › Gerenciar implantações › Editar › Nova versão**. Assim a URL `/exec` continua a mesma.
