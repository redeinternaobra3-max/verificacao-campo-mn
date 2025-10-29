// =====================================================================
// FORMULÁRIO DE VERIFICAÇÃO
// =====================================================================

function openServiceForm(servico) {
    state.servicoAtual = servico;
    
    // Resetar fotos
    state.fotos = { antes: [], durante: [], depois: [] };
    state.tipoFotoAtual = 'antes';
    
    // Atualizar título
    document.getElementById('formTitle').textContent = servico.codigo;
    document.getElementById('formSubtitle').textContent = servico.nome;
    
    // Resetar formulário
    document.getElementById('verificationForm').reset();
    
    // Pré-preencher responsável
    document.getElementById('responsavel').value = localStorage.getItem('responsavelNome') || '';
    
    // Mostrar formulário
    document.getElementById('verificationForm').style.display = 'block';
}

function closeForm() {
    // Fechar câmera se estiver aberta
    if (state.cameraStream) {
        closeCamera();
    }
    
    // Esconder formulário
    document.getElementById('verificationForm').style.display = 'none';
    
    // Limpar estado
    state.servicoAtual = null;
}

// =====================================================================
// CÂMERA E FOTOS
// =====================================================================

function selectPhotoType(tipo) {
    state.tipoFotoAtual = tipo;
    
    // Atualizar botões
    document.querySelectorAll('.photo-type-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.type === tipo) {
            btn.classList.add('active');
        }
    });
    
    // Atualizar galeria
    renderPhotosGallery();
}

async function openCamera() {
    try {
        const constraints = {
            video: {
                facingMode: 'environment', // Câmera traseira
                width: { ideal: 1920 },
                height: { ideal: 1080 }
            }
        };
        
        state.cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
        
        const video = document.getElementById('cameraVideo');
        video.srcObject = state.cameraStream;
        
        // Mostrar controles
        document.getElementById('cameraContainer').style.display = 'block';
        document.getElementById('btnOpenCamera').style.display = 'none';
        document.getElementById('btnCapture').style.display = 'block';
        document.getElementById('btnCloseCamera').style.display = 'block';
        
        showToast('Câmera aberta');
        
    } catch (error) {
        console.error('❌ Erro ao abrir câmera:', error);
        showToast('Erro ao acessar câmera');
    }
}

function closeCamera() {
    if (state.cameraStream) {
        state.cameraStream.getTracks().forEach(track => track.stop());
        state.cameraStream = null;
    }
    
    document.getElementById('cameraContainer').style.display = 'none';
    document.getElementById('btnOpenCamera').style.display = 'block';
    document.getElementById('btnCapture').style.display = 'none';
    document.getElementById('btnCloseCamera').style.display = 'none';
}

function capturePhoto() {
    const video = document.getElementById('cameraVideo');
    const canvas = document.createElement('canvas');
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    
    // Converter para blob
    canvas.toBlob(blob => {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `${state.servicoAtual.codigo}_${state.tipoFotoAtual}_${timestamp}.jpg`;
        
        const foto = {
            blob: blob,
            filename: filename,
            tipo: state.tipoFotoAtual,
            dataUrl: canvas.toDataURL('image/jpeg', 0.8),
            timestamp: new Date().toISOString()
        };
        
        // Adicionar à lista de fotos
        state.fotos[state.tipoFotoAtual].push(foto);
        
        // Atualizar galeria
        renderPhotosGallery();
        
        showToast(`Foto capturada: ${state.tipoFotoAtual}`);
        
    }, 'image/jpeg', 0.8);
}

function renderPhotosGallery() {
    const gallery = document.getElementById('photosGallery');
    const fotos = state.fotos[state.tipoFotoAtual];
    
    if (fotos.length === 0) {
        gallery.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 20px; color: #5f6368;">Nenhuma foto capturada</div>';
        return;
    }
    
    gallery.innerHTML = fotos.map((foto, index) => `
        <div class="photo-item">
            <img src="${foto.dataUrl}" alt="${foto.tipo}">
            <div class="photo-label">${foto.tipo}</div>
            <button class="btn-delete-photo" onclick="deletePhoto(${index})">×</button>
        </div>
    `).join('');
}

function deletePhoto(index) {
    state.fotos[state.tipoFotoAtual].splice(index, 1);
    renderPhotosGallery();
    showToast('Foto removida');
}

// =====================================================================
// ENVIAR VERIFICAÇÃO
// =====================================================================

async function submitVerification() {
    // Validar campos obrigatórios
    if (!validateForm()) {
        return;
    }
    
    showLoading(true);
    
    try {
        // Coletar dados do formulário
        const dados = collectFormData();
        
        // 1. Upload das fotos para Google Drive
        const fotosUrls = await uploadPhotos();
        dados.fotos = fotosUrls;
        
        // 2. Salvar dados no Google Sheets
        await saveToSheets(dados);
        
        // 3. Sucesso!
        showToast('✅ Verificação salva com sucesso!');
        
        // Fechar formulário após 1 segundo
        setTimeout(() => {
            closeForm();
            
            // Atualizar lista de serviços
            loadServices();
        }, 1000);
        
    } catch (error) {
        console.error('❌ Erro ao salvar verificação:', error);
        showToast('Erro ao salvar. Tente novamente.');
    } finally {
        showLoading(false);
    }
}

