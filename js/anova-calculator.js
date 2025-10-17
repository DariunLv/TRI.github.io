// ========================================
// ANOVA-CALCULATOR.JS - Cálculos ANOVA (CORREGIDO)
// ========================================

/**
 * Clase para cálculos de ANOVA
 */
class ANOVACalculator {
    constructor(data, designType = 'bifactorial') {
        this.data = data;
        this.designType = designType;
        this.results = null;

        console.log(`ANOVACalculator inicializado: ${data.length} observaciones, diseño ${designType}`);
    }

    /**
     * Calcula ANOVA completo
     */
    calculate(alpha = 0.05) {
        console.log(`Calculando ANOVA con α = ${alpha}...`);

        if (this.designType === 'bifactorial') {
            return this.calculateBifactorial(alpha);
        } else {
            return this.calculateTrifactorial(alpha);
        }
    }

    /**
     * ANOVA Bifactorial (A × B)
     */
    calculateBifactorial(alpha = 0.05) {
        console.log('Calculando ANOVA Bifactorial...');

        // Validar datos
        if (!this.data || this.data.length === 0) {
            throw new Error('No hay datos para analizar');
        }

        // Agrupar datos
        const allYields = this.data.map(d => d.yield);
        const grandMean = Statistics.mean(allYields);
        const N = this.data.length;

        console.log(`Media general: ${grandMean.toFixed(4)}, N = ${N}`);

        // Agrupar por factores
        const byFactorA = DataGrouper.groupBy(this.data, 'factorACode');
        const byFactorB = DataGrouper.groupBy(this.data, 'factorBCode');
        const byInteraction = DataGrouper.groupBy(this.data, ['factorACode', 'factorBCode']);

        const a = Object.keys(byFactorA).length;
        const b = Object.keys(byFactorB).length;

        console.log(`Niveles: Factor A = ${a}, Factor B = ${b}`);

        // Calcular medias por Factor A
        const meansA = {};
        Object.keys(byFactorA).forEach(key => {
            meansA[key] = Statistics.mean(byFactorA[key].map(d => d.yield));
        });

        // Calcular medias por Factor B
        const meansB = {};
        Object.keys(byFactorB).forEach(key => {
            meansB[key] = Statistics.mean(byFactorB[key].map(d => d.yield));
        });

        // Calcular medias por interacción A×B
        const meansAB = {};
        Object.keys(byInteraction).forEach(key => {
            meansAB[key] = Statistics.mean(byInteraction[key].map(d => d.yield));
        });

        // SST - Suma de cuadrados total
        const SST = allYields.reduce((sum, y) => sum + Math.pow(y - grandMean, 2), 0);

        // SSA - Suma de cuadrados Factor A
        let SSA = 0;
        Object.keys(byFactorA).forEach(key => {
            const nA = byFactorA[key].length;
            SSA += nA * Math.pow(meansA[key] - grandMean, 2);
        });

        // SSB - Suma de cuadrados Factor B
        let SSB = 0;
        Object.keys(byFactorB).forEach(key => {
            const nB = byFactorB[key].length;
            SSB += nB * Math.pow(meansB[key] - grandMean, 2);
        });

        // SSAB - Suma de cuadrados Interacción A×B
        let SSAB = 0;
        Object.keys(byInteraction).forEach(key => {
            const [codeA, codeB] = key.split('_');
            const nAB = byInteraction[key].length;
            const expectedMean = meansA[codeA] + meansB[codeB] - grandMean;
            SSAB += nAB * Math.pow(meansAB[key] - expectedMean, 2);
        });

        // SSE - Suma de cuadrados del error
        const SSE = SST - SSA - SSB - SSAB;

        // Grados de libertad
        const dfA = a - 1;
        const dfB = b - 1;
        const dfAB = (a - 1) * (b - 1);
        const dfE = N - a * b;
        const dfT = N - 1;

        console.log(`Grados de libertad: A=${dfA}, B=${dfB}, AB=${dfAB}, Error=${dfE}, Total=${dfT}`);

        // Cuadrados medios
        const MSA = SSA / dfA;
        const MSB = SSB / dfB;
        const MSAB = SSAB / dfAB;
        const MSE = SSE / dfE;

        // Estadísticos F
        const FA = MSA / MSE;
        const FB = MSB / MSE;
        const FAB = MSAB / MSE;

        // Valores críticos F (aproximados)
        const FCritA = this.getFCritical(dfA, dfE, alpha);
        const FCritB = this.getFCritical(dfB, dfE, alpha);
        const FCritAB = this.getFCritical(dfAB, dfE, alpha);

        // P-valores (aproximados)
        const pValueA = this.getPValue(FA, dfA, dfE);
        const pValueB = this.getPValue(FB, dfB, dfE);
        const pValueAB = this.getPValue(FAB, dfAB, dfE);

        console.log('ANOVA Bifactorial completado');

        // Resultados
        this.results = {
            type: 'bifactorial',
            grandMean: grandMean,
            N: N,
            alpha: alpha,
            factors: {
                A: { levels: a, name: 'Variedad' },
                B: { levels: b, name: 'Fertilizante' }
            },
            means: {
                factorA: meansA,
                factorB: meansB,
                interaction: meansAB
            },
            anovaTable: {
                factorA: {
                    SS: SSA,
                    df: dfA,
                    MS: MSA,
                    F: FA,
                    FCrit: FCritA,
                    pValue: pValueA,
                    significant: FA > FCritA
                },
                factorB: {
                    SS: SSB,
                    df: dfB,
                    MS: MSB,
                    F: FB,
                    FCrit: FCritB,
                    pValue: pValueB,
                    significant: FB > FCritB
                },
                interaction: {
                    SS: SSAB,
                    df: dfAB,
                    MS: MSAB,
                    F: FAB,
                    FCrit: FCritAB,
                    pValue: pValueAB,
                    significant: FAB > FCritAB
                },
                error: {
                    SS: SSE,
                    df: dfE,
                    MS: MSE
                },
                total: {
                    SS: SST,
                    df: dfT
                }
            },
            decisions: {
                factorA: FA > FCritA ? 'Rechazar H₀' : 'No rechazar H₀',
                factorB: FB > FCritB ? 'Rechazar H₀' : 'No rechazar H₀',
                interaction: FAB > FCritAB ? 'Rechazar H₀' : 'No rechazar H₀'
            },
            rSquared: (SSA + SSB + SSAB) / SST,
            rootMSE: Math.sqrt(MSE),
            cv: (Math.sqrt(MSE) / grandMean) * 100
        };

        return this.results;
    }

