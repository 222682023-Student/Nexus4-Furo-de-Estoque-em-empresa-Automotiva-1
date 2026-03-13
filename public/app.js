const API = ""

// ── AUTH ─────────────────────────────────────────────────────────────────────
const usuarioLogado = JSON.parse(localStorage.getItem('wip_usuario') || 'null')
if (!usuarioLogado) {
    window.location.replace('/login.html')
}

function logout() {
    localStorage.removeItem('wip_usuario')
    window.location.href = '/login.html'
}

if (usuarioLogado) {
    const el = document.getElementById('user-nome')
    if (el) el.textContent = usuarioLogado.nome
}

// ── NAVIGATION ──────────────────────────────────────────────────────────────
document.querySelectorAll(".nav-item").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"))
        document.querySelectorAll(".page").forEach(p => p.classList.remove("active"))
        btn.classList.add("active")
        document.getElementById("page-" + btn.dataset.page).classList.add("active")
        if (btn.dataset.page === "dashboard") carregarDashboard()
        if (btn.dataset.page === "inventario") carregarInventario()
        if (btn.dataset.page === "pecas") carregarPecas()
        if (btn.dataset.page === "nova-contagem") carregarPecasSelect()
    })
})

// ── TOAST ────────────────────────────────────────────────────────────────────
function toast(msg, tipo = "success") {
    const t = document.getElementById("toast")
    t.textContent = msg
    t.className = "toast show " + tipo
    setTimeout(() => { t.className = "toast" }, 3000)
}

// ── HELPERS ──────────────────────────────────────────────────────────────────
function statusBadge(status) {
    if (status === "ok") return `<span class="badge badge-ok">OK</span>`
    if (status === "divergencia_baixa") return `<span class="badge badge-baixa">Baixa</span>`
    return `<span class="badge badge-critica">Crítica ⚠</span>`
}

function divClass(div) {
    if (div === 0) return "div-zero"
    return div > 0 ? "div-positive" : "div-negative"
}

function fmt(num) {
    return num > 0 ? "+" + num : String(num)
}

function fmtData(dt) {
    return new Date(dt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })
}

// ── DASHBOARD ────────────────────────────────────────────────────────────────
async function carregarDashboard() {
    try {
        const r = await fetch(API + "/api/inventario/dashboard")
        const d = await r.json()

        document.getElementById("stat-pecas").textContent = d.totalPecas
        document.getElementById("stat-contagens").textContent = d.totalContagens
        document.getElementById("stat-div-baixas").textContent = d.divergenciasBaixas
        document.getElementById("stat-div-criticas").textContent = d.divergenciasCriticas

        const divEl = document.getElementById("divergencias-list")
        if (!d.pecasComDivergencia.length) {
            divEl.innerHTML = `<div class="empty">Nenhuma divergência encontrada ✓</div>`
        } else {
            divEl.innerHTML = `<table>
                <thead><tr><th>Peça</th><th>Estação</th><th>Esperado</th><th>Real</th><th>Divergência</th><th>Status</th></tr></thead>
                <tbody>${d.pecasComDivergencia.map(i => `
                    <tr>
                        <td><strong>${i.codigo}</strong><br><span style="color:var(--text-muted);font-size:11px">${i.nome}</span></td>
                        <td>${i.estacao}</td>
                        <td>${i.quantidade_esperada}</td>
                        <td>${i.quantidade_real}</td>
                        <td class="${divClass(i.divergencia)}">${fmt(i.divergencia)}</td>
                        <td>${statusBadge(i.status)}</td>
                    </tr>`).join("")}
                </tbody></table>`
        }

        const ucEl = document.getElementById("ultimas-contagens")
        if (!d.ultimasContagens.length) {
            ucEl.innerHTML = `<div class="empty">Nenhuma contagem registrada ainda.</div>`
        } else {
            ucEl.innerHTML = `<table>
                <thead><tr><th>Peça</th><th>Estação</th><th>Status</th><th>Data</th></tr></thead>
                <tbody>${d.ultimasContagens.map(i => `
                    <tr>
                        <td>${i.codigo} — ${i.nome}</td>
                        <td>${i.estacao}</td>
                        <td>${statusBadge(i.status)}</td>
                        <td>${fmtData(i.data_contagem)}</td>
                    </tr>`).join("")}
                </tbody></table>`
        }
    } catch (e) {
        console.error(e)
    }
}

