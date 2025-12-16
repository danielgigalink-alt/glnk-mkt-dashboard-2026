/**
 * ============================================================
 * DASHBOARD PRINCIPAL - GLNK MKT DASHBOARD 2026
 * ============================================================
 * Autor: Especialista M3/Dashboards
 * Versão: 1.0.0
 * 
 * Lógica principal do dashboard: carregamento de dados,
 * navegação, filtros e interatividade.
 * ============================================================
 */

// ============================================================
// CONTROLADOR PRINCIPAL DO DASHBOARD
// ============================================================
GLNK.Dashboard = {
    
    // Estado do dashboard
    estado: {
        dados: null,           // Dados carregados do JSON
        dadosFiltrados: null,  // Dados após aplicar filtros
        periodoAtual: '30',    // Período selecionado (dias)
        secaoAtual: 'visao-geral', // Seção ativa
        temaEscuro: false,     // Tema atual
        carregando: false      // Status de carregamento
    },
    
    // Caminho do arquivo de dados
    CAMINHO_DADOS: 'dados/dados_dashboard.json',
    
    // ========================================================
    // INICIALIZAÇÃO
    // ========================================================
    
    /**
     * Inicializa o dashboard
     * Chamado quando o DOM estiver pronto
     */
    inicializar: async function() {
        console.log('🚀 Inicializando GLNK MKT Dashboard 2026...');
        
        try {
            // Inicializa Chart.js com configurações M3
            GLNK.Charts.inicializar();
            
            // Configura event listeners
            this.configurarEventos();
            
            // Carrega preferências salvas
            this.carregarPreferencias();
            
            // Carrega dados
            await this.carregarDados();
            
            // Renderiza dashboard
            this.renderizar();
            
            // Esconde loading
            this.ocultarLoading();
            
            console.log('✅ Dashboard inicializado com sucesso!');
            
        } catch (erro) {
            console.error('❌ Erro ao inicializar dashboard:', erro);
            this.mostrarErro('Erro ao carregar o dashboard. Verifique se o arquivo de dados existe.');
            this.ocultarLoading();
        }
    },
    
    /**
     * Configura todos os event listeners
     */
    configurarEventos: function() {
        // Botão de menu (drawer)
        const btnMenu = document.getElementById('btn-menu');
        if (btnMenu) {
            btnMenu.addEventListener('click', () => this.toggleDrawer());
        }
        
        // Overlay do drawer
        const overlay = document.getElementById('drawer-overlay');
        if (overlay) {
            overlay.addEventListener('click', () => this.fecharDrawer());
        }
        
        // Botão de tema
        const btnTheme = document.getElementById('btn-theme');
        if (btnTheme) {
            btnTheme.addEventListener('click', () => this.toggleTema());
        }
        
        // Botão de atualizar
        const btnRefresh = document.getElementById('btn-refresh');
        if (btnRefresh) {
            btnRefresh.addEventListener('click', () => this.atualizarDados());
        }
        
        // Seletor de período
        const selectPeriodo = document.getElementById('select-periodo');
        if (selectPeriodo) {
            selectPeriodo.addEventListener('change', (e) => {
                this.estado.periodoAtual = e.target.value;
                this.aplicarFiltros();
                this.renderizar();
            });
        }
        
        // Itens de navegação
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const secao = item.dataset.section;
                this.navegarPara(secao);
            });
        });
        
        // Chips de visualização (diário/semanal/mensal)
        document.querySelectorAll('.chart-actions .chip').forEach(chip => {
            chip.addEventListener('click', (e) => {
                const container = e.target.closest('.chart-actions');
                container.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
                e.target.classList.add('active');
                
                const view = e.target.dataset.view;
                this.atualizarVisualizacao(view);
            });
        });
        
        // Responsividade - fecha drawer ao redimensionar
        window.addEventListener('resize', GLNK.Utils.debounce(() => {
            if (window.innerWidth > 1024) {
                this.fecharDrawer();
            }
        }, 250));
        
        console.log('📌 Event listeners configurados');
    },
    
    // ========================================================
    // CARREGAMENTO DE DADOS
    // ========================================================
    
    /**
     * Carrega dados do arquivo JSON
     */
    carregarDados: async function() {
        this.estado.carregando = true;
        this.mostrarLoading();
        
        try {
            const response = await fetch(this.CAMINHO_DADOS);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            this.estado.dados = await response.json();
            
            // Aplica filtros iniciais
            this.aplicarFiltros();
            
            // Atualiza info de última atualização
            this.atualizarInfoAtualizacao();
            
            console.log('📂 Dados carregados:', {
                dias: this.estado.dados.diario?.length || 0,
                semanas: this.estado.dados.semanal?.length || 0,
                meses: this.estado.dados.mensal?.length || 0
            });
            
        } catch (erro) {
            console.error('❌ Erro ao carregar dados:', erro);
            
            // Tenta carregar dados de demonstração
            this.carregarDadosDemo();
        }
        
        this.estado.carregando = false;
    },
    
    /**
     * Carrega dados de demonstração quando o arquivo real não existe
     */
    carregarDadosDemo: function() {
        console.log('📋 Carregando dados de demonstração...');
        
        // Gera dados fictícios para demonstração
        const hoje = new Date();
        const diario = [];
        
        for (let i = 90; i >= 0; i--) {
            const data = new Date(hoje);
            data.setDate(data.getDate() - i);
            
            const dataStr = data.toISOString().split('T')[0];
            const diaSemana = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'][data.getDay()];
            const mes = GLNK.Utils.getNomeMes(data.getMonth());
            const semana = GLNK.Utils.getNumeroSemana(data);
            
            // Valores aleatórios mas realistas
            const leadsCriados = Math.floor(Math.random() * 20) + 5;
            const leadsValidos = Math.floor(leadsCriados * (0.6 + Math.random() * 0.3));
            const leadsGanhos = Math.floor(leadsValidos * (0.2 + Math.random() * 0.2));
            const leadsPerdidos = leadsValidos - leadsGanhos;
            
            const investMeta = Math.floor(Math.random() * 500) + 200;
            const investGoogle = Math.floor(Math.random() * 400) + 150;
            
            diario.push({
                data: dataStr,
                dia_semana: diaSemana,
                mes: mes,
                semana: semana,
                erp: {
                    leads_criados: leadsCriados,
                    leads_finalizados: leadsCriados - 2,
                    leads_validos: leadsValidos,
                    leads_ganhos: leadsGanhos,
                    leads_perdidos: leadsPerdidos,
                    receita: leadsGanhos * (Math.random() * 500 + 800)
                },
                meta: {
                    impressoes: Math.floor(Math.random() * 50000) + 10000,
                    alcance: Math.floor(Math.random() * 30000) + 5000,
                    cliques: Math.floor(Math.random() * 500) + 100,
                    cliques_link: Math.floor(Math.random() * 300) + 50,
                    investimento: investMeta,
                    cpc: investMeta / (Math.floor(Math.random() * 500) + 100),
                    ctr: Math.random() * 3 + 0.5
                },
                google: {
                    impressoes: Math.floor(Math.random() * 40000) + 8000,
                    visualizacoes: Math.floor(Math.random() * 5000) + 1000,
                    cliques: Math.floor(Math.random() * 400) + 80,
                    ligacoes: Math.floor(Math.random() * 10),
                    investimento: investGoogle,
                    cpc: investGoogle / (Math.floor(Math.random() * 400) + 80),
                    ctr: Math.random() * 4 + 0.5
                }
            });
        }
        
        // Calcula agregações
        const semanal = [];
        const mensal = [];
        
        // Agrupa por semana
        const gruposSemana = GLNK.Utils.agruparPorPeriodo(diario, 'semana');
        gruposSemana.forEach(g => {
            semanal.push({
                semana: parseInt(g.chave.replace('S', '')),
                ...g.totais
            });
        });
        
        // Agrupa por mês
        const gruposMes = GLNK.Utils.agruparPorPeriodo(diario, 'mes');
        gruposMes.forEach(g => {
            mensal.push({
                mes: g.chave,
                ...g.totais
            });
        });
        
        // Calcula KPIs
        const totais = GLNK.Utils.calcularTotais(diario);
        
        this.estado.dados = {
            metadata: {
                ultima_atualizacao: new Date().toISOString(),
                total_dias: diario.length,
                periodo_inicio: diario[0].data,
                periodo_fim: diario[diario.length - 1].data,
                fontes: { meta_ads: true, google_ads: true, excel: true },
                demo: true
            },
            diario: diario,
            semanal: semanal,
            mensal: mensal,
            kpis: totais
        };
        
        this.aplicarFiltros();
        this.mostrarToast('Exibindo dados de demonstração', 'info');
    },
    
    /**
     * Atualiza dados (recarrega do servidor)
     */
    atualizarDados: async function() {
        this.mostrarToast('Atualizando dados...', 'info');
        await this.carregarDados();
        this.renderizar();
        this.mostrarToast('Dados atualizados!', 'success');
    },
    
    // ========================================================
    // FILTROS
    // ========================================================
    
    /**
     * Aplica filtros aos dados
     */
    aplicarFiltros: function() {
        if (!this.estado.dados) return;
        
        const periodo = this.estado.periodoAtual;
        
        // Filtra dados diários
        const diarioFiltrado = GLNK.Utils.filtrarPorPeriodo(
            this.estado.dados.diario,
            periodo
        );
        
        // Recalcula agregações com dados filtrados
        const gruposSemana = GLNK.Utils.agruparPorPeriodo(diarioFiltrado, 'semana');
        const gruposMes = GLNK.Utils.agruparPorPeriodo(diarioFiltrado, 'mes');
        
        const semanalFiltrado = gruposSemana.map(g => ({
            semana: parseInt(g.chave.replace('S', '')),
            ...g.totais
        }));
        
        const mensalFiltrado = gruposMes.map(g => ({
            mes: g.chave,
            ...g.totais
        }));
        
        // Recalcula KPIs
        const kpisFiltrados = GLNK.Utils.calcularTotais(diarioFiltrado);
        
        this.estado.dadosFiltrados = {
            diario: diarioFiltrado,
            semanal: semanalFiltrado,
            mensal: mensalFiltrado,
            kpis: kpisFiltrados
        };
        
        console.log(`🔍 Filtros aplicados: ${diarioFiltrado.length} dias`);
    },
    
    // ========================================================
    // RENDERIZAÇÃO
    // ========================================================
    
    /**
     * Renderiza todo o dashboard
     */
    renderizar: function() {
        if (!this.estado.dadosFiltrados) return;
        
        // Atualiza KPIs
        this.renderizarKPIs();
        
        // Atualiza gráficos
        GLNK.Charts.atualizarTodos(this.estado.dadosFiltrados);
        
        // Atualiza tabelas
        this.renderizarTabelas();
        
        // Atualiza cards de canais
        this.renderizarCanais();
        
        console.log('🎨 Dashboard renderizado');
    },
    
    /**
     * Renderiza os cards de KPIs
     */
    renderizarKPIs: function() {
        const kpis = this.estado.dadosFiltrados.kpis;
        
        // Leads Criados
        this.atualizarKPI('kpi-leads-criados', 
            GLNK.Utils.formatarNumero(kpis.leads_criados));
        
        // Leads Ganhos
        this.atualizarKPI('kpi-leads-ganhos', 
            GLNK.Utils.formatarNumero(kpis.leads_ganhos));
        
        // Taxa de Conversão
        this.atualizarKPI('kpi-taxa-conversao', 
            GLNK.Utils.formatarPorcentagem(kpis.taxa_conversao));
        
        // Investimento Total
        this.atualizarKPI('kpi-investimento', 
            GLNK.Utils.formatarMoeda(kpis.investimento_total, true));
        
        // Custo por Lead
        this.atualizarKPI('kpi-custo-lead', 
            GLNK.Utils.formatarMoeda(kpis.custo_por_lead));
        
        // ROI
        this.atualizarKPI('kpi-roi', 
            GLNK.Utils.formatarPorcentagem(kpis.roi));
    },
    
    /**
     * Atualiza um card de KPI específico
     * 
     * @param {string} id - ID do elemento
     * @param {string} valor - Valor formatado
     */
    atualizarKPI: function(id, valor) {
        const elemento = document.getElementById(id);
        if (elemento) {
            elemento.textContent = valor;
        }
    },
    
    /**
     * Renderiza as tabelas de dados
     */
    renderizarTabelas: function() {
        // Tabela de leads mensais
        this.renderizarTabelaLeadsMensal();
        
        // Tabela semanal
        this.renderizarTabelaSemanal();
    },
    
    /**
     * Renderiza tabela de leads mensais
     */
    renderizarTabelaLeadsMensal: function() {
        const tbody = document.querySelector('#table-leads-mensal tbody');
        if (!tbody) return;
        
        const mensal = this.estado.dadosFiltrados.mensal;
        
        tbody.innerHTML = mensal.map(m => `
            <tr>
                <td>${m.mes}</td>
                <td>${GLNK.Utils.formatarNumero(m.leads_criados)}</td>
                <td>${GLNK.Utils.formatarNumero(m.leads_validos)}</td>
                <td>${GLNK.Utils.formatarNumero(m.leads_ganhos)}</td>
                <td>${GLNK.Utils.formatarNumero(m.leads_perdidos)}</td>
                <td>${GLNK.Utils.formatarPorcentagem(m.taxa_conversao)}</td>
            </tr>
        `).join('');
    },
    
    /**
     * Renderiza tabela semanal
     */
    renderizarTabelaSemanal: function() {
        const tbody = document.querySelector('#table-semanal tbody');
        if (!tbody) return;
        
        const semanal = this.estado.dadosFiltrados.semanal;
        
        tbody.innerHTML = semanal.map(s => `
            <tr>
                <td>Semana ${s.semana}</td>
                <td>${GLNK.Utils.formatarNumero(s.leads_criados)}</td>
                <td>${GLNK.Utils.formatarNumero(s.leads_ganhos)}</td>
                <td>${GLNK.Utils.formatarMoeda(s.investimento_total)}</td>
                <td>${GLNK.Utils.formatarMoeda(s.custo_por_lead)}</td>
                <td class="${s.roi >= 0 ? 'positive' : 'negative'}">${GLNK.Utils.formatarPorcentagem(s.roi)}</td>
            </tr>
        `).join('');
    },
    
    /**
     * Renderiza cards de canais
     */
    renderizarCanais: function() {
        const kpis = this.estado.dadosFiltrados.kpis;
        
        // Meta Ads
        document.getElementById('meta-impressoes').textContent = 
            GLNK.Utils.formatarNumero(kpis.impressoes_meta, true);
        document.getElementById('meta-cliques').textContent = 
            GLNK.Utils.formatarNumero(kpis.cliques_meta, true);
        document.getElementById('meta-investimento').textContent = 
            GLNK.Utils.formatarMoeda(kpis.investimento_meta, true);
        document.getElementById('meta-cpc').textContent = 
            GLNK.Utils.formatarMoeda(kpis.cpc_meta);
        
        // Google Ads
        document.getElementById('google-impressoes').textContent = 
            GLNK.Utils.formatarNumero(kpis.impressoes_google, true);
        document.getElementById('google-cliques').textContent = 
            GLNK.Utils.formatarNumero(kpis.cliques_google, true);
        document.getElementById('google-investimento').textContent = 
            GLNK.Utils.formatarMoeda(kpis.investimento_google, true);
        document.getElementById('google-cpc').textContent = 
            GLNK.Utils.formatarMoeda(kpis.cpc_google);
    },
    
    /**
     * Atualiza visualização do gráfico de evolução
     * 
     * @param {string} view - Tipo de visualização ('diario', 'semanal', 'mensal')
     */
    atualizarVisualizacao: function(view) {
        GLNK.Charts.renderizarEvolucaoLeads(
            this.estado.dadosFiltrados.diario,
            view
        );
    },
    
    // ========================================================
    // NAVEGAÇÃO
    // ========================================================
    
    /**
     * Navega para uma seção do dashboard
     * 
     * @param {string} secao - ID da seção
     */
    navegarPara: function(secao) {
        // Atualiza estado
        this.estado.secaoAtual = secao;
        
        // Atualiza navegação
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.section === secao);
        });
        
        // Atualiza seções
        document.querySelectorAll('.dashboard-section').forEach(section => {
            section.classList.toggle('active', section.id === `section-${secao}`);
        });
        
        // Fecha drawer em mobile
        if (window.innerWidth <= 1024) {
            this.fecharDrawer();
        }
        
        // Scroll para o topo
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        console.log(`📍 Navegou para: ${secao}`);
    },
    
    /**
     * Toggle do drawer (menu lateral)
     */
    toggleDrawer: function() {
        const drawer = document.getElementById('nav-drawer');
        const overlay = document.getElementById('drawer-overlay');
        
        drawer.classList.toggle('open');
        overlay.classList.toggle('visible');
    },
    
    /**
     * Fecha o drawer
     */
    fecharDrawer: function() {
        const drawer = document.getElementById('nav-drawer');
        const overlay = document.getElementById('drawer-overlay');
        
        drawer.classList.remove('open');
        overlay.classList.remove('visible');
    },
    
    // ========================================================
    // TEMA
    // ========================================================
    
    /**
     * Toggle do tema (claro/escuro)
     */
    toggleTema: function() {
        this.estado.temaEscuro = !this.estado.temaEscuro;
        this.aplicarTema();
        this.salvarPreferencias();
    },
    
    /**
     * Aplica o tema atual
     */
    aplicarTema: function() {
        const html = document.documentElement;
        const btnTheme = document.getElementById('btn-theme');
        
        if (this.estado.temaEscuro) {
            html.setAttribute('data-theme', 'dark');
            if (btnTheme) {
                btnTheme.querySelector('.material-symbols-outlined').textContent = 'light_mode';
            }
        } else {
            html.removeAttribute('data-theme');
            if (btnTheme) {
                btnTheme.querySelector('.material-symbols-outlined').textContent = 'dark_mode';
            }
        }
        
        // Atualiza gráficos com novas cores
        if (this.estado.dadosFiltrados) {
            GLNK.Charts.atualizarTodos(this.estado.dadosFiltrados);
        }
        
        console.log(`🎨 Tema: ${this.estado.temaEscuro ? 'escuro' : 'claro'}`);
    },
    
    // ========================================================
    // PREFERÊNCIAS
    // ========================================================
    
    /**
     * Carrega preferências do localStorage
     */
    carregarPreferencias: function() {
        try {
            const prefs = localStorage.getItem('glnk_dashboard_prefs');
            if (prefs) {
                const dados = JSON.parse(prefs);
                this.estado.temaEscuro = dados.temaEscuro || false;
                this.estado.periodoAtual = dados.periodoAtual || '30';
                
                // Aplica preferências
                this.aplicarTema();
                
                const selectPeriodo = document.getElementById('select-periodo');
                if (selectPeriodo) {
                    selectPeriodo.value = this.estado.periodoAtual;
                }
            }
        } catch (e) {
            console.warn('⚠️ Erro ao carregar preferências:', e);
        }
    },
    
    /**
     * Salva preferências no localStorage
     */
    salvarPreferencias: function() {
        try {
            const prefs = {
                temaEscuro: this.estado.temaEscuro,
                periodoAtual: this.estado.periodoAtual
            };
            localStorage.setItem('glnk_dashboard_prefs', JSON.stringify(prefs));
        } catch (e) {
            console.warn('⚠️ Erro ao salvar preferências:', e);
        }
    },
    
    // ========================================================
    // UI HELPERS
    // ========================================================
    
    /**
     * Mostra overlay de loading
     */
    mostrarLoading: function() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.classList.remove('hidden');
        }
    },
    
    /**
     * Oculta overlay de loading
     */
    ocultarLoading: function() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.classList.add('hidden');
        }
    },
    
    /**
     * Mostra toast de notificação
     * 
     * @param {string} mensagem - Texto da mensagem
     * @param {string} tipo - Tipo ('info', 'success', 'error')
     */
    mostrarToast: function(mensagem, tipo = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = `toast ${tipo}`;
        toast.textContent = mensagem;
        
        container.appendChild(toast);
        
        // Remove após 3 segundos
        setTimeout(() => {
            toast.remove();
        }, 3000);
    },
    
    /**
     * Mostra mensagem de erro
     * 
     * @param {string} mensagem - Texto do erro
     */
    mostrarErro: function(mensagem) {
        this.mostrarToast(mensagem, 'error');
    },
    
    /**
     * Atualiza informação de última atualização
     */
    atualizarInfoAtualizacao: function() {
        const elemento = document.getElementById('update-info');
        if (!elemento || !this.estado.dados?.metadata) return;
        
        const dataAtualizacao = this.estado.dados.metadata.ultima_atualizacao;
        if (dataAtualizacao) {
            const data = new Date(dataAtualizacao);
            elemento.textContent = `Última atualização: ${GLNK.Utils.formatarData(data, 'completo')} ${data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
        }
        
        // Indica se são dados de demonstração
        if (this.estado.dados.metadata.demo) {
            elemento.textContent += ' (Demo)';
        }
    }
};

// ============================================================
// INICIALIZAÇÃO AUTOMÁTICA
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
    GLNK.Dashboard.inicializar();
});

// Exporta para uso global
window.GLNK = GLNK;
