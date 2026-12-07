"use strict";
/* FitFred — cardio (esteira, elíptico, bicicleta).
   Independente da ficha: não conta como sessão de musculação e não avança fase. */

const CARDIO_TIPOS = {
  esteira: { nome: "Esteira", curto: "Esteira", local: "academia", incl: true, pace: true },
  eliptico: { nome: "Elíptico", curto: "Elíptico", local: "academia" },
  bike: { nome: "Bike academia", curto: "Bike", local: "academia" },
  corrida: { nome: "Corrida de rua", curto: "Corrida", local: "rua", elev: true, pace: true },
  bike_rua: { nome: "Bike de rua", curto: "Bike rua", local: "rua", elev: true },
};
const tiposDe = (local) => Object.entries(CARDIO_TIPOS).filter(([, t]) => t.local === local);
const COR_CARDIO = "#1D9E75";

const metaCardio = () => (db.ajustes.metaCardio == null ? 150 : db.ajustes.metaCardio);
const numOuNull = (v) => { const n = parseFloat(String(v == null ? "" : v).replace(",", ".")); return isNaN(n) ? null : n; };
const fmtDec = (v, casas = 1) => (Math.round(v * 10 ** casas) / 10 ** casas).toLocaleString("pt-BR");

function cardioLista() {
  return [...(db.cardio || [])].sort((a, b) => b.data.localeCompare(a.data) || (b.ts || 0) - (a.ts || 0));
}
function cardioDaSemana(isoSemana) { return (db.cardio || []).filter((c) => chaveSemana(c.data) === isoSemana); }
function minutosSemana(isoSemana) { return cardioDaSemana(isoSemana).reduce((n, c) => n + (c.min || 0), 0); }

function ritmoDe(min, km) {
  if (!min || !km) return null;
  const pace = min / km; // min por km
  let m = Math.floor(pace), s = Math.round((pace - m) * 60);
  if (s === 60) { m++; s = 0; }
  return { pace: `${m}:${p2(s)}`, kmh: (km / min) * 60 };
}
function resumoCardio(c) {
  const partes = [`${fmtDec(c.min, 0)} min`];
  if (c.km) partes.push(`${fmtDec(c.km, 2)} km`);
  const r = ritmoDe(c.min, c.km);
  if (r) partes.push(CARDIO_TIPOS[c.tipo] && CARDIO_TIPOS[c.tipo].pace ? `${r.pace}/km` : `${fmtDec(r.kmh)} km/h`);
  if (c.incl) partes.push(`incl. ${fmtDec(c.incl)}%`);
  if (c.elev) partes.push(`+${Math.round(c.elev)} m`);
  if (c.fc) partes.push(`${c.fc} bpm`);
  if (c.esforco) partes.push(`esforço ${c.esforco}`);
  return partes.join(" · ");
}

/* ───────────── Cartão na tela Hoje ───────────── */
function cartaoCardio() {
  const sem = chaveSemana(hojeISO());
  const min = minutosSemana(sem);
  const n = cardioDaSemana(sem).length;
  const meta = metaCardio();
  const pct = meta ? Math.min(100, (100 * min) / meta) : 0;
  const ult = cardioLista()[0];
  return `<div class="cartao cartao-cardio">
    <div class="topo-linha"><h2>Cardio</h2><span class="sub num">${fmtDec(min, 0)}${meta ? ` de ${meta}` : ""} min na semana</span></div>
    ${meta ? `<div class="progresso cardio"><span style="width:${pct}%"></span></div>` : ""}
    <div class="sub" style="margin:6px 0 10px">${n ? `${n} ${n > 1 ? "atividades" : "atividade"} nesta semana` : "Nenhum cardio nesta semana"}${ult ? ` · último ${haQuanto(ult.data)}` : ""}</div>
    <div class="cardio-grupo">Academia</div>
    <div class="cardio-tipos">${tiposDe("academia").map(([k, t]) =>
      `<button class="btn-sec" data-acao="cardio-novo" data-tipo="${k}">${t.curto}</button>`).join("")}</div>
    <div class="cardio-grupo">Rua</div>
    <div class="cardio-tipos dois">${tiposDe("rua").map(([k, t]) =>
      `<button class="btn-sec" data-acao="cardio-novo" data-tipo="${k}">${t.nome}</button>`).join("")}</div>
  </div>`;
}

/* ───────────── Formulário ───────────── */
function abrirCardio(tipo, edit) {
  if (edit) {
    ui.cardioForm = { editId: edit.id, volta: ui.aba, tipo: edit.tipo, data: edit.data,
      min: edit.min ?? "", km: edit.km ?? "", fc: edit.fc ?? "", incl: edit.incl ?? "", elev: edit.elev ?? "", esforco: edit.esforco ?? null, erro: null };
  } else {
    ui.cardioForm = { editId: null, volta: ui.aba, tipo: tipo || "esteira", data: hojeISO(), min: "", km: "", fc: "", incl: "", elev: "", esforco: null, erro: null };
  }
  render(); window.scrollTo(0, 0);
}