// ── INVENTÁRIO ───────────────────────────────────────────────────────────────
let inventarioData = []

async function carregarInventario() {
    const el = document.getElementById("inventario-table")
    el.innerHTML = `<div class="loading">Carregando...</div>`
    try {
        const r = await fetch(API + "/api/inventario")
        inventarioData = await r.json()
        renderInventario()
    } catch (e) {
        el.innerHTML = `<div class="empty">Erro ao carregar dados.</div>`
    }
}

function renderInventario() {
    const search = document.getElementById("search-inventario").value.toLowerCase()
    const statusFiltro = document.getElementById("filter-status").value

    let lista = inventarioData.filter(i => {
        const match = (i.nome + i.codigo + i.estacao + (i.responsavel || "")).toLowerCase().includes(search)
        const st = !statusFiltro || i.status === statusFiltro
        return match && st
    })

    const el = document.getElementById("inventario-table")
    if (!lista.length) {
        el.innerHTML = `<div class="empty">Nenhum registro encontrado.</div>`
        return
    }

    el.innerHTML = `<table>
        <thead><tr><th>Peça</th><th>Estação</th><th>Esperado</th><th>Real</th><th>Divergência</th><th>Status</th><th>Responsável</th><th>Data</th><th></th></tr></thead>
        <tbody>${lista.map(i => `
            <tr>
                <td><strong>${i.codigo}</strong><br><span style="color:var(--text-muted);font-size:11px">${i.nome}</span></td>
                <td>${i.estacao}</td>
                <td>${i.quantidade_esperada} ${i.unidade}</td>
                <td>${i.quantidade_real} ${i.unidade}</td>
                <td class="${divClass(i.divergencia)}">${fmt(i.divergencia)}</td>
                <td>${statusBadge(i.status)}</td>
                <td>${i.responsavel || "—"}</td>
                <td>${fmtData(i.data_contagem)}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn btn-danger btn-sm" onclick="deletarContagem(${i.id})">✕</button>
                    </div>
                </td>
            </tr>`).join("")}
        </tbody></table>`
}

document.getElementById("search-inventario").addEventListener("input", renderInventario)
document.getElementById("filter-status").addEventListener("change", renderInventario)

async function deletarContagem(id) {
    if (!confirm("Remover este registro?")) return
    await fetch(API + "/api/inventario/" + id, { method: "DELETE" })
    toast("Registro removido")
    carregarInventario()
    carregarDashboard()
}

// ── NOVA CONTAGEM ────────────────────────────────────────────────────────────
async function carregarPecasSelect() {
    const sel = document.getElementById("f-peca")
    const r = await fetch(API + "/api/pecas")
    const pecas = await r.json()
    sel.innerHTML = `<option value="">Selecione a peça...</option>` +
        pecas.map(p => `<option value="${p.id}">${p.codigo} — ${p.nome}</option>`).join("")
}

function calcularDivergencia() {
    const esp = parseFloat(document.getElementById("f-esperada").value)
    const real = parseFloat(document.getElementById("f-real").value)
    const prev = document.getElementById("div-preview")
    if (isNaN(esp) || isNaN(real)) { prev.style.display = "none"; return }
    const div = real - esp
    prev.style.display = "block"
    const valEl = document.getElementById("div-preview-value")
    const stEl = document.getElementById("div-preview-status")
    valEl.textContent = fmt(div)
    valEl.className = "div-preview-value " + divClass(div)
    if (div === 0) { stEl.textContent = "✓ Sem divergência"; stEl.style.color = "var(--green)" }
    else if (Math.abs(div) <= 2) { stEl.textContent = "△ Divergência baixa"; stEl.style.color = "var(--yellow)" }
    else { stEl.textContent = "⚠ Divergência crítica — ação necessária"; stEl.style.color = "var(--red)" }
}

