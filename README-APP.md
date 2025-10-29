# 📱 SISTEMA DE VERIFICAÇÃO DE CAMPO - GUIA COMPLETO

## 🎯 VISÃO GERAL

Sistema mobile (PWA) para verificação de serviços em campo com:
- ✅ Interface responsiva e otimizada para celular
- ✅ Câmera integrada para captura de fotos
- ✅ Organização automática de fotos por código/semana
- ✅ Sincronização online com Google Sheets
- ✅ Filtros inteligentes (hoje, semana, área)
- ✅ Formulário completo de verificação

---

## 🚀 INSTALAÇÃO E CONFIGURAÇÃO

### **1. Preparar Google Apps Script**

#### a) Criar novo projeto no Apps Script
1. Acesse https://script.google.com
2. Novo projeto
3. Cole o conteúdo de `backend-apps-script.gs`

#### b) Configurar IDs
```javascript
const CONFIG = {
  PLANILHA_ID: 'SEU_ID_DA_PLANILHA',
  ABA_SERVICOS: 'Servicos_AsBuilt_Completos',
  ABA_VERIFICACOES: 'Verificacoes_Campo', // Será criada automaticamente
  PASTA_FOTOS_ID: 'SEU_ID_PASTA_DRIVE' // Criar pasta "fotos-obra-292"
};
```

#### c) Publicar como Web App
1. Deploy → New deployment
2. Type: Web app
3. Execute as: Me
4. Who has access: Anyone
5. Copy URL → Usar no app mobile

### **2. Criar Pasta de Fotos no Google Drive**

```
Google Drive/
└── fotos-obra-292/           ← Criar esta pasta
    └── 2025/                 ← Criado automaticamente
        └── semana-44/        ← Criado automaticamente
            └── 4.2.9.1.2/    ← Criado automaticamente
                ├── antes_*.jpg
                ├── durante_*.jpg
                └── depois_*.jpg
```

**Obter ID da pasta:**
- Abrir pasta no Drive
- URL: `https://drive.google.com/drive/folders/ESTE_É_O_ID`

### **3. Configurar App Mobile**

Editar `app.js`:
```javascript
const CONFIG = {
    SHEETS_API_URL: 'URL_DO_APPS_SCRIPT_AQUI',
    PLANILHA_ID: 'ID_DA_PLANILHA',
    DRIVE_FOLDER_ID: 'ID_DA_PASTA_FOTOS',
    // ...
};
```

### **4. Hospedar App**

**Opção A: GitHub Pages (Recomendado)**
```bash
1. Criar repositório no GitHub
2. Upload dos arquivos da pasta app-verificacao-mobile/
3. Settings → Pages → Enable
4. URL: https://seu-usuario.github.io/repo
```

**Opção B: Google Sites**
1. Criar novo site
2. Inserir código HTML/JS
3. Publicar

**Opção C: Firebase Hosting**
```bash
firebase init hosting
firebase deploy
```

---

## 📱 COMO USAR O APP

### **1. Abrir no Celular**

```
1. Abrir navegador (Chrome/Safari)
2. Acessar URL do app
3. Adicionar à tela inicial:
   - Chrome: Menu → Adicionar à tela inicial
   - Safari: Compartilhar → Adicionar à Tela de Início
```

### **2. Fluxo de Trabalho**

```
┌─────────────────────────────────────┐
│ 1. ABRIR APP                        │
│    Mostra serviços da semana        │
└─────────────────────────────────────┘
           ↓
┌─────────────────────────────────────┐
│ 2. FILTRAR                          │
│    📅 Hoje / 📆 Semana / 🏢 Área   │
└─────────────────────────────────────┘
           ↓
┌─────────────────────────────────────┐
│ 3. SELECIONAR SERVIÇO               │
│    Toque no card                    │
└─────────────────────────────────────┘
           ↓
┌─────────────────────────────────────┐
│ 4. PREENCHER VERIFICAÇÃO            │
│    ✓ Dados básicos                  │
│    ✓ Execução                       │
│    ✓ Qualidade                      │
│    ✓ Rastreabilidade                │
└─────────────────────────────────────┘
           ↓
┌─────────────────────────────────────┐
│ 5. TIRAR FOTOS                      │
│    📷 Antes / Durante / Depois      │
│    Captura múltiplas fotos          │
└─────────────────────────────────────┘
           ↓
┌─────────────────────────────────────┐
│ 6. SALVAR                           │
│    Upload automático                │
│    Sincroniza com Sheets            │
└─────────────────────────────────────┘
```

