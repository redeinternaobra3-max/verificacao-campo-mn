// =====================================================================
// GOOGLE APPS SCRIPT - BACKEND DO SISTEMA DE VERIFICAÇÃO
// Museu Nacional UFRJ - Obra 292
// =====================================================================

// CONFIGURAÇÃO
const CONFIG = {
  PLANILHA_ID: '1LPUIL8FLO3Bt-zbRQZF8LDX1eh3eq0uXCevoB1SwyO8',
  ABA_SERVICOS: 'Servicos_AsBuilt_Completos',
  ABA_VERIFICACOES: 'Verificacoes_Campo',
  PASTA_FOTOS_ID: '1A8CY6PiHDNHEZJdXGZ9uaitm-zTT-v6K' // Criar pasta no Drive
};

// =====================================================================
// ENDPOINT PRINCIPAL
// =====================================================================

function doGet(e) {
  const action = e.parameter.action;
  
  try {
    switch(action) {
      case 'getServicos':
        return getServicos(e);
      case 'getServicosSemana':
        return getServicosSemana(e);
      default:
        return jsonResponse({ error: 'Ação inválida' }, 400);
    }
  } catch (error) {
    Logger.log('Erro doGet: ' + error);
    return jsonResponse({ error: error.toString() }, 500);
  }
}

function doPost(e) {
  const action = e.parameter.action;
  
  try {
    switch(action) {
      case 'salvarVerificacao':
        return salvarVerificacao(e);
      case 'uploadFoto':
        return uploadFoto(e);
      default:
        return jsonResponse({ error: 'Ação inválida' }, 400);
    }
  } catch (error) {
    Logger.log('Erro doPost: ' + error);
    return jsonResponse({ error: error.toString() }, 500);
  }
}

// =====================================================================
// BUSCAR SERVIÇOS
// =====================================================================

function getServicos(e) {
  const ss = SpreadsheetApp.openById(CONFIG.PLANILHA_ID);
  const aba = ss.getSheetByName(CONFIG.ABA_SERVICOS);
  
  const dados = aba.getDataRange().getValues();
  const headers = dados[0];
  
  // Converter para array de objetos
  const servicos = [];
  for (let i = 1; i < dados.length; i++) {
    const row = dados[i];
    
    const servico = {
      codigo: row[headers.indexOf('Codigo_Item')] || '',
      nome: row[headers.indexOf('Nome_Item')] || '',
      area: row[headers.indexOf('Area_Principal')] || '',
      subArea: row[headers.indexOf('Sub_Area')] || '',
      dataInicio: row[headers.indexOf('Data_Inicio_Prevista')] || '',
      dataFim: row[headers.indexOf('Data_Fim_Prevista')] || '',
      status: row[headers.indexOf('Status')] || 'Pendente',
      responsavel: row[headers.indexOf('Responsavel_Execucao')] || '',
      numeroOS: row[headers.indexOf('Numero_OS')] || ''
    };
    
    servicos.push(servico);
  }
  
  return jsonResponse({ servicos: servicos });
}

function getServicosSemana(e) {
  const semana = parseInt(e.parameter.semana || getCurrentWeek());
  const ano = parseInt(e.parameter.ano || new Date().getFullYear());
  
  const ss = SpreadsheetApp.openById(CONFIG.PLANILHA_ID);
  const aba = ss.getSheetByName(CONFIG.ABA_SERVICOS);
  
  const dados = aba.getDataRange().getValues();
  const headers = dados[0];
  
  const servicos = [];
  
  for (let i = 1; i < dados.length; i++) {
    const row = dados[i];
    
    const dataInicio = row[headers.indexOf('Data_Inicio_Prevista')];
    const dataFim = row[headers.indexOf('Data_Fim_Prevista')];
    
    // Verificar se está na semana
    if (isInWeek(dataInicio, semana, ano) || isInWeek(dataFim, semana, ano)) {
      const servico = {
        codigo: row[headers.indexOf('Codigo_Item')] || '',
        nome: row[headers.indexOf('Nome_Item')] || '',
        area: row[headers.indexOf('Area_Principal')] || '',
        subArea: row[headers.indexOf('Sub_Area')] || '',
        dataInicio: dataInicio,
        dataFim: dataFim,
        status: row[headers.indexOf('Status')] || 'Pendente',
        responsavel: row[headers.indexOf('Responsavel_Execucao')] || ''
      };
      
      servicos.push(servico);
    }
  }
  
  return jsonResponse({ servicos: servicos, semana: semana, ano: ano });
}

