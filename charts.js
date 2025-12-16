/**
 * ============================================================
 * GRÁFICOS - GLNK MKT DASHBOARD 2026
 * ============================================================
 * Autor: Especialista M3/Dashboards
 * Versão: 1.0.0
 * 
 * Configuração e renderização de gráficos usando Chart.js
 * com estilo Material Design 3.
 * ============================================================
 */

// ============================================================
// NAMESPACE DE GRÁFICOS
// ============================================================
GLNK.Charts = {
    
    // Armazena instâncias dos gráficos para atualização
    instancias: {},
    
    // ========================================================
    // CONFIGURAÇÃO GLOBAL DO CHART.JS
    // ========================================================
    
    /**
     * Inicializa configurações globais do Chart.js
     * Aplica estilos M3 como padrão
     */
    inicializar: function() {
        // Configurações globais
        Chart.defaults.font.family = "'Roboto', sans-serif";
        Chart.defaults.font.size = 12;
        Chart.defaults.color = this.getCor('on-surface-variant');
        Chart.defaults.plugins.legend.position = 'bottom';
        Chart.defaults.plugins.legend.labels.usePointStyle = true;
        Chart.defaults.plugins.legend.labels.padding = 16;
        Chart.defaults.plugins.tooltip.backgroundColor = this.getCor('inverse-surface');
        Chart.defaults.plugins.tooltip.titleColor = this.getCor('inverse-on-surface');
        Chart.defaults.plugins.tooltip.bodyColor = this.getCor('inverse-on-surface');
        Chart.defaults.plugins.tooltip.cornerRadius = 8;
        Chart.defaults.plugins.tooltip.padding = 12;
        Chart.defaults.elements.line.tension = 0.3;
        Chart.defaults.elements.point.radius = 4;
        Chart.defaults.elements.point.hoverRadius = 6;
        Chart.defaults.elements.bar.borderRadius = 4;
        
        console.log('📊 Chart.js configurado com estilos M3');
    },
    
    /**
     * Obtém cor do CSS (tokens M3)
     * 
     * @param {string} nome - Nome do token de cor (sem prefixo)
     * @returns {string} Valor da cor em formato CSS
     */
    getCor: function(nome) {
        const style = getComputedStyle(document.documentElement);
        return style.getPropertyValue(`--md-sys-color-${nome}`).trim() || 
               style.getPropertyValue(`--chart-color-${nome}`).trim();
    },
    
    /**
     * Obtém paleta de cores para gráficos
     * 
     * @param {number} quantidade - Número de cores necessárias
     * @returns {Array} Array de cores
     */
    getPaleta: function(quantidade) {
        const cores = [];
        for (let i = 1; i <= Math.min(quantidade, 8); i++) {
            cores.push(this.getCor(i.toString()) || `hsl(${(i * 45) % 360}, 70%, 50%)`);
        }
        return cores;
    },
    
    // ========================================================
    // GRÁFICOS DA VISÃO GERAL
    // ========================================================
    
    /**
     * Renderiza gráfico de evolução de leads
     * 
     * @param {Array} dados - Dados diários
     * @param {string} visualizacao - Tipo de visualização ('diario', 'semanal', 'mensal')
     */
    renderizarEvolucaoLeads: function(dados, visualizacao = 'diario') {
        const ctx = document.getElementById('chart-evolucao-leads');
        if (!ctx) return;
        
        // Agrupa dados conforme visualização
        let dadosAgrupados;
        if (visualizacao === 'diario') {
            dadosAgrupados = dados.map(d => ({
                label: GLNK.Utils.formatarData(d.data, 'curto'),
                criados: d.erp?.leads_criados || 0,
                ganhos: d.erp?.leads_ganhos || 0,
                validos: d.erp?.leads_validos || 0
            }));
        } else {
            const grupos = GLNK.Utils.agruparPorPeriodo(dados, visualizacao === 'semanal' ? 'semana' : 'mes');
            dadosAgrupados = grupos.map(g => ({
                label: g.chave,
                criados: g.totais.leads_criados,
                ganhos: g.totais.leads_ganhos,
                validos: g.totais.leads_validos
            }));
        }
        
        // Limita quantidade de pontos para legibilidade
        if (dadosAgrupados.length > 31) {
            dadosAgrupados = dadosAgrupados.slice(-31);
        }
        
        const config = {
            type: 'line',
            data: {
                labels: dadosAgrupados.map(d => d.label),
                datasets: [
                    {
                        label: 'Criados',
                        data: dadosAgrupados.map(d => d.criados),
                        borderColor: this.getCor('1'),
                        backgroundColor: this.getCor('1') + '20',
                        fill: true
                    },
                    {
                        label: 'Válidos',
                        data: dadosAgrupados.map(d => d.validos),
                        borderColor: this.getCor('3'),
                        backgroundColor: 'transparent',
                        borderDash: [5, 5]
                    },
                    {
                        label: 'Ganhos',
                        data: dadosAgrupados.map(d => d.ganhos),
                        borderColor: this.getCor('2'),
                        backgroundColor: 'transparent'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: this.getCor('outline-variant')
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        };
        
        this.renderizar('chart-evolucao-leads', config);
    },
    
    /**
     * Renderiza gráfico de investimento por canal (pizza/donut)
     * 
     * @param {object} totais - Totais calculados
     */
    renderizarInvestimentoCanal: function(totais) {
        const ctx = document.getElementById('chart-investimento-canal');
        if (!ctx) return;
        
        const config = {
            type: 'doughnut',
            data: {
                labels: ['Meta Ads', 'Google Ads'],
                datasets: [{
                    data: [
                        totais.investimento_meta || 0,
                        totais.investimento_google || 0
                    ],
                    backgroundColor: [
                        '#1877f2', // Azul do Facebook
                        '#4285f4'  // Azul do Google
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '60%',
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const valor = context.raw;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const pct = total > 0 ? ((valor / total) * 100).toFixed(1) : 0;
                                return `${context.label}: ${GLNK.Utils.formatarMoeda(valor)} (${pct}%)`;
                            }
                        }
                    }
                }
            }
        };
        
        this.renderizar('chart-investimento-canal', config);
    },
    
    /**
     * Renderiza gráfico de funil de conversão
     * 
     * @param {object} totais - Totais calculados
     */
    renderizarFunil: function(totais) {
        const ctx = document.getElementById('chart-funil');
        if (!ctx) return;
        
        const etapas = [
            { label: 'Criados', valor: totais.leads_criados || 0 },
            { label: 'Válidos', valor: totais.leads_validos || 0 },
            { label: 'Ganhos', valor: totais.leads_ganhos || 0 }
        ];
        
        const config = {
            type: 'bar',
            data: {
                labels: etapas.map(e => e.label),
                datasets: [{
                    data: etapas.map(e => e.valor),
                    backgroundColor: [
                        this.getCor('1'),
                        this.getCor('3'),
                        this.getCor('2')
                    ],
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return GLNK.Utils.formatarNumero(context.raw) + ' leads';
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        grid: {
                            color: this.getCor('outline-variant')
                        }
                    },
                    y: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        };
        
        this.renderizar('chart-funil', config);
    },
    
    // ========================================================
    // GRÁFICOS DE LEADS
    // ========================================================
    
    /**
     * Renderiza gráfico de leads por status
     * 
     * @param {object} totais - Totais calculados
     */
    renderizarLeadsStatus: function(totais) {
        const ctx = document.getElementById('chart-leads-status');
        if (!ctx) return;
        
        const config = {
            type: 'pie',
            data: {
                labels: ['Ganhos', 'Perdidos', 'Em Andamento'],
                datasets: [{
                    data: [
                        totais.leads_ganhos || 0,
                        totais.leads_perdidos || 0,
                        Math.max(0, (totais.leads_criados || 0) - (totais.leads_ganhos || 0) - (totais.leads_perdidos || 0))
                    ],
                    backgroundColor: [
                        this.getCor('2'), // Verde - Ganhos
                        this.getCor('5'), // Vermelho - Perdidos
                        this.getCor('8')  // Cinza - Em andamento
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        };
        
        this.renderizar('chart-leads-status', config);
    },
    
    /**
     * Renderiza gráfico de taxa de conversão mensal
     * 
     * @param {Array} dadosMensais - Dados mensais
     */
    renderizarConversaoMensal: function(dadosMensais) {
        const ctx = document.getElementById('chart-conversao-mensal');
        if (!ctx) return;
        
        const config = {
            type: 'bar',
            data: {
                labels: dadosMensais.map(d => d.mes),
                datasets: [{
                    label: 'Taxa de Conversão (%)',
                    data: dadosMensais.map(d => d.taxa_conversao || 0),
                    backgroundColor: this.getCor('1'),
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return GLNK.Utils.formatarPorcentagem(context.raw);
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        grid: {
                            color: this.getCor('outline-variant')
                        },
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        };
        
        this.renderizar('chart-conversao-mensal', config);
    },
    
    // ========================================================
    // GRÁFICOS DE INVESTIMENTOS
    // ========================================================
    
    /**
     * Renderiza gráfico de evolução do investimento
     * 
     * @param {Array} dados - Dados diários
     */
    renderizarEvolucaoInvestimento: function(dados) {
        const ctx = document.getElementById('chart-evolucao-investimento');
        if (!ctx) return;
        
        // Agrupa por semana para melhor visualização
        const grupos = GLNK.Utils.agruparPorPeriodo(dados, 'semana');
        
        const config = {
            type: 'bar',
            data: {
                labels: grupos.map(g => g.chave),
                datasets: [
                    {
                        label: 'Meta Ads',
                        data: grupos.map(g => g.totais.investimento_meta),
                        backgroundColor: '#1877f2',
                        borderRadius: 4
                    },
                    {
                        label: 'Google Ads',
                        data: grupos.map(g => g.totais.investimento_google),
                        backgroundColor: '#4285f4',
                        borderRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${GLNK.Utils.formatarMoeda(context.raw)}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        stacked: true,
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        stacked: true,
                        beginAtZero: true,
                        grid: {
                            color: this.getCor('outline-variant')
                        },
                        ticks: {
                            callback: function(value) {
                                return GLNK.Utils.formatarMoeda(value, true);
                            }
                        }
                    }
                }
            }
        };
        
        this.renderizar('chart-evolucao-investimento', config);
    },
    
    /**
     * Renderiza gráfico de ROI mensal
     * 
     * @param {Array} dadosMensais - Dados mensais
     */
    renderizarROIMensal: function(dadosMensais) {
        const ctx = document.getElementById('chart-roi-mensal');
        if (!ctx) return;
        
        const config = {
            type: 'line',
            data: {
                labels: dadosMensais.map(d => d.mes),
                datasets: [{
                    label: 'ROI (%)',
                    data: dadosMensais.map(d => d.roi || 0),
                    borderColor: this.getCor('2'),
                    backgroundColor: this.getCor('2') + '20',
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return 'ROI: ' + GLNK.Utils.formatarPorcentagem(context.raw);
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        grid: {
                            color: this.getCor('outline-variant')
                        },
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        };
        
        this.renderizar('chart-roi-mensal', config);
    },
    
    /**
     * Renderiza gráfico de custo por lead ganho
     * 
     * @param {Array} dadosMensais - Dados mensais
     */
    renderizarCustoLeadGanho: function(dadosMensais) {
        const ctx = document.getElementById('chart-custo-lead-ganho');
        if (!ctx) return;
        
        const config = {
            type: 'bar',
            data: {
                labels: dadosMensais.map(d => d.mes),
                datasets: [{
                    label: 'Custo por Lead Ganho',
                    data: dadosMensais.map(d => d.custo_por_ganho || 0),
                    backgroundColor: this.getCor('4'),
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return GLNK.Utils.formatarMoeda(context.raw);
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: this.getCor('outline-variant')
                        },
                        ticks: {
                            callback: function(value) {
                                return GLNK.Utils.formatarMoeda(value, true);
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        };
        
        this.renderizar('chart-custo-lead-ganho', config);
    },
    
    // ========================================================
    // GRÁFICOS DE CANAIS
    // ========================================================
    
    /**
     * Renderiza gráfico comparativo de canais
     * 
     * @param {Array} dados - Dados diários
     */
    renderizarComparativoCanais: function(dados) {
        const ctx = document.getElementById('chart-comparativo-canais');
        if (!ctx) return;
        
        // Agrupa por semana
        const grupos = GLNK.Utils.agruparPorPeriodo(dados, 'semana');
        
        const config = {
            type: 'line',
            data: {
                labels: grupos.map(g => g.chave),
                datasets: [
                    {
                        label: 'Meta Ads - Cliques',
                        data: grupos.map(g => g.totais.cliques_meta),
                        borderColor: '#1877f2',
                        backgroundColor: 'transparent',
                        yAxisID: 'y'
                    },
                    {
                        label: 'Google Ads - Cliques',
                        data: grupos.map(g => g.totais.cliques_google),
                        borderColor: '#4285f4',
                        backgroundColor: 'transparent',
                        yAxisID: 'y'
                    },
                    {
                        label: 'Meta Ads - Investimento',
                        data: grupos.map(g => g.totais.investimento_meta),
                        borderColor: '#1877f2',
                        backgroundColor: 'transparent',
                        borderDash: [5, 5],
                        yAxisID: 'y1'
                    },
                    {
                        label: 'Google Ads - Investimento',
                        data: grupos.map(g => g.totais.investimento_google),
                        borderColor: '#4285f4',
                        backgroundColor: 'transparent',
                        borderDash: [5, 5],
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                scales: {
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Cliques'
                        },
                        grid: {
                            color: this.getCor('outline-variant')
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Investimento (R$)'
                        },
                        grid: {
                            drawOnChartArea: false
                        },
                        ticks: {
                            callback: function(value) {
                                return GLNK.Utils.formatarMoeda(value, true);
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        };
        
        this.renderizar('chart-comparativo-canais', config);
    },
    
    // ========================================================
    // GRÁFICOS COMPARATIVOS
    // ========================================================
    
    /**
     * Renderiza gráfico de performance semanal
     * 
     * @param {Array} dadosSemanais - Dados semanais
     */
    renderizarSemanal: function(dadosSemanais) {
        const ctx = document.getElementById('chart-semanal');
        if (!ctx) return;
        
        const config = {
            type: 'bar',
            data: {
                labels: dadosSemanais.map(d => `Semana ${d.semana}`),
                datasets: [
                    {
                        label: 'Leads Criados',
                        data: dadosSemanais.map(d => d.leads_criados),
                        backgroundColor: this.getCor('1'),
                        borderRadius: 4
                    },
                    {
                        label: 'Leads Ganhos',
                        data: dadosSemanais.map(d => d.leads_ganhos),
                        backgroundColor: this.getCor('2'),
                        borderRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    tooltip: {
                        callbacks: {
                            afterBody: function(context) {
                                const idx = context[0].dataIndex;
                                const semana = dadosSemanais[idx];
                                return [
                                    '',
                                    `Investimento: ${GLNK.Utils.formatarMoeda(semana.investimento_total)}`,
                                    `ROI: ${GLNK.Utils.formatarPorcentagem(semana.roi)}`
                                ];
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: this.getCor('outline-variant')
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        };
        
        this.renderizar('chart-semanal', config);
    },
    
    // ========================================================
    // FUNÇÕES AUXILIARES
    // ========================================================
    
    /**
     * Renderiza ou atualiza um gráfico
     * 
     * @param {string} id - ID do elemento canvas
     * @param {object} config - Configuração do Chart.js
     */
    renderizar: function(id, config) {
        const ctx = document.getElementById(id);
        if (!ctx) {
            console.warn(`⚠️ Canvas não encontrado: ${id}`);
            return;
        }
        
        // Destrói instância anterior se existir
        if (this.instancias[id]) {
            this.instancias[id].destroy();
        }
        
        // Cria nova instância
        this.instancias[id] = new Chart(ctx, config);
    },
    
    /**
     * Atualiza todos os gráficos com novos dados
     * 
     * @param {object} dados - Dados do dashboard
     */
    atualizarTodos: function(dados) {
        if (!dados) return;
        
        const diario = dados.diario || [];
        const semanal = dados.semanal || [];
        const mensal = dados.mensal || [];
        const totais = GLNK.Utils.calcularTotais(diario);
        
        // Visão Geral
        this.renderizarEvolucaoLeads(diario, 'diario');
        this.renderizarInvestimentoCanal(totais);
        this.renderizarFunil(totais);
        
        // Leads
        this.renderizarLeadsStatus(totais);
        this.renderizarConversaoMensal(mensal);
        
        // Investimentos
        this.renderizarEvolucaoInvestimento(diario);
        this.renderizarROIMensal(mensal);
        this.renderizarCustoLeadGanho(mensal);
        
        // Canais
        this.renderizarComparativoCanais(diario);
        
        // Comparativo
        this.renderizarSemanal(semanal);
        
        console.log('📊 Todos os gráficos atualizados');
    },
    
    /**
     * Destrói todas as instâncias de gráficos
     */
    destruirTodos: function() {
        Object.keys(this.instancias).forEach(id => {
            if (this.instancias[id]) {
                this.instancias[id].destroy();
                delete this.instancias[id];
            }
        });
    }
};

// Exporta para uso global
window.GLNK = GLNK;