function validateForm() {
    const responsavel = document.getElementById('responsavel').value;
    const status = document.querySelector('input[name="status"]:checked');
    const seguiuProc = document.querySelector('input[name="seguiuProcedimento"]:checked');
    const checklistOK = document.querySelector('input[name="checklistOK"]:checked');
    
    if (!responsavel) {
        showToast('⚠️ Preencha o responsável');
        return false;
    }
    
    if (!status) {
        showToast('⚠️ Selecione o status');
        return false;
    }
    
    if (!seguiuProc) {
        showToast('⚠️ Informe se seguiu o procedimento');
        return false;
    }
    
    if (!checklistOK) {
        showToast('⚠️ Informe o status do checklist');
        return false;
    }
    
    return true;
}

function collectFormData() {
    const agora = new Date();
    
    return {
        // Identificação
        codigoItem: state.servicoAtual.codigo,
        nomeItem: state.servicoAtual.nome,
        area: state.servicoAtual.area,
        subArea: state.servicoAtual.subArea,
        
        // Timestamp
        dataVerificacao: agora.toISOString().split('T')[0],
        horaVerificacao: agora.toTimeString().split(' ')[0],
        timestamp: agora.toISOString(),
        
        // Dados Básicos
        responsavel: document.getElementById('responsavel').value,
        status: document.querySelector('input[name="status"]:checked').value,
        observacoes: document.getElementById('observacoes').value,
        
        // Execução
        dataInicioReal: document.getElementById('dataInicioReal').value,
        dataFimReal: document.getElementById('dataFimReal').value,
        quantitativoExecutado: document.getElementById('quantitativoExecutado').value,
        unidade: document.getElementById('unidade').value,
        
        // Qualidade
        seguiuProcedimento: document.querySelector('input[name="seguiuProcedimento"]:checked').value,
        checklistOK: document.querySelector('input[name="checklistOK"]:checked').value,
        conformidadeSpec: document.getElementById('conformidadeSpec').value,
        problemas: document.getElementById('problemas').value,
        
        // Rastreabilidade
        materialUsado: document.getElementById('materialUsado').value,
        marcaFabricante: document.getElementById('marcaFabricante').value,
        fornecedor: document.getElementById('fornecedor').value,
        
        // Documentação
        documentos: document.getElementById('documentos').value,
        assinaturas: document.getElementById('assinaturas').value,
        
        // Metadados
        semana: CONFIG.SEMANA_ATUAL,
        ano: CONFIG.ANO_ATUAL,
        dispositivo: navigator.userAgent,
        localizacao: null // Será preenchido se geolocalização estiver disponível
    };
}

// =====================================================================
// UPLOAD DE FOTOS
// =====================================================================

async function uploadPhotos() {
    const urls = {
        antes: [],
        durante: [],
        depois: []
    };
    
    // Upload de cada tipo de foto
    for (const tipo of ['antes', 'durante', 'depois']) {
        for (const foto of state.fotos[tipo]) {
            try {
                const url = await uploadSinglePhoto(foto);
                urls[tipo].push(url);
            } catch (error) {
                console.error(`Erro ao upload foto ${tipo}:`, error);
            }
        }
    }
    
    return urls;
}

async function uploadSinglePhoto(foto) {
    // OPÇÃO 1: Via Apps Script (implementar depois)
    const formData = new FormData();
    formData.append('file', foto.blob, foto.filename);
    formData.append('codigo', state.servicoAtual.codigo);
    formData.append('tipo', foto.tipo);
    formData.append('semana', CONFIG.SEMANA_ATUAL);
    formData.append('ano', CONFIG.ANO_ATUAL);
    
    const response = await fetch(`${CONFIG.SHEETS_API_URL}?action=uploadFoto`, {
        method: 'POST',
        body: formData
    });
    
    const result = await response.json();
    return result.url;
    
    // OPÇÃO 2: Retornar data URL temporariamente (para desenvolvimento)
    // return foto.dataUrl;
}

// =====================================================================
// SALVAR NO GOOGLE SHEETS
// =====================================================================

async function saveToSheets(dados) {
    const response = await fetch(`${CONFIG.SHEETS_API_URL}?action=salvarVerificacao`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dados)
    });
    
    if (!response.ok) {
        throw new Error('Erro ao salvar no Sheets');
    }
    
    return await response.json();
}

// =====================================================================
// UTILITÁRIOS
// =====================================================================

function showLoading(show) {
    document.getElementById('loading').style.display = show ? 'flex' : 'none';
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Salvar nome do responsável no localStorage
document.getElementById('responsavel')?.addEventListener('blur', (e) => {
    if (e.target.value) {
        localStorage.setItem('responsavelNome', e.target.value);
    }
});

// =====================================================================
// SERVICE WORKER (PWA)
// =====================================================================

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
        .then(reg => console.log('✅ Service Worker registrado'))
        .catch(err => console.error('❌ Erro Service Worker:', err));
}