// =====================================================================
// SALVAR VERIFICAÇÃO
// =====================================================================

function salvarVerificacao(e) {
  const dados = JSON.parse(e.postData.contents);
  
  const ss = SpreadsheetApp.openById(CONFIG.PLANILHA_ID);
  
  // 1. Criar aba de verificações se não existir
  let abaVerif = ss.getSheetByName(CONFIG.ABA_VERIFICACOES);
  if (!abaVerif) {
    abaVerif = criarAbaVerificacoes(ss);
  }
  
  // 2. Adicionar nova verificação
  const novaLinha = [
    Utilities.getUuid(), // ID único
    dados.codigoItem,
    dados.dataVerificacao,
    dados.horaVerificacao,
    dados.responsavel,
    dados.status,
    dados.observacoes,
    dados.dataInicioReal,
    dados.dataFimReal,
    dados.quantitativoExecutado,
    dados.unidade,
    dados.seguiuProcedimento,
    dados.checklistOK,
    dados.conformidadeSpec,
    dados.problemas,
    JSON.stringify(dados.fotos.antes),
    JSON.stringify(dados.fotos.durante),
    JSON.stringify(dados.fotos.depois),
    dados.materialUsado,
    dados.marcaFabricante,
    dados.fornecedor,
    dados.documentos,
    dados.assinaturas,
    dados.localizacao,
    dados.dispositivo,
    dados.timestamp
  ];
  
  abaVerif.appendRow(novaLinha);
  
  // 3. Atualizar aba principal de serviços
  atualizarServicoComVerificacao(ss, dados);
  
  return jsonResponse({ 
    success: true, 
    message: 'Verificação salva com sucesso',
    timestamp: dados.timestamp
  });
}

function criarAbaVerificacoes(ss) {
  const aba = ss.insertSheet(CONFIG.ABA_VERIFICACOES);
  
  const headers = [
    'ID_Verificacao',
    'Codigo_Item',
    'Data_Verificacao',
    'Hora_Verificacao',
    'Responsavel',
    'Status',
    'Observacoes_Gerais',
    'Data_Inicio_Real',
    'Data_Fim_Real',
    'Quantitativo_Executado',
    'Unidade',
    'Seguiu_Procedimento',
    'Checklist_OK',
    'Conformidade_Spec',
    'Problemas',
    'Fotos_Antes',
    'Fotos_Durante',
    'Fotos_Depois',
    'Material_Usado',
    'Marca_Fabricante',
    'Fornecedor',
    'Documentos_Gerados',
    'Assinaturas',
    'Localizacao',
    'Dispositivo',
    'Timestamp'
  ];
  
  aba.getRange(1, 1, 1, headers.length).setValues([headers]);
  aba.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  aba.setFrozenRows(1);
  
  return aba;
}

