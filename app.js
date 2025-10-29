// =====================================================================
// APP DE VERIFICAÇÃO DE CAMPO - MUSEU NACIONAL
// Versão 1.0 - 29/10/2025
// =====================================================================

// CONFIGURAÇÃO
const CONFIG = {
    SHEETS_API_URL: 'https://script.google.com/macros/s/AKfycbw3XwoRZXlKiuIPGU6HdKZhPtfeJwDB3DwN7JhOLTkiGtuLuWrFRnU1hpoU8p_YljNXUQ/exec',
    PLANILHA_ID: '1i8ugNhJvIVAdXBxiAAtwPw8mXq_nL4iHhbi0G3uTdNo',
    DRIVE_FOLDER_ID: '1A8CY6PiHDNHEZJdXGZ9uaitm-zTT-v6K', // Pasta raiz das fotos
    SEMANA_ATUAL: getWeekNumber(new Date()),
    ANO_ATUAL: new Date().getFullYear()
};

// ESTADO DA APLICAÇÃO
let state = {
    servicos: [],
    servicoAtual: null,
    fotos: {
        antes: [],
        durante: [],
        depois: []
    },
    tipoFotoAtual: 'antes',
    cameraStream: null
};

// =====================================================================
// INICIALIZAÇÃO
// =====================================================================

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 App iniciando...');
    
    // Atualizar informações da semana
    updateWeekInfo();
    
    // Carregar serviços
    await loadServices();
    
    // Configurar filtros
    setupFilters();
    
    // Configurar responsável padrão (pode vir do login)
    document.getElementById('responsavel').value = localStorage.getItem('responsavelNome') || '';
    
    console.log('✅ App pronto!');
});

// =====================================================================
// FUNÇÕES DE DATA E SEMANA
// =====================================================================

function getWeekNumber(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 4 - (d.getDay() || 7));
    const yearStart = new Date(d.getFullYear(), 0, 1);
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function updateWeekInfo() {
    const hoje = new Date();
    const semana = getWeekNumber(hoje);
    const ano = hoje.getFullYear();
    
    const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const dataFormatada = `${hoje.getDate()} ${meses[hoje.getMonth()]} ${ano}`;
    
    document.getElementById('weekInfo').textContent = `Semana ${semana} • ${dataFormatada}`;
}

function isToday(dateString) {
    if (!dateString) return false;
    const hoje = new Date().toISOString().split('T')[0];
    const data = new Date(dateString).toISOString().split('T')[0];
    return hoje === data;
}

function isThisWeek(dateString) {
    if (!dateString) return false;
    const data = new Date(dateString);
    const semanaData = getWeekNumber(data);
    return semanaData === CONFIG.SEMANA_ATUAL && data.getFullYear() === CONFIG.ANO_ATUAL;
}

// =====================================================================
// CARREGAR SERVIÇOS
// =====================================================================

async function loadServices() {
    showLoading(true);
    
    try {
        // OPÇÃO 1: Via Apps Script (quando estiver configurado)
        // const response = await fetch(`${CONFIG.SHEETS_API_URL}?action=getServicos`);
        // state.servicos = await response.json();
        
        // OPÇÃO 2: Dados mockados para desenvolvimento
        state.servicos = getMockServices();
        
        renderServices('hoje');
        
    } catch (error) {
        console.error('❌ Erro ao carregar serviços:', error);
        showToast('Erro ao carregar serviços');
    } finally {
        showLoading(false);
    }
}

// Dados mockados para teste (substituir por API depois)
function getMockServices() {
    const hoje = new Date().toISOString().split('T')[0];
    const amanha = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    
    return [
        {
            codigo: '4.2.9.1.2',
            nome: 'Instalação de reforços metálicos de vãos',
            area: 'Bloco 1',
            subArea: 'Estruturas',
            dataInicio: hoje,
            dataFim: amanha,
            status: 'Pendente',
            responsavel: 'Soldador;Servente'
        },
        {
            codigo: '11.3.5.2.1.1',
            nome: 'Pintura intumescente',
            area: 'Bloco 1',
            subArea: 'Estruturas',
            dataInicio: hoje,
            dataFim: amanha,
            status: 'Em Execução',
            responsavel: 'Terceirizado'
        },
        {
            codigo: '4.1.3.1.8',
            nome: 'Tratamento de fissuras em muro de pedra',
            area: 'Externo',
            subArea: 'Muro 12 a 21',
            dataInicio: hoje,
            dataFim: amanha,
            status: 'Pendente',
            responsavel: 'Pedreiro;Servente'
        }
    ];
}

// =====================================================================
// RENDERIZAR LISTA DE SERVIÇOS
// =====================================================================

function renderServices(filtro = 'todas') {
    const lista = document.getElementById('servicesList');
    let servicosFiltrados = state.servicos;
    
    // Aplicar filtros
    if (filtro === 'hoje') {
        servicosFiltrados = state.servicos.filter(s => 
            isToday(s.dataInicio) || isToday(s.dataFim)
        );
    } else if (filtro === 'semana') {
        servicosFiltrados = state.servicos.filter(s => 
            isThisWeek(s.dataInicio) || isThisWeek(s.dataFim)
        );
    } else if (filtro.startsWith('bloco')) {
        const blocoNum = filtro.replace('bloco', '');
        servicosFiltrados = state.servicos.filter(s => 
            s.area && s.area.toLowerCase().includes(`bloco ${blocoNum}`)
        );
    } else if (filtro === 'externo') {
        servicosFiltrados = state.servicos.filter(s => 
            s.area && s.area.toLowerCase().includes('externo')
        );
    }
    
    // Renderizar cards
    if (servicosFiltrados.length === 0) {
        lista.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #5f6368;">
                <div style="font-size: 48px; margin-bottom: 16px;">📋</div>
                <div style="font-size: 16px; font-weight: 500;">Nenhum serviço encontrado</div>
                <div style="font-size: 14px; margin-top: 8px;">Tente outro filtro</div>
            </div>
        `;
        return;
    }
    
    lista.innerHTML = servicosFiltrados.map(servico => `
        <div class="service-card" onclick='openServiceForm(${JSON.stringify(servico)})'>
            <div class="service-header">
                <div class="service-code">${servico.codigo}</div>
                <div class="service-status status-${servico.status.toLowerCase().replace(' ', '-')}">
                    ${servico.status}
                </div>
            </div>
            <div class="service-title">${servico.nome}</div>
            <div class="service-meta">
                <span>📍 ${servico.area}</span>
                ${servico.dataInicio ? `<span>📅 ${formatDate(servico.dataInicio)}</span>` : ''}
            </div>
        </div>
    `).join('');
}

function formatDate(dateString) {
    if (!dateString) return '';
    const data = new Date(dateString);
    return `${data.getDate()}/${data.getMonth() + 1}`;
}

// =====================================================================
// FILTROS
// =====================================================================

function setupFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            // Atualizar botão ativo
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Aplicar filtro
            const filtro = btn.dataset.filter;
            renderServices(filtro);
        });
    });
}

// (Continua na parte 2...)