function campoCardio(campo, valor, rotulo, unidade, modo = "decimal") {
  const v = valor == null ? "" : String(valor).replace(".", ",");
  return `<label class="campo-cardio"><span>${rotulo}</span>
    <span class="campo-caixa"><input data-cardio="${campo}" value="${esc(v)}" inputmode="${modo}" enterkeyhint="done" autocomplete="off" placeholder="—"><em>${unidade}</em></span></label>`;
}

function textoRitmo(f) {
  const r = ritmoDe(numOuNull(f.min), numOuNull(f.km));
  return r ? `${r.pace} /km · ${fmtDec(r.kmh)} km/h` : "preencha tempo e distância";
}

function telaCardio() {
  const f = ui.cardioForm;
  const t = CARDIO_TIPOS[f.tipo];
  return `
    <button class="btn-link" data-acao="cardio-cancelar" style="padding-left:0">‹ Voltar</button>
    <h1 style="margin-top:0">${f.editId ? "Editar cardio" : "Registrar cardio"}</h1>
    <p class="sub" style="margin:0 0 14px">Não conta como treino da ficha e não muda a fase.</p>
    ${["academia", "rua"].map((loc) => `<div class="cardio-grupo">${loc === "rua" ? "Rua" : "Academia"}</div>
    <div class="segmento ${loc === "rua" ? "dois" : "tres"}" role="tablist">${tiposDe(loc).map(([k, x]) =>
      `<button class="${k === f.tipo ? "ativo" : ""}" data-acao="cardio-tipo" data-tipo="${k}">${loc === "rua" ? x.nome : x.curto}</button>`).join("")}</div>`).join("")}
    <div class="cartao">
      <label class="campo-cardio"><span>Data</span>
        <span class="campo-caixa"><input type="date" data-cardio="data" value="${esc(f.data)}" max="${hojeISO()}"></span></label>
      <div class="cardio-par">
        ${campoCardio("min", f.min, "Tempo", "min")}
        ${campoCardio("km", f.km, "Distância", "km")}
      </div>
      <div class="cardio-ritmo"><span class="sub">Ritmo</span><b class="num" id="cardio-ritmo">${textoRitmo(f)}</b></div>
      ${f.erro ? `<p class="erro-campo">${esc(f.erro)}</p>` : ""}
    </div>
    <h3>Opcional</h3>
    <div class="cartao">
      <div class="cardio-par">
        ${campoCardio("fc", f.fc, "FC média", "bpm", "numeric")}
        ${t.incl ? campoCardio("incl", f.incl, "Inclinação", "%") : t.elev ? campoCardio("elev", f.elev, "Subida total", "m", "numeric") : '<span></span>'}
      </div>
      <div class="campo-cardio" style="margin-top:6px"><span>Esforço (1 = muito leve · 10 = máximo)</span></div>
      <div class="esforco">${Array.from({ length: 10 }, (_, i) => i + 1).map((n) =>
        `<button class="${f.esforco === n ? "ativo" : ""}" data-acao="cardio-esforco" data-v="${n}">${n}</button>`).join("")}</div>
    </div>
    <div style="margin-top:16px"><button class="btn btn-grande" data-acao="cardio-salvar">${f.editId ? "Salvar alterações" : "Salvar cardio"}</button></div>
    ${f.editId ? `<button class="btn-link" style="width:100%;color:var(--rosa)" data-acao="cardio-apagar" data-id="${esc(f.editId)}">Apagar este cardio</button>` : ""}`;
}

function salvarCardio() {
  const f = ui.cardioForm;
  const min = numOuNull(f.min), km = numOuNull(f.km), fc = numOuNull(f.fc), incl = numOuNull(f.incl), elev = numOuNull(f.elev);
  if (!f.data || !/^\d{4}-\d{2}-\d{2}$/.test(f.data)) { f.erro = "Escolha a data."; return render(); }
  if (f.data > hojeISO()) { f.erro = "A data não pode ser no futuro."; return render(); }
  if (!min || min <= 0 || min > 600) { f.erro = "Informe o tempo em minutos."; return render(); }
  if (km != null && (km < 0 || km > 200)) { f.erro = "Confira a distância."; return render(); }
  if (fc != null && (fc < 40 || fc > 230)) { f.erro = "Confira a frequência cardíaca (40–230 bpm)."; return render(); }
  const reg = {
    id: f.editId || "c-" + Date.now(), data: f.data, ts: Date.now(), tipo: f.tipo,
    min: Math.round(min * 10) / 10, km: km ? Math.round(km * 100) / 100 : null,
    fc: fc ? Math.round(fc) : null, incl: CARDIO_TIPOS[f.tipo].incl && incl != null ? Math.round(incl * 10) / 10 : null,
    elev: CARDIO_TIPOS[f.tipo].elev && elev != null && elev >= 0 ? Math.round(elev) : null,
    esforco: f.esforco || null,
  };
  db.cardio = db.cardio || [];
  const i = db.cardio.findIndex((c) => c.id === reg.id);
  if (i >= 0) db.cardio[i] = reg; else db.cardio.push(reg);
  const volta = f.volta;
  ui.cardioForm = null; ui.aba = volta || "hoje";
  salvar(); render(); window.scrollTo(0, 0);
  aviso(`${CARDIO_TIPOS[reg.tipo].nome} salvo: ${resumoCardio(reg)}`);
}