function atualizarServicoComVerificacao(ss, dados) {
  const aba = ss.getSheetByName(CONFIG.ABA_SERVICOS);
  const valores = aba.getDataRange().getValues();
  const headers = valores[0];
  
  // Encontrar linha do serviço
  const colCodigo = headers.indexOf('Codigo_Item');
  
  for (let i = 1; i < valores.length; i++) {
    if (valores[i][colCodigo] === dados.codigoItem) {
      const linha = i + 1;
      
      // Atualizar campos
      if (dados.dataInicioReal) {
        const colDataInicio = headers.indexOf('Data_Inicio_Real');
        if (colDataInicio >= 0) {
          aba.getRange(linha, colDataInicio + 1).setValue(dados.dataInicioReal);
        }
      }
      
      if (dados.dataFimReal) {
        const colDataFim = headers.indexOf('Data_Fim_Real');
        if (colDataFim >= 0) {
          aba.getRange(linha, colDataFim + 1).setValue(dados.dataFimReal);
        }
      }
      
      if (dados.quantitativoExecutado) {
        const colQuant = headers.indexOf('Quantitativo_Executado');
        if (colQuant >= 0) {
          aba.getRange(linha, colQuant + 1).setValue(dados.quantitativoExecutado);
        }
      }
      
      // Atualizar status
      const colStatus = headers.indexOf('Status');
      if (colStatus >= 0) {
        let novoStatus = 'Em Execução';
        if (dados.status === 'Conforme' && dados.dataFimReal) {
          novoStatus = 'Concluído';
        } else if (dados.status === 'Não Conforme') {
          novoStatus = 'Com Problemas';
        }
        aba.getRange(linha, colStatus + 1).setValue(novoStatus);
      }
      
      // Adicionar observação
      const colObs = headers.indexOf('Observacoes');
      if (colObs >= 0 && dados.observacoes) {
        const obsAtual = aba.getRange(linha, colObs + 1).getValue() || '';
        const novaObs = obsAtual + '\n[' + dados.dataVerificacao + '] ' + dados.observacoes;
        aba.getRange(linha, colObs + 1).setValue(novaObs);
      }
      
      break;
    }
  }
}

// =====================================================================
// UPLOAD DE FOTOS
// =====================================================================

function uploadFoto(e) {
  try {
    const blob = e.parameter.file;
    const codigo = e.parameter.codigo;
    const tipo = e.parameter.tipo;
    const semana = e.parameter.semana;
    const ano = e.parameter.ano;
    
    // Estrutura de pastas: /obra-292/fotos/2025/semana-44/4.2.9.1.2/
    const pastaRaiz = DriveApp.getFolderById(CONFIG.PASTA_FOTOS_ID);
    const pastaAno = getOrCreateFolder(pastaRaiz, ano);
    const pastaSemana = getOrCreateFolder(pastaAno, 'semana-' + semana);
    const pastaCodigo = getOrCreateFolder(pastaSemana, codigo.replace(/\./g, '_'));
    
    // Salvar arquivo
    const filename = `${codigo}_${tipo}_${new Date().getTime()}.jpg`;
    const file = pastaCodigo.createFile(blob);
    file.setName(filename);
    
    // Tornar público (opcional)
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    
    return jsonResponse({
      success: true,
      url: file.getUrl(),
      id: file.getId(),
      filename: filename
    });
    
  } catch (error) {
    Logger.log('Erro upload foto: ' + error);
    return jsonResponse({ error: error.toString() }, 500);
  }
}

function getOrCreateFolder(parent, name) {
  const folders = parent.getFoldersByName(name);
  if (folders.hasNext()) {
    return folders.next();
  }
  return parent.createFolder(name);
}

// =====================================================================
// UTILITÁRIOS
// =====================================================================

function jsonResponse(data, code = 200) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function getCurrentWeek() {
  const hoje = new Date();
  const primeiroDia = new Date(hoje.getFullYear(), 0, 1);
  const dias = Math.floor((hoje - primeiroDia) / (24 * 60 * 60 * 1000));
  return Math.ceil((dias + primeiroDia.getDay() + 1) / 7);
}

function isInWeek(data, semana, ano) {
  if (!data) return false;
  
  const d = new Date(data);
  if (d.getFullYear() !== ano) return false;
  
  const primeiroDia = new Date(ano, 0, 1);
  const dias = Math.floor((d - primeiroDia) / (24 * 60 * 60 * 1000));
  const semanaData = Math.ceil((dias + primeiroDia.getDay() + 1) / 7);
  
  return semanaData === semana;
}