    /**
     * ANOVA Trifactorial (A × B × C) - CORREGIDO
     */
    calculateTrifactorial(alpha = 0.05) {
        console.log('Calculando ANOVA Trifactorial...');

        // Validar datos
        if (!this.data || this.data.length === 0) {
            throw new Error('No hay datos para analizar');
        }

        // Agrupar datos
        const allYields = this.data.map(d => d.yield);
        const grandMean = Statistics.mean(allYields);
        const N = this.data.length;

        console.log(`Media general: ${grandMean.toFixed(4)}, N = ${N}`);

        // Agrupar por factores
        const byFactorA = DataGrouper.groupBy(this.data, 'factorACode');
        const byFactorB = DataGrouper.groupBy(this.data, 'factorBCode');
        const byFactorC = DataGrouper.groupBy(this.data, 'factorCCode');
        const byAB = DataGrouper.groupBy(this.data, ['factorACode', 'factorBCode']);
        const byAC = DataGrouper.groupBy(this.data, ['factorACode', 'factorCCode']);
        const byBC = DataGrouper.groupBy(this.data, ['factorBCode', 'factorCCode']);
        const byABC = DataGrouper.groupBy(this.data, ['factorACode', 'factorBCode', 'factorCCode']);

        const a = Object.keys(byFactorA).length;
        const b = Object.keys(byFactorB).length;
        const c = Object.keys(byFactorC).length;

        console.log(`Niveles: Factor A = ${a}, Factor B = ${b}, Factor C = ${c}`);

        // Calcular medias
        const meansA = {};
        Object.keys(byFactorA).forEach(key => {
            meansA[key] = Statistics.mean(byFactorA[key].map(d => d.yield));
        });

        const meansB = {};
        Object.keys(byFactorB).forEach(key => {
            meansB[key] = Statistics.mean(byFactorB[key].map(d => d.yield));
        });

        const meansC = {};
        Object.keys(byFactorC).forEach(key => {
            meansC[key] = Statistics.mean(byFactorC[key].map(d => d.yield));
        });

        const meansAB = {};
        Object.keys(byAB).forEach(key => {
            meansAB[key] = Statistics.mean(byAB[key].map(d => d.yield));
        });

        const meansAC = {};
        Object.keys(byAC).forEach(key => {
            meansAC[key] = Statistics.mean(byAC[key].map(d => d.yield));
        });

        const meansBC = {};
        Object.keys(byBC).forEach(key => {
            meansBC[key] = Statistics.mean(byBC[key].map(d => d.yield));
        });

        const meansABC = {};
        Object.keys(byABC).forEach(key => {
            meansABC[key] = Statistics.mean(byABC[key].map(d => d.yield));
        });

        // SST - Suma de cuadrados total
        const SST = allYields.reduce((sum, y) => sum + Math.pow(y - grandMean, 2), 0);

        // SSA - Factor A
        let SSA = 0;
        Object.keys(byFactorA).forEach(key => {
            const nA = byFactorA[key].length;
            SSA += nA * Math.pow(meansA[key] - grandMean, 2);
        });

        // SSB - Factor B
        let SSB = 0;
        Object.keys(byFactorB).forEach(key => {
            const nB = byFactorB[key].length;
            SSB += nB * Math.pow(meansB[key] - grandMean, 2);
        });

        // SSC - Factor C
        let SSC = 0;
        Object.keys(byFactorC).forEach(key => {
            const nC = byFactorC[key].length;
            SSC += nC * Math.pow(meansC[key] - grandMean, 2);
        });

        // SSAB - Interacción A×B
        let SSAB = 0;
        Object.keys(byAB).forEach(key => {
            const [codeA, codeB] = key.split('_');
            const nAB = byAB[key].length;
            const expectedMean = meansA[codeA] + meansB[codeB] - grandMean;
            SSAB += nAB * Math.pow(meansAB[key] - expectedMean, 2);
        });

        // SSAC - Interacción A×C
        let SSAC = 0;
        Object.keys(byAC).forEach(key => {
            const [codeA, codeC] = key.split('_');
            const nAC = byAC[key].length;
            const expectedMean = meansA[codeA] + meansC[codeC] - grandMean;
            SSAC += nAC * Math.pow(meansAC[key] - expectedMean, 2);
        });

        // SSBC - Interacción B×C
        let SSBC = 0;
        Object.keys(byBC).forEach(key => {
            const [codeB, codeC] = key.split('_');
            const nBC = byBC[key].length;
            const expectedMean = meansB[codeB] + meansC[codeC] - grandMean;
            SSBC += nBC * Math.pow(meansBC[key] - expectedMean, 2);
        });

        // SSABC - Interacción triple A×B×C
        let SSABC = 0;
        Object.keys(byABC).forEach(key => {
            const [codeA, codeB, codeC] = key.split('_');
            const nABC = byABC[key].length;
            const expectedMean = meansAB[`${codeA}_${codeB}`] + meansAC[`${codeA}_${codeC}`] +
                meansBC[`${codeB}_${codeC}`] - meansA[codeA] - meansB[codeB] -
                meansC[codeC] + grandMean;
            SSABC += nABC * Math.pow(meansABC[key] - expectedMean, 2);
        });

        // SSE - Error
        const SSE = SST - SSA - SSB - SSC - SSAB - SSAC - SSBC - SSABC;

        // Grados de libertad
        const dfA = a - 1;
        const dfB = b - 1;
        const dfC = c - 1;
        const dfAB = (a - 1) * (b - 1);
        const dfAC = (a - 1) * (c - 1);
        const dfBC = (b - 1) * (c - 1);
        const dfABC = (a - 1) * (b - 1) * (c - 1);
        const dfE = N - a * b * c;
        const dfT = N - 1;

        console.log(`Grados de libertad: A=${dfA}, B=${dfB}, C=${dfC}, AB=${dfAB}, AC=${dfAC}, BC=${dfBC}, ABC=${dfABC}, Error=${dfE}`);

        // Cuadrados medios
        const MSA = SSA / dfA;
        const MSB = SSB / dfB;
        const MSC = SSC / dfC;
        const MSAB = SSAB / dfAB;
        const MSAC = SSAC / dfAC;
        const MSBC = SSBC / dfBC;
        const MSABC = SSABC / dfABC;
        const MSE = SSE / dfE;

        // Estadísticos F
        const FA = MSA / MSE;
        const FB = MSB / MSE;
        const FC = MSC / MSE;
        const FAB = MSAB / MSE;
        const FAC = MSAC / MSE;
        const FBC = MSBC / MSE;
        const FABC = MSABC / MSE;

        // Valores críticos F
        const FCritA = this.getFCritical(dfA, dfE, alpha);
        const FCritB = this.getFCritical(dfB, dfE, alpha);
        const FCritC = this.getFCritical(dfC, dfE, alpha);
        const FCritAB = this.getFCritical(dfAB, dfE, alpha);
        const FCritAC = this.getFCritical(dfAC, dfE, alpha);
        const FCritBC = this.getFCritical(dfBC, dfE, alpha);
        const FCritABC = this.getFCritical(dfABC, dfE, alpha);

        // P-valores
        const pValueA = this.getPValue(FA, dfA, dfE);
        const pValueB = this.getPValue(FB, dfB, dfE);
        const pValueC = this.getPValue(FC, dfC, dfE);
        const pValueAB = this.getPValue(FAB, dfAB, dfE);
        const pValueAC = this.getPValue(FAC, dfAC, dfE);
        const pValueBC = this.getPValue(FBC, dfBC, dfE);
        const pValueABC = this.getPValue(FABC, dfABC, dfE);

        console.log('ANOVA Trifactorial completado');

        // Resultados - CORREGIDO: Agregada propiedad 'interaction' para compatibilidad
        this.results = {
            type: 'trifactorial',
            grandMean: grandMean,
            N: N,
            alpha: alpha,
            factors: {
                A: { levels: a, name: 'Variedad' },
                B: { levels: b, name: 'Fertilizante' },
                C: { levels: c, name: 'Altitud' }
            },
            means: {
                factorA: meansA,
                factorB: meansB,
                factorC: meansC,
                interactionAB: meansAB,
                interactionAC: meansAC,
                interactionBC: meansBC,
                interactionABC: meansABC,
                // Agregar también para compatibilidad con código que busca 'interaction'
                interaction: meansABC
            },
            anovaTable: {
                factorA: {
                    SS: SSA, df: dfA, MS: MSA, F: FA, FCrit: FCritA,
                    pValue: pValueA, significant: FA > FCritA
                },
                factorB: {
                    SS: SSB, df: dfB, MS: MSB, F: FB, FCrit: FCritB,
                    pValue: pValueB, significant: FB > FCritB
                },
                factorC: {
                    SS: SSC, df: dfC, MS: MSC, F: FC, FCrit: FCritC,
                    pValue: pValueC, significant: FC > FCritC
                },
                interactionAB: {
                    SS: SSAB, df: dfAB, MS: MSAB, F: FAB, FCrit: FCritAB,
                    pValue: pValueAB, significant: FAB > FCritAB
                },
                interactionAC: {
                    SS: SSAC, df: dfAC, MS: MSAC, F: FAC, FCrit: FCritAC,
                    pValue: pValueAC, significant: FAC > FCritAC
                },
                interactionBC: {
                    SS: SSBC, df: dfBC, MS: MSBC, F: FBC, FCrit: FCritBC,
                    pValue: pValueBC, significant: FBC > FCritBC
                },
                interactionABC: {
                    SS: SSABC, df: dfABC, MS: MSABC, F: FABC, FCrit: FCritABC,
                    pValue: pValueABC, significant: FABC > FCritABC
                },
                // *** CORRECCIÓN: Agregar propiedad 'interaction' apuntando a interacción triple ***
                interaction: {
                    SS: SSABC, df: dfABC, MS: MSABC, F: FABC, FCrit: FCritABC,
                    pValue: pValueABC, significant: FABC > FCritABC
                },
                error: {
                    SS: SSE, df: dfE, MS: MSE
                },
                total: {
                    SS: SST, df: dfT
                }
            },
            decisions: {
                factorA: FA > FCritA ? 'Rechazar H₀' : 'No rechazar H₀',
                factorB: FB > FCritB ? 'Rechazar H₀' : 'No rechazar H₀',
                factorC: FC > FCritC ? 'Rechazar H₀' : 'No rechazar H₀',
                interactionAB: FAB > FCritAB ? 'Rechazar H₀' : 'No rechazar H₀',
                interactionAC: FAC > FCritAC ? 'Rechazar H₀' : 'No rechazar H₀',
                interactionBC: FBC > FCritBC ? 'Rechazar H₀' : 'No rechazar H₀',
                interactionABC: FABC > FCritABC ? 'Rechazar H₀' : 'No rechazar H₀',
                // Agregar también 'interaction' para compatibilidad
                interaction: FABC > FCritABC ? 'Rechazar H₀' : 'No rechazar H₀'
            },
            rSquared: (SSA + SSB + SSC + SSAB + SSAC + SSBC + SSABC) / SST,
            rootMSE: Math.sqrt(MSE),
            cv: (Math.sqrt(MSE) / grandMean) * 100
        };

        return this.results;
    }