async function salvarContagem(e) {
    e.preventDefault()
    const body = {
        peca_id: parseInt(document.getElementById("f-peca").value),
        quantidade_esperada: parseFloat(document.getElementById("f-esperada").value),
        quantidade_real: parseFloat(document.getElementById("f-real").value),
        estacao: document.getElementById("f-estacao").value,
        responsavel: document.getElementById("f-responsavel").value,
        observacao: document.getElementById("f-observacao").value,
    }
    const r = await fetch(API + "/api/inventario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    })
    if (r.ok) {
        toast("Contagem registrada com sucesso!")
        limparFormContagem()
        carregarDashboard()
    } else {
        const err = await r.json()
        toast(err.erro || "Erro ao registrar", "error")
    }
}

function limparFormContagem() {
    document.getElementById("form-contagem").reset()
    document.getElementById("div-preview").style.display = "none"
}

// ── PEÇAS ────────────────────────────────────────────────────────────────────
let pecasData = []

async function carregarPecas() {
    const el = document.getElementById("pecas-table")
    el.innerHTML = `<div class="loading">Carregando...</div>`
    const r = await fetch(API + "/api/pecas")
    pecasData = await r.json()
    renderPecas()
}

function renderPecas() {
    const search = document.getElementById("search-pecas").value.toLowerCase()
    const lista = pecasData.filter(p => (p.nome + p.codigo).toLowerCase().includes(search))
    const el = document.getElementById("pecas-table")
    if (!lista.length) { el.innerHTML = `<div class="empty">Nenhuma peça encontrada.</div>`; return }
    el.innerHTML = `<table>
        <thead><tr><th>Código</th><th>Nome</th><th>Descrição</th><th>Unidade</th><th>Est. Mínimo</th><th></th></tr></thead>
        <tbody>${lista.map(p => `
            <tr>
                <td><strong>${p.codigo}</strong></td>
                <td>${p.nome}</td>
                <td>${p.descricao || "—"}</td>
                <td>${p.unidade}</td>
                <td>${p.estoque_minimo}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn btn-secondary btn-sm" onclick="abrirModalPeca(${p.id})">Editar</button>
                        <button class="btn btn-danger btn-sm" onclick="deletarPeca(${p.id})">✕</button>
                    </div>
                </td>
            </tr>`).join("")}
        </tbody></table>`
}

document.getElementById("search-pecas").addEventListener("input", renderPecas)

function abrirModalPeca(id) {
    document.getElementById("modal-peca").style.display = "flex"
    document.getElementById("form-peca").reset()
    document.getElementById("mp-id").value = ""
    document.getElementById("modal-peca-titulo").textContent = "Nova Peça"
    if (id) {
        const p = pecasData.find(x => x.id === id)
        if (!p) return
        document.getElementById("modal-peca-titulo").textContent = "Editar Peça"
        document.getElementById("mp-id").value = p.id
        document.getElementById("mp-codigo").value = p.codigo
        document.getElementById("mp-nome").value = p.nome
        document.getElementById("mp-descricao").value = p.descricao || ""
        document.getElementById("mp-unidade").value = p.unidade
        document.getElementById("mp-minimo").value = p.estoque_minimo
    }
}

function fecharModalPeca() {
    document.getElementById("modal-peca").style.display = "none"
}

async function salvarPeca(e) {
    e.preventDefault()
    const id = document.getElementById("mp-id").value
    const body = {
        codigo: document.getElementById("mp-codigo").value,
        nome: document.getElementById("mp-nome").value,
        descricao: document.getElementById("mp-descricao").value,
        unidade: document.getElementById("mp-unidade").value,
        estoque_minimo: parseInt(document.getElementById("mp-minimo").value) || 0,
    }
    const url = id ? API + "/api/pecas/" + id : API + "/api/pecas"
    const method = id ? "PUT" : "POST"
    const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    if (r.ok) {
        toast(id ? "Peça atualizada!" : "Peça criada!")
        fecharModalPeca()
        carregarPecas()
    } else {
        const err = await r.json()
        toast(err.erro || "Erro ao salvar", "error")
    }
}

async function deletarPeca(id) {
    if (!confirm("Remover esta peça? Registros de inventário associados serão preservados.")) return
    const r = await fetch(API + "/api/pecas/" + id, { method: "DELETE" })
    if (r.ok) { toast("Peça removida"); carregarPecas() }
    else { const e = await r.json(); toast(e.erro || "Erro", "error") }
}

// ── INIT ─────────────────────────────────────────────────────────────────────
if (usuarioLogado) carregarDashboard()
