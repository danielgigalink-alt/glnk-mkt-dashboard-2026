/**
 * ============================================================
 * UTILITÁRIOS - GLNK MKT DASHBOARD 2026
 * ============================================================
 * Autor: Especialista M3/Dashboards
 * Versão: 1.0.0
 * 
 * Funções utilitárias para formatação, cálculos e manipulação
 * de dados no dashboard.
 * ============================================================
 */

// ============================================================
// NAMESPACE GLOBAL
// ============================================================
const GLNK = window.GLNK || {};

// ============================================================
// UTILITÁRIOS DE FORMATAÇÃO
// ============================================================
GLNK.Utils = {
    
    /**
     * Formata um número como moeda brasileira (R$)
     * 
     * @param {number} valor - Valor numérico a ser formatado
     * @param {boolean} compacto - Se true, usa formato compacto (K, M)
     * @returns {string} Valor formatado como moeda
     * 
     * @example
     * GLNK.Utils.formatarMoeda(1234.56) // "R$ 1.234,56"
     * GLNK.Utils.formatarMoeda(1500000, true) // "R$ 1,5M"
     */
    formatarMoeda: function(valor, compacto = false) {
        if (valor === null || valor === undefined || isNaN(valor)) {
            return 'R$ --';
        }
        
        if (compacto && Math.abs(valor) >= 1000) {
            if (Math.abs(valor) >= 1000000) {
                return 'R$ ' + (valor / 1000000).toFixed(1).replace('.', ',') + 'M';
            }
            return 'R$ ' + (valor / 1000).toFixed(1).replace('.', ',') + 'K';
        }
        
        return valor.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
    },
    
    /**
     * Formata um número com separadores de milhar
     * 
     * @param {number} valor - Valor numérico a ser formatado
     * @param {boolean} compacto - Se true, usa formato compacto (K, M)
     * @returns {string} Número formatado
     * 
     * @example
     * GLNK.Utils.formatarNumero(1234567) // "1.234.567"
     * GLNK.Utils.formatarNumero(1500000, true) // "1,5M"
     */
    formatarNumero: function(valor, compacto = false) {
        if (valor === null || valor === undefined || isNaN(valor)) {
            return '--';
        }
        
        if (compacto && Math.abs(valor) >= 1000) {
            if (Math.abs(valor) >= 1000000) {
                return (valor / 1000000).toFixed(1).replace('.', ',') + 'M';
            }
            return (valor / 1000).toFixed(1).replace('.', ',') + 'K';
        }
        
        return valor.toLocaleString('pt-BR');
    },
    
    /**
     * Formata um número como porcentagem
     * 
     * @param {number} valor - Valor numérico (ex: 15.5 para 15,5%)
     * @param {number} decimais - Número de casas decimais
     * @returns {string} Valor formatado como porcentagem
     * 
     * @example
     * GLNK.Utils.formatarPorcentagem(15.567, 1) // "15,6%"
     */
    formatarPorcentagem: function(valor, decimais = 1) {
        if (valor === null || valor === undefined || isNaN(valor)) {
            return '--%';
        }
        
        return valor.toFixed(decimais).replace('.', ',') + '%';
    },
    
    /**
     * Formata uma data no padrão brasileiro
     * 
     * @param {string|Date} data - Data a ser formatada
     * @param {string} formato - Formato desejado ('curto', 'longo', 'completo')
     * @returns {string} Data formatada
     * 
     * @example
     * GLNK.Utils.formatarData('2026-01-15', 'curto') // "15/01"
     * GLNK.Utils.formatarData('2026-01-15', 'longo') // "15 de janeiro"
     */
    formatarData: function(data, formato = 'curto') {
        if (!data) return '--';
        
        const d = typeof data === 'string' ? new Date(data + 'T00:00:00') : data;
        
        if (isNaN(d.getTime())) return '--';
        
        const meses = [
            'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
            'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
        ];
        
        const mesesCurtos = [
            'jan', 'fev', 'mar', 'abr', 'mai', 'jun',
            'jul', 'ago', 'set', 'out', 'nov', 'dez'
        ];
        
        const dia = d.getDate().toString().padStart(2, '0');
        const mes = (d.getMonth() + 1).toString().padStart(2, '0');
        const ano = d.getFullYear();
        
        switch (formato) {
            case 'curto':
                return `${dia}/${mes}`;
            case 'longo':
                return `${d.getDate()} de ${meses[d.getMonth()]}`;
            case 'completo':
                return `${dia}/${mes}/${ano}`;
            case 'iso':
                return `${ano}-${mes}-${dia}`;
            case 'mes':
                return mesesCurtos[d.getMonth()].toUpperCase();
            default:
                return `${dia}/${mes}/${ano}`;
        }
    },
    
    /**
     * Calcula a variação percentual entre dois valores
     * 
     * @param {number} atual - Valor atual
     * @param {number} anterior - Valor anterior (base de comparação)
     * @returns {object} Objeto com valor e direção da variação
     * 
     * @example
     * GLNK.Utils.calcularVariacao(120, 100) // { valor: 20, direcao: 'up' }
     */
    calcularVariacao: function(atual, anterior) {
        if (!anterior || anterior === 0) {
            return { valor: 0, direcao: 'neutral' };
        }
        
        const variacao = ((atual - anterior) / anterior) * 100;
        
        return {
            valor: Math.abs(variacao),
            direcao: variacao > 0 ? 'up' : variacao < 0 ? 'down' : 'neutral'
        };
    },
    
    /**
     * Filtra dados por período (últimos N dias)
     * 
     * @param {Array} dados - Array de objetos com campo 'data'
     * @param {number|string} periodo - Número de dias ou 'all'
     * @returns {Array} Dados filtrados
     */
    filtrarPorPeriodo: function(dados, periodo) {
        if (!dados || !Array.isArray(dados)) return [];
        if (periodo === 'all') return dados;
        
        const dias = parseInt(periodo);
        if (isNaN(dias)) return dados;
        
        const hoje = new Date();
        const limite = new Date(hoje);
        limite.setDate(limite.getDate() - dias);
        
        return dados.filter(item => {
            const dataItem = new Date(item.data + 'T00:00:00');
            return dataItem >= limite;
        });
    },
    
    /**
     * Agrupa dados por período (dia, semana, mês)
     * 
     * @param {Array} dados - Array de objetos com campo 'data'
     * @param {string} agrupamento - Tipo de agrupamento ('dia', 'semana', 'mes')
     * @returns {Array} Dados agrupados
     */
    agruparPorPeriodo: function(dados, agrupamento) {
        if (!dados || !Array.isArray(dados)) return [];
        
        const grupos = {};
        
        dados.forEach(item => {
            let chave;
            const d = new Date(item.data + 'T00:00:00');
            
            switch (agrupamento) {
                case 'dia':
                    chave = item.data;
                    break;
                case 'semana':
                    chave = `S${item.semana || this.getNumeroSemana(d)}`;
                    break;
                case 'mes':
                    chave = item.mes || this.getNomeMes(d.getMonth());
                    break;
                default:
                    chave = item.data;
            }
            
            if (!grupos[chave]) {
                grupos[chave] = {
                    chave: chave,
                    itens: [],
                    totais: {}
                };
            }
            
            grupos[chave].itens.push(item);
        });
        
        // Calcula totais para cada grupo
        Object.values(grupos).forEach(grupo => {
            grupo.totais = this.calcularTotais(grupo.itens);
        });
        
        return Object.values(grupos);
    },
    
    /**
     * Calcula totais de um array de itens
     * 
     * @param {Array} itens - Array de objetos com dados
     * @returns {object} Objeto com totais calculados
     */
    calcularTotais: function(itens) {
        if (!itens || !itens.length) return {};
        
        const totais = {
            leads_criados: 0,
            leads_ganhos: 0,
            leads_validos: 0,
            leads_perdidos: 0,
            investimento_meta: 0,
            investimento_google: 0,
            investimento_total: 0,
            receita: 0,
            impressoes_meta: 0,
            impressoes_google: 0,
            cliques_meta: 0,
            cliques_google: 0
        };
        
        itens.forEach(item => {
            // Dados do ERP
            if (item.erp) {
                totais.leads_criados += item.erp.leads_criados || 0;
                totais.leads_ganhos += item.erp.leads_ganhos || 0;
                totais.leads_validos += item.erp.leads_validos || 0;
                totais.leads_perdidos += item.erp.leads_perdidos || 0;
                totais.receita += item.erp.receita || 0;
            }
            
            // Dados do Meta
            if (item.meta) {
                totais.investimento_meta += item.meta.investimento || 0;
                totais.impressoes_meta += item.meta.impressoes || 0;
                totais.cliques_meta += item.meta.cliques || 0;
            }
            
            // Dados do Google
            if (item.google) {
                totais.investimento_google += item.google.investimento || 0;
                totais.impressoes_google += item.google.impressoes || 0;
                totais.cliques_google += item.google.cliques || 0;
            }
        });
        
        // Calcula totais combinados
        totais.investimento_total = totais.investimento_meta + totais.investimento_google;
        
        // Calcula métricas derivadas
        if (totais.leads_validos > 0) {
            totais.taxa_conversao = (totais.leads_ganhos / totais.leads_validos) * 100;
        } else {
            totais.taxa_conversao = 0;
        }
        
        if (totais.leads_criados > 0) {
            totais.custo_por_lead = totais.investimento_total / totais.leads_criados;
        } else {
            totais.custo_por_lead = 0;
        }
        
        if (totais.leads_ganhos > 0) {
            totais.custo_por_ganho = totais.investimento_total / totais.leads_ganhos;
        } else {
            totais.custo_por_ganho = 0;
        }
        
        if (totais.investimento_total > 0) {
            totais.roi = ((totais.receita - totais.investimento_total) / totais.investimento_total) * 100;
        } else {
            totais.roi = 0;
        }
        
        // CPC médio
        if (totais.cliques_meta > 0) {
            totais.cpc_meta = totais.investimento_meta / totais.cliques_meta;
        } else {
            totais.cpc_meta = 0;
        }
        
        if (totais.cliques_google > 0) {
            totais.cpc_google = totais.investimento_google / totais.cliques_google;
        } else {
            totais.cpc_google = 0;
        }
        
        return totais;
    },
    
    /**
     * Retorna o número da semana do ano
     * 
     * @param {Date} data - Data para calcular
     * @returns {number} Número da semana (1-53)
     */
    getNumeroSemana: function(data) {
        const d = new Date(Date.UTC(data.getFullYear(), data.getMonth(), data.getDate()));
        const diaDaSemana = d.getUTCDay() || 7;
        d.setUTCDate(d.getUTCDate() + 4 - diaDaSemana);
        const inicioAno = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        const semana = Math.ceil((((d - inicioAno) / 86400000) + 1) / 7);
        return semana;
    },
    
    /**
     * Retorna o nome do mês
     * 
     * @param {number} indice - Índice do mês (0-11)
     * @returns {string} Nome do mês
     */
    getNomeMes: function(indice) {
        const meses = [
            'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
            'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
        ];
        return meses[indice] || '';
    },
    
    /**
     * Debounce - Limita a frequência de execução de uma função
     * 
     * @param {Function} func - Função a ser executada
     * @param {number} wait - Tempo de espera em ms
     * @returns {Function} Função com debounce aplicado
     */
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};

// Exporta para uso global
window.GLNK = GLNK;