### **3. Capturar Fotos**

```
1. Selecionar tipo (Antes/Durante/Depois)
2. Abrir câmera
3. Capturar foto
4. Repetir para outros tipos
5. Fotos ficam na galeria do formulário
```

**Nomenclatura automática:**
```
4.2.9.1.2_antes_2025-10-29T14-30-45.jpg
4.2.9.1.2_durante_2025-10-29T15-00-12.jpg
4.2.9.1.2_depois_2025-10-29T15-30-00.jpg
```

**Organização no Drive:**
```
/fotos-obra-292/2025/semana-44/4.2.9.1.2/
  ├── 4.2.9.1.2_antes_2025-10-29T14-30-45.jpg
  ├── 4.2.9.1.2_durante_2025-10-29T15-00-12.jpg
  └── 4.2.9.1.2_depois_2025-10-29T15-30-00.jpg
```

---

## 📊 ESTRUTURA DE DADOS

### **Aba: `Verificacoes_Campo`** (criada automaticamente)

| Coluna | Descrição | Exemplo |
|--------|-----------|---------|
| ID_Verificacao | UUID único | `abc123...` |
| Codigo_Item | Código hierárquico | `4.2.9.1.2` |
| Data_Verificacao | Data da verificação | `2025-10-29` |
| Hora_Verificacao | Hora da verificação | `14:30:45` |
| Responsavel | Quem fez verificação | `João Silva` |
| Status | Conforme/Não Conforme/Pendente | `Conforme` |
| Observacoes_Gerais | Observações gerais | `Serviço executado conforme` |
| Data_Inicio_Real | Data início real | `2025-10-28` |
| Data_Fim_Real | Data fim real | `2025-10-29` |
| Quantitativo_Executado | Quantidade executada | `25.5` |
| Unidade | Unidade de medida | `m²` |
| Seguiu_Procedimento | Sim/Não | `Sim` |
| Checklist_OK | Sim/Não/Parcial | `Sim` |
| Conformidade_Spec | Texto | `Conforme especificação` |
| Problemas | Texto | `` |
| Fotos_Antes | JSON array URLs | `["url1","url2"]` |
| Fotos_Durante | JSON array URLs | `["url3"]` |
| Fotos_Depois | JSON array URLs | `["url4","url5"]` |
| Material_Usado | Texto | `Tinta intumescente` |
| Marca_Fabricante | Texto | `Sherwin-Williams` |
| Fornecedor | Texto | `Casa do Construtor` |
| Documentos_Gerados | Texto | `ART 12345` |
| Assinaturas | Texto | `Eng. João Silva` |
| Localizacao | Lat/Lng | `null` |
| Dispositivo | User agent | `Mozilla/5.0...` |
| Timestamp | ISO 8601 | `2025-10-29T14:30:45.123Z` |

### **Atualização Automática na Aba Principal**

Quando verificação é salva, o Apps Script atualiza automaticamente:

| Campo | Atualização |
|-------|-------------|
| Data_Inicio_Real | Se preenchido |
| Data_Fim_Real | Se preenchido |
| Quantitativo_Executado | Se preenchido |
| Status | "Em Execução" / "Concluído" / "Com Problemas" |
| Observacoes | Append com timestamp |

---

## 🔍 FUNCIONALIDADES DETALHADAS

### **Filtros Inteligentes**