    /**
     * Obtiene valor crítico F (aproximado)
     */
    getFCritical(df1, df2, alpha = 0.05) {
        // Tabla F simplificada para α = 0.05
        const fTable = {
            1: { 10: 4.96, 15: 4.54, 20: 4.35, 30: 4.17, 40: 4.08, 60: 4.00, 120: 3.92 },
            2: { 10: 4.10, 15: 3.68, 20: 3.49, 30: 3.32, 40: 3.23, 60: 3.15, 120: 3.07 },
            3: { 10: 3.71, 15: 3.29, 20: 3.10, 30: 2.92, 40: 2.84, 60: 2.76, 120: 2.68 },
            4: { 10: 3.48, 15: 3.06, 20: 2.87, 30: 2.69, 40: 2.61, 60: 2.53, 120: 2.45 },
            5: { 10: 3.33, 15: 2.90, 20: 2.71, 30: 2.53, 40: 2.45, 60: 2.37, 120: 2.29 },
            6: { 10: 3.22, 15: 2.79, 20: 2.60, 30: 2.42, 40: 2.34, 60: 2.25, 120: 2.17 },
            7: { 10: 3.14, 15: 2.71, 20: 2.51, 30: 2.33, 40: 2.25, 60: 2.17, 120: 2.09 },
            8: { 10: 3.07, 15: 2.64, 20: 2.45, 30: 2.27, 40: 2.18, 60: 2.10, 120: 2.02 },
            9: { 10: 3.02, 15: 2.59, 20: 2.39, 30: 2.21, 40: 2.12, 60: 2.04, 120: 1.96 },
            10: { 10: 2.98, 15: 2.54, 20: 2.35, 30: 2.16, 40: 2.08, 60: 1.99, 120: 1.91 },
            12: { 10: 2.91, 15: 2.48, 20: 2.28, 30: 2.09, 40: 2.00, 60: 1.92, 120: 1.83 },
            15: { 10: 2.85, 15: 2.40, 20: 2.20, 30: 2.01, 40: 1.92, 60: 1.84, 120: 1.75 },
            20: { 10: 2.77, 15: 2.33, 20: 2.12, 30: 1.93, 40: 1.84, 60: 1.75, 120: 1.66 }
        };

        // Buscar valores más cercanos
        const df1Keys = Object.keys(fTable).map(Number).sort((a, b) => a - b);
        const df1Closest = df1Keys.reduce((prev, curr) =>
            Math.abs(curr - df1) < Math.abs(prev - df1) ? curr : prev
        );

        if (!fTable[df1Closest]) return 3.0; // Valor por defecto

        const df2Options = [10, 15, 20, 30, 40, 60, 120];
        const df2Closest = df2Options.reduce((prev, curr) =>
            Math.abs(curr - df2) < Math.abs(prev - df2) ? curr : prev
        );

        return fTable[df1Closest][df2Closest] || 3.0;
    }

    /**
     * Calcula p-valor aproximado
     */
    getPValue(fStat, df1, df2) {
        const fCrit05 = this.getFCritical(df1, df2, 0.05);
        const fCrit01 = fCrit05 * 1.5; // Aproximación para α = 0.01

        if (fStat < fCrit05) {
            return 0.10; // p > 0.05
        } else if (fStat < fCrit01) {
            return 0.03; // 0.01 < p < 0.05
        } else {
            return 0.001; // p < 0.01
        }
    }
}

// Exponer clase globalmente
window.ANOVACalculator = ANOVACalculator;

console.log('anova-calculator.js cargado correctamente');