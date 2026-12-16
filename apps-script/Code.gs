/**
 * Sala de Biorreatores (REA) — LIEB/UFSC
 * Back-end em Google Apps Script: grava e lê os registros na planilha.
 *
 * Abas da planilha (criadas por criarAbas):
 *   uso         — registro de uso dos equipamentos
 *   manutencao  — cadastro de manutenção
 *   ics         — lista de alunos de IC
 *   gavetas     — conteúdo de cada compartimento das geladeiras
 *
 * A senha do responsável fica em Propriedades do script: ADMIN_PIN.
 */

const COLUNAS = {
  uso: ["id","criadoEm","equipamento","data","inicio","fim","usuario","orientador","experimento","observacoes"],
  manutencao: ["id","criadoEm","equipamento","data","tipo","status","responsavel","empresa","proxima","custo","descricao"],
  ics: ["id","criadoEm","atualizadoEm","nome","orientador","projeto","email","telefone","inicio","fim","treinamentos","artigo"],
  gavetas: ["id","criadoEm","atualizadoEm","geladeira","compartimento","conteudo"]
};
// Abas em que adicionar, editar e excluir exigem a senha do responsável.
const PROTEGIDAS = ["ics","gavetas"];
const PRIVADOS_ICS = ["email","telefone"];

/** Rode uma vez pelo editor: cria as abas com os cabeçalhos. */
function criarAbas() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(COLUNAS).forEach(nome => {
    let sh = ss.getSheetByName(nome);
    if (!sh) sh = ss.insertSheet(nome);
    sh.getRange(1, 1, 1, COLUNAS[nome].length).setValues([COLUNAS[nome]]).setFontWeight("bold");
    sh.setFrozenRows(1);
  });
}

function doGet(e) {
  const p = e.parameter || {};
  try {
    if (p.action === "pin") return resposta({ ok: pinValido(p.pin) });
    if (p.action === "list") {
      const tipo = validarTipo(p.tipo);
      let dados = lerTudo(tipo);
      if (tipo === "ics" && !pinValido(p.pin)) {
        dados = dados.map(r => { PRIVADOS_ICS.forEach(k => delete r[k]); return r; });
      }
      return resposta({ ok: true, dados });
    }
    return resposta({ ok: false, erro: "Ação desconhecida" });
  } catch (err) {
    return resposta({ ok: false, erro: String(err.message || err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse(e.postData.contents);
    const tipo = validarTipo(body.tipo);

    // Uso e manutenção: qualquer pessoa com o link pode ADICIONAR.
    // ICs e geladeiras: qualquer alteração exige a senha do responsável.
    const protegida = PROTEGIDAS.indexOf(tipo) >= 0;
    if (protegida && !pinValido(body.pin)) return resposta({ ok: false, erro: "Senha incorreta" });
    if (!protegida && body.action !== "add") return resposta({ ok: false, erro: "Só é permitido adicionar registros" });

    const sh = aba(tipo);
    const cols = COLUNAS[tipo];
    const agora = new Date().toISOString();

    if (body.action === "add") {
      const d = limpar(body.dados, cols);
      d.id = Utilities.getUuid();
      d.criadoEm = agora;
      if (cols.indexOf("atualizadoEm") >= 0) d.atualizadoEm = agora;
      sh.appendRow(cols.map(c => d[c] ?? ""));
      return resposta({ ok: true, id: d.id });
    }

    // upsert: atualiza pelo id informado ou cria a linha com esse id (usado nas geladeiras).
    if (body.action === "upsert") {
      const d = limpar(body.dados, cols);
      if (!d.id) return resposta({ ok: false, erro: "Falta o id" });
      const ln = acharLinha(sh, d.id);
      if (ln) {
        const atual = sh.getRange(ln, 1, 1, cols.length).getValues()[0];
        sh.getRange(ln, 1, 1, cols.length).setValues([cols.map((c, i) =>
          c === "id" || c === "criadoEm" ? atual[i] : c === "atualizadoEm" ? agora : (d[c] ?? atual[i]))]);
      } else {
        d.criadoEm = agora; d.atualizadoEm = agora;
        sh.appendRow(cols.map(c => d[c] ?? ""));
      }
      return resposta({ ok: true });
    }

    const linha = acharLinha(sh, body.action === "delete" ? body.id : (body.dados || {}).id);
    if (!linha) return resposta({ ok: false, erro: "Registro não encontrado" });

    if (body.action === "update") {
      const atual = sh.getRange(linha, 1, 1, cols.length).getValues()[0];
      const d = limpar(body.dados, cols);
      const nova = cols.map((c, i) => {
        if (c === "id" || c === "criadoEm") return atual[i];
        if (c === "atualizadoEm") return agora;
        return d[c] ?? "";
      });
      sh.getRange(linha, 1, 1, cols.length).setValues([nova]);
      return resposta({ ok: true });
    }

    if (body.action === "delete") {
      sh.deleteRow(linha);
      return resposta({ ok: true });
    }
    return resposta({ ok: false, erro: "Ação desconhecida" });
  } catch (err) {
    return resposta({ ok: false, erro: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- auxiliares ---------- */
function validarTipo(t) {
  if (!COLUNAS[t]) throw new Error("Tipo inválido");
  return t;
}
function aba(tipo) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(tipo);
  if (!sh) throw new Error("Aba '" + tipo + "' não existe. Rode criarAbas().");
  return sh;
}
function lerTudo(tipo) {
  const sh = aba(tipo);
  const n = sh.getLastRow();
  if (n < 2) return [];
  const cols = COLUNAS[tipo];
  const tz = Session.getScriptTimeZone();
  return sh.getRange(2, 1, n - 1, cols.length).getValues().map(row => {
    const o = {};
    cols.forEach((c, i) => {
      const v = row[i];
      if (v instanceof Date) {
        // Horários (ex.: 14:30) viram datas de 1899 na planilha.
        o[c] = Utilities.formatDate(v, tz, v.getFullYear() < 1901 ? "HH:mm" : "yyyy-MM-dd");
      } else {
        o[c] = String(v);
      }
    });
    return o;
  });
}
function acharLinha(sh, id) {
  if (!id) return 0;
  const n = sh.getLastRow();
  if (n < 2) return 0;
  const ids = sh.getRange(2, 1, n - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}
/** Mantém só as colunas conhecidas, como texto, e evita fórmulas injetadas. */
function limpar(dados, cols) {
  const d = {};
  cols.forEach(c => {
    if (dados && dados[c] != null) {
      let v = String(dados[c]).slice(0, 2000);
      if (/^[=+\-@]/.test(v)) v = "'" + v;
      d[c] = v;
    }
  });
  return d;
}
function pinValido(pin) {
  const certo = PropertiesService.getScriptProperties().getProperty("ADMIN_PIN");
  return !!certo && String(pin || "") === certo;
}
function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