/* Ações de clique — retorna true quando tratou */
async function acaoCardio(acao, d) {
  switch (acao) {
    case "cardio-novo": abrirCardio(d.tipo); return true;
    case "cardio-tipo": ui.cardioForm.tipo = d.tipo; render(); return true;
    case "cardio-esforco": { const v = +d.v; ui.cardioForm.esforco = ui.cardioForm.esforco === v ? null : v; render(); return true; }
    case "cardio-cancelar": { const volta = ui.cardioForm && ui.cardioForm.volta; ui.cardioForm = null; ui.aba = volta || "hoje"; render(); window.scrollTo(0, 0); return true; }
    case "cardio-salvar": salvarCardio(); return true;
    case "cardio-editar": { const c = (db.cardio || []).find((x) => x.id === d.id); if (c) abrirCardio(null, c); return true; }
    case "cardio-apagar":
      if (await confirmar("Apagar este cardio?", "Não dá para desfazer.", "Apagar")) {
        db.cardio = (db.cardio || []).filter((c) => c.id !== d.id);
        const volta = ui.cardioForm && ui.cardioForm.volta;
        ui.cardioForm = null; ui.histAberto = null; if (volta) ui.aba = volta;
        salvar(); render();
      }
      return true;
  }
  return false;
}

/* Digitação: guarda no formulário sem redesenhar (o teclado não fecha) */
document.addEventListener("input", (ev) => {
  const t = ev.target;
  if (!t.matches("[data-cardio]") || !ui.cardioForm) return;
  ui.cardioForm[t.dataset.cardio] = t.value;
  if (ui.cardioForm.erro) { ui.cardioForm.erro = null; const e = document.querySelector(".erro-campo"); if (e) e.remove(); }
  const r = document.getElementById("cardio-ritmo");
  if (r) r.textContent = textoRitmo(ui.cardioForm);
});

/* ───────────── Histórico ───────────── */
function histCardioHtml(c) {
  const aberto = ui.histAberto === c.id;
  const t = CARDIO_TIPOS[c.tipo] || { nome: c.tipo };
  const det = aberto ? `<div class="hist-det"><table>
      <tr><td>Tempo</td><td>${fmtDec(c.min, 0)} min</td></tr>
      ${c.km ? `<tr><td>Distância</td><td>${fmtDec(c.km, 2)} km</td></tr>` : ""}
      ${ritmoDe(c.min, c.km) ? `<tr><td>Ritmo</td><td>${ritmoDe(c.min, c.km).pace} /km · ${fmtDec(ritmoDe(c.min, c.km).kmh)} km/h</td></tr>` : ""}
      ${c.incl != null ? `<tr><td>Inclinação</td><td>${fmtDec(c.incl)}%</td></tr>` : ""}
      ${c.elev != null ? `<tr><td>Subida total</td><td>${Math.round(c.elev)} m</td></tr>` : ""}
      ${c.fc ? `<tr><td>FC média</td><td>${c.fc} bpm</td></tr>` : ""}
      ${c.esforco ? `<tr><td>Esforço</td><td>${c.esforco} de 10</td></tr>` : ""}
    </table>
    <div class="grade-botoes" style="margin-top:8px">
      <button class="btn-sec" data-acao="cardio-editar" data-id="${esc(c.id)}">Editar</button>
      <button class="btn-link" style="color:var(--rosa)" data-acao="cardio-apagar" data-id="${esc(c.id)}">Apagar este cardio</button>
    </div></div>` : "";
  return `<button class="hist-item hist-cardio" data-acao="hist" data-id="${esc(c.id)}">
      <div class="hist-linha"><span class="hist-titulo"><span class="hist-letra-cardio">${esc(t.nome)}</span> · ${dataComDia(c.data)}</span><span class="sub">${aberto ? "▴" : "▾"}</span></div>
      <div class="sub">${resumoCardio(c)}</div>
    </button>${det}`;
}