- **📅 Hoje:** Serviços com início ou fim hoje
- **📆 Esta Semana:** Serviços da semana atual
- **📋 Todas:** Todos os serviços
- **🏢 Bloco 1:** Apenas Bloco 1
- **🌳 Externo:** Apenas área externa

### **Validações**

Campos obrigatórios:
- ✅ Responsável pela verificação
- ✅ Status (Conforme/Não Conforme/Pendente)
- ✅ Seguiu Procedimento? (Sim/Não)
- ✅ Checklist OK? (Sim/Não/Parcial)

### **Fotos**

- 📸 3 tipos: Antes / Durante / Depois
- 📷 Múltiplas fotos por tipo
- 🗑️ Deletar fotos antes de enviar
- 📱 Câmera traseira por padrão
- 💾 Upload automático para Drive
- 🔗 Links salvos no Sheets

---

## 🛠️ DESENVOLVIMENTO E TESTES

### **Modo Desenvolvimento**

Para testar localmente:

1. Usar dados mockados (já está configurado)
2. Comentar upload real de fotos
3. Abrir `index.html` em servidor local

```bash
# Python
python -m http.server 8000

# Node.js
npx http-server

# Acessar: http://localhost:8000
```

### **Debug**

Console do navegador:
```javascript
// Ver estado atual
console.log(state);

// Ver fotos capturadas
console.log(state.fotos);

// Testar salvamento
submitVerification();
```

---

## 📱 COMPATIBILIDADE

| Recurso | Chrome | Safari | Firefox |
|---------|--------|--------|---------|
| PWA | ✅ | ✅ | ✅ |
| Câmera | ✅ | ✅ | ✅ |
| Service Worker | ✅ | ✅ | ✅ |
| Upload | ✅ | ✅ | ✅ |

**Mínimo requerido:**
- Chrome 80+
- Safari 13+
- Firefox 75+

---

## 🔐 SEGURANÇA E PRIVACIDADE

### **Dados Coletados**

- ✅ Dados de verificação (formulário)
- ✅ Fotos dos serviços
- ✅ Timestamp e responsável
- ✅ Dispositivo usado (user agent)
- ⚠️ Geolocalização (opcional, não implementado)

### **Armazenamento**

- 📊 Google Sheets (dados estruturados)
- 📁 Google Drive (fotos)
- 💾 localStorage (nome do responsável)

### **Acesso**

- 🔒 Apps Script com permissões da conta
- 🔗 URLs públicas para fotos (opcional)
- 👤 Autenticação via Google (implementar se necessário)

---

## 🚨 TROUBLESHOOTING

### **App não abre**

- ✅ Verificar URL do Apps Script
- ✅ Verificar IDs da planilha/pasta
- ✅ Console do navegador (F12)

### **Câmera não funciona**

- ✅ Permitir acesso à câmera
- ✅ Usar HTTPS (obrigatório)
- ✅ Testar em outro navegador

### **Fotos não salvam**

- ✅ Verificar ID da pasta Drive
- ✅ Verificar permissões Apps Script
- ✅ Console do Apps Script (View → Logs)

### **Dados não aparecem no Sheets**

- ✅ Verificar URL do Apps Script
- ✅ Verificar deploy (Web app)
- ✅ Verificar permissões
- ✅ Logs do Apps Script

---

## 📈 PRÓXIMAS MELHORIAS

### **Fase 2**
- [ ] Geolocalização automática
- [ ] Assinatura digital
- [ ] Modo offline completo
- [ ] Notificações push

### **Fase 3**
- [ ] Autenticação de usuários
- [ ] Histórico de verificações
- [ ] Dashboard analytics
- [ ] Relatórios automáticos

---

## 📞 SUPORTE

**Documentação:**
- README.md (este arquivo)
- Código comentado
- Examples inline

**Problemas comuns:**
- Troubleshooting acima
- Console do navegador
- Logs do Apps Script

---

**Sistema v1.0 - Museu Nacional UFRJ - Obra 292**  
**Desenvolvido em 29/10/2025**
