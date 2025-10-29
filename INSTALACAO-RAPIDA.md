# 🚀 GUIA RÁPIDO DE INSTALAÇÃO - 10 MINUTOS

## ✅ CHECKLIST PRÉ-INSTALAÇÃO

- [ ] Conta Google
- [ ] Acesso à planilha Google Sheets
- [ ] Pasta no Google Drive para fotos
- [ ] Servidor web para hospedar app (GitHub Pages, etc)

---

## 📋 PASSO A PASSO

### **1. APPS SCRIPT (5 min)**

```
1. Acesse: https://script.google.com
2. Novo projeto → "Backend Verificação Campo"
3. Cole código de: backend-apps-script.gs
4. Edite CONFIG:
   - PLANILHA_ID: '1i8ugNhJvIVAdXBxiAAtwPw8mXq_nL4iHhbi0G3uTdNo'
   - PASTA_FOTOS_ID: 'SEU_ID_AQUI'
5. Deploy → New deployment → Web app
   - Execute as: Me
   - Who has access: Anyone
6. COPIE A URL gerada
```

### **2. PASTA DE FOTOS (2 min)**

```
1. Google Drive → Nova pasta: "fotos-obra-292"
2. Abrir pasta
3. URL: drive.google.com/drive/folders/COPIE_ESTE_ID
4. Usar no passo 1
```

### **3. CONFIGURAR APP (2 min)**

Edite `app.js` linha 10-15:

```javascript
const CONFIG = {
    SHEETS_API_URL: 'COLE_URL_DO_PASSO_1',
    PLANILHA_ID: '1i8ugNhJvIVAdXBxiAAtwPw8mXq_nL4iHhbi0G3uTdNo',
    DRIVE_FOLDER_ID: 'COLE_ID_DO_PASSO_2',
    // ...
};
```

### **4. HOSPEDAR APP (1 min)**

**GitHub Pages:**
```
1. Criar repo: verificacao-campo-mn
2. Upload arquivos da pasta app-verificacao-mobile/
3. Settings → Pages → Enable
4. URL: https://seu-usuario.github.io/verificacao-campo-mn
```

---

## 📱 TESTAR

```
1. Abrir URL no celular
2. Chrome → Menu → Adicionar à tela inicial
3. Abrir app
4. Selecionar serviço
5. Preencher e tirar foto
6. Salvar
7. Verificar no Sheets!
```

---

## ✅ ARQUIVOS NECESSÁRIOS

```
app-verificacao-mobile/
├── index.html              ← Interface
├── app.js                  ← Lógica principal
├── app-part2.js            ← Formulário e câmera
├── manifest.json           ← PWA config
├── sw.js                   ← Service Worker
└── backend-apps-script.gs  ← Google Apps Script
```

---

## 🎯 ESTRUTURA FINAL

```
┌──────────────────────────────────────┐
│ 📱 APP MOBILE (PWA)                  │
│ https://seu-usuario.github.io/...   │
└──────────────────────────────────────┘
           ↓ ↑
┌──────────────────────────────────────┐
│ ⚙️  APPS SCRIPT (Backend)            │
│ https://script.google.com/...        │
└──────────────────────────────────────┘
           ↓ ↑
┌──────────────────────────────────────┐
│ 📊 GOOGLE SHEETS                     │
│ Aba: Verificacoes_Campo              │
└──────────────────────────────────────┘
           +
┌──────────────────────────────────────┐
│ 📁 GOOGLE DRIVE                      │
│ Pasta: fotos-obra-292/               │
└──────────────────────────────────────┘
```

---

## 🔍 VERIFICAR INSTALAÇÃO

### Apps Script funcionando?
```
URL_DO_APPS_SCRIPT?action=getServicos
→ Deve retornar JSON com serviços
```

### Pasta do Drive correta?
```
Abrir pasta no Drive
Ver ID na URL
Confirmar em CONFIG
```

### App acessível?
```
Abrir URL no celular
Ver lista de serviços
```

---

## 🚨 PROBLEMAS COMUNS

**"Script não autorizado"**
→ Deploy → Execute as: Me

**"Pasta não encontrada"**
→ Verificar PASTA_FOTOS_ID

**"CORS error"**
→ Apps Script deve ser Web app público

**"Câmera não abre"**
→ Usar HTTPS (GitHub Pages já é HTTPS)

---

## 📞 PRÓXIMOS PASSOS

Após instalação:

1. ✅ Testar com 1 serviço
2. ✅ Verificar dados no Sheets
3. ✅ Verificar fotos no Drive
4. ✅ Treinar equipe
5. ✅ Usar em campo!

---

**Tempo total: ~10 minutos**  
**Dificuldade: ⭐⭐☆☆☆**  
**Pré-requisito: Conhecimentos básicos Google**

---

## 📚 DOCUMENTAÇÃO COMPLETA

Para mais detalhes, ver:
- `README-APP.md` - Documentação completa
- Código comentado inline
- Console do navegador (F12)

---

**Sistema pronto para uso!** 🎉