/* ───────────── Evolução ───────────── */
function ultimasSemanas(n = 8) {
  const ini = inicioDaSemana();
  const out = [];
  for (let k = n - 1; k >= 0; k--) { const d = new Date(ini); d.setDate(d.getDate() - 7 * k); out.push(isoDe(d)); }
  return out;
}

function graficoMinutosCardio() {
  const semanas = ultimasSemanas(8);
  const vals = semanas.map(minutosSemana);
  const meta = metaCardio();
  const W = 340, H = 140, mT = 18, mB = 22, mE = 8;
  const maxV = Math.max(meta || 0, ...vals, 30);
  const bw = (W - mE * 2) / 8;
  const Y = (v) => mT + (1 - v / maxV) * (H - mT - mB);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="svg-grafico" role="img" aria-label="Minutos de cardio por semana">`;
  if (meta) {
    s += `<line x1="${mE}" x2="${W - mE}" y1="${Y(meta)}" y2="${Y(meta)}" stroke="${COR_CARDIO}" stroke-dasharray="3 4" stroke-width="1"/>`;
    s += `<text x="${W - mE}" y="${Y(meta) - 4}" font-size="9.5" fill="${COR_CARDIO}" text-anchor="end">meta ${meta}</text>`;
  }
  vals.forEach((v, i) => {
    const x = mE + i * bw + 5, w = bw - 10, y = Y(v);
    if (v > 0) s += `<path d="M${x},${H - mB} V${y + 4} Q${x},${y} ${x + 4},${y} H${x + w - 4} Q${x + w},${y} ${x + w},${y + 4} V${H - mB} Z" fill="${COR_CARDIO}"/>`;
    else s += `<line x1="${x}" x2="${x + w}" y1="${H - mB}" y2="${H - mB}" stroke="${COR.grade}" stroke-width="2"/>`;
    s += `<text x="${x + w / 2}" y="${(v > 0 ? y : H - mB) - 5}" font-size="11" font-weight="700" fill="${COR.texto}" text-anchor="middle">${Math.round(v)}</text>`;
    s += `<text x="${x + w / 2}" y="${H - 7}" font-size="9.5" fill="${COR.sub}" text-anchor="middle">${dataCurta(semanas[i])}</text>`;
    const lista = cardioDaSemana(semanas[i]);
    const det = lista.length ? lista.map((c) => `${CARDIO_TIPOS[c.tipo] ? CARDIO_TIPOS[c.tipo].nome : c.tipo} ${Math.round(c.min)} min`).join(", ") : "sem cardio";
    s += `<rect x="${mE + i * bw}" y="${mT}" width="${bw}" height="${H - mT - mB}" fill="transparent" data-dica="Semana de ${dataCurta(semanas[i])}: ${Math.round(v)} min (${esc(det)})"/>`;
  });
  s += "</svg>";
  const media = vals.slice(4).reduce((a, b) => a + b, 0) / 4;
  return `<div class="cartao grafico"><div class="topo-linha"><h2>Cardio · minutos/semana</h2><span class="sub num">média 4 sem.: ${Math.round(media)}</span></div>
    ${s}<div class="grafico-dica">Toque numa barra para ver os detalhes.</div></div>`;
}

function evolucaoCardio() {
  const todos = db.cardio || [];
  if (!todos.length) return "";
  const ms = (iso) => paraData(iso).getTime();
  const porTipo = Object.entries(CARDIO_TIPOS).map(([k, t]) => {
    const lista = todos.filter((c) => c.tipo === k).sort((a, b) => a.data.localeCompare(b.data));
    const comKm = lista.filter((c) => c.km && c.min);
    if (comKm.length < 2) return "";
    const vel = [{ nome: "Velocidade", cor: COR_CARDIO, pontos: comKm.map((c) => {
      const r = ritmoDe(c.min, c.km);
      return { x: ms(c.data), y: Math.round(r.kmh * 10) / 10, dica: `${dataComDia(c.data)} · ${resumoCardio(c)}` };
    }) }];
    const comFc = lista.filter((c) => c.fc);
    const fc = comFc.length >= 2 ? [{ nome: "FC média", cor: COR.serie2, pontos: comFc.map((c) => ({ x: ms(c.data), y: c.fc, dica: `${dataComDia(c.data)} · ${resumoCardio(c)}` })) }] : null;
    return `<h3>${t.nome}</h3>
      ${blocoGrafico("Velocidade média", `${comKm.length} registros`, vel, { unidade: "km/h" })}
      ${fc ? blocoGrafico("FC média", "", fc, { unidade: "bpm", rodape: '<p class="sub" style="margin:6px 0 0">Mesma velocidade com FC mais baixa = condicionamento melhorando.</p>' }) : ""}`;
  }).join("");
  return `<h3>Cardio</h3>${graficoMinutosCardio()}${porTipo}`;
}
