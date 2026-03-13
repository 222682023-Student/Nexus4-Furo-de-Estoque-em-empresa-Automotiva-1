# WIP System — Cavallieri Automotiva

Sistema de controle de estoque WIP (Work In Progress) para eliminar paradas na linha de montagem causadas por divergências críticas de estoque.

## Stack

- **Backend**: Node.js + Express 5
- **Banco de dados**: SQLite via `better-sqlite3`
- **Frontend**: HTML/CSS/JS puro servido pelo Express (sem framework frontend)
- **Porta**: 5000 (0.0.0.0)

## Estrutura

```
server.js              # Ponto de entrada do Express
database/db.js         # Inicialização e seed do banco SQLite
controllers/
  partsController.js   # CRUD de peças
  inventoryController.js # CRUD de inventário + dashboard
routes/
  partsRoutes.js       # GET/POST/PUT/DELETE /api/pecas
  inventoryRoutes.js   # GET/POST/PUT/DELETE /api/inventario + /api/inventario/dashboard
public/
  index.html           # SPA frontend
  style.css            # Estilos dark theme
  app.js               # Lógica frontend (fetch, navegação, formulários)
```

## Endpoints da API

- `GET /api/pecas` — listar peças
- `POST /api/pecas` — criar peça
- `PUT /api/pecas/:id` — atualizar peça
- `DELETE /api/pecas/:id` — remover peça
- `GET /api/inventario` — listar contagens
- `POST /api/inventario` — registrar contagem
- `PUT /api/inventario/:id` — atualizar contagem
- `DELETE /api/inventario/:id` — remover contagem
- `GET /api/inventario/dashboard` — dados agregados do dashboard

## Lógica de status

- `ok` → divergência = 0
- `divergencia_baixa` → |divergência| ≤ 2
- `divergencia_critica` → |divergência| > 2

## Workflow

- **Start application**: `npm start` → porta 5000 (webview)
