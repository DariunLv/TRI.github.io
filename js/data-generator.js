// ========================================
// DATA-GENERATOR.JS - Generación de Datos
// ========================================

/**
 * Configuración de datos para la región de Puno
 */
const DataConfig = {
    // Factores para diseño bifactorial
    bifactorial: {
        factorA: {
            name: 'Variedad de Quinua',
            levels: ['Blanca de Juli', 'Pasankalla', 'Kancolla', 'Salcedo INIA'],
            codes: ['V1', 'V2', 'V3', 'V4']
        },
        factorB: {
            name: 'Tipo de Fertilizante',
            levels: ['Orgánico', 'Químico', 'Mixto'],
            codes: ['F1', 'F2', 'F3']
        }
    },

    // Factores para diseño trifactorial
    trifactorial: {
        factorA: {
            name: 'Variedad de Quinua',
            levels: ['Blanca de Juli', 'Pasankalla', 'Kancolla'],
            codes: ['V1', 'V2', 'V3']
        },
        factorB: {
            name: 'Tipo de Fertilizante',
            levels: ['Orgánico', 'Químico'],
            codes: ['F1', 'F2']
        },
        factorC: {
            name: 'Altitud (msnm)',
            levels: ['3800-3900', '3900-4000', '4000-4100'],
            codes: ['A1', 'A2', 'A3']
        }
    },

    // Rangos de rendimiento (TM/ha) según condiciones
    yieldRanges: {
        base: { min: 1.8, max: 3.5 },
        'V1': { bonus: 0.3 }, // Blanca de Juli - mejor rendimiento
        'V2': { bonus: 0.1 }, // Pasankalla - moderado
        'V3': { bonus: 0.2 }, // Kancolla - bueno
        'V4': { bonus: 0.0 }, // Salcedo - base
        'F1': { bonus: 0.0 }, // Orgánico - base
        'F2': { bonus: 0.4 }, // Químico - mayor rendimiento
        'F3': { bonus: 0.2 }, // Mixto - intermedio
        'A1': { bonus: 0.1 }, // Altitud baja - bueno
        'A2': { bonus: 0.2 }, // Altitud media - mejor
        'A3': { bonus: 0.0 }  // Altitud alta - base
    }
};

/**
 * Clase principal para generación de datos
 */
class DataGenerator {
    constructor(modelType, designType = 'bifactorial') {
        this.modelType = modelType; // 3, 4, 5, 6
        this.designType = designType; // 'bifactorial' o 'trifactorial'
        this.data = [];
        this.config = DataConfig[designType];

        console.log(`DataGenerator inicializado: Modelo ${modelType}, Diseño ${designType}`);
    }

    /**
     * Genera datos según el modelo seleccionado
     */
    generate() {
        console.log(`Generando datos para Modelo ${this.modelType}...`);

        switch (this.modelType) {
            case 3:
                return this.generateModel3();
            case 4:
                return this.generateModel4();
            case 5:
                return this.generateModel5();
            case 6:
                return this.generateModel6();
            default:
                throw new Error(`Modelo ${this.modelType} no válido. Use 3, 4, 5 o 6.`);
        }
    }

    /**
     * Modelo 3: Balanceado con submuestreo balanceado
     */
    generateModel3() {
        console.log('Generando Modelo 3: Balanceado completo');
        const data = [];
        const repetitions = 5; // n constante
        const subsamples = 4;  // m constante

        if (this.designType === 'bifactorial') {
            this.config.factorA.levels.forEach((varietyLevel, i) => {
                this.config.factorB.levels.forEach((fertLevel, j) => {
                    for (let rep = 1; rep <= repetitions; rep++) {
                        for (let sub = 1; sub <= subsamples; sub++) {
                            data.push({
                                id: data.length + 1,
                                treatment: `${this.config.factorA.codes[i]}${this.config.factorB.codes[j]}`,
                                factorA: varietyLevel,
                                factorACode: this.config.factorA.codes[i],
                                factorB: fertLevel,
                                factorBCode: this.config.factorB.codes[j],
                                repetition: rep,
                                subsample: sub,
                                yield: this.calculateYield([
                                    this.config.factorA.codes[i],
                                    this.config.factorB.codes[j]
                                ])
                            });
                        }
                    }
                });
            });
        } else {
            // Trifactorial
            this.config.factorA.levels.forEach((varietyLevel, i) => {
                this.config.factorB.levels.forEach((fertLevel, j) => {
                    this.config.factorC.levels.forEach((altLevel, k) => {
                        for (let rep = 1; rep <= repetitions; rep++) {
                            for (let sub = 1; sub <= subsamples; sub++) {
                                data.push({
                                    id: data.length + 1,
                                    treatment: `${this.config.factorA.codes[i]}${this.config.factorB.codes[j]}${this.config.factorC.codes[k]}`,
                                    factorA: varietyLevel,
                                    factorACode: this.config.factorA.codes[i],
                                    factorB: fertLevel,
                                    factorBCode: this.config.factorB.codes[j],
                                    factorC: altLevel,
                                    factorCCode: this.config.factorC.codes[k],
                                    repetition: rep,
                                    subsample: sub,
                                    yield: this.calculateYield([
                                        this.config.factorA.codes[i],
                                        this.config.factorB.codes[j],
                                        this.config.factorC.codes[k]
                                    ])
                                });
                            }
                        }
                    });
                });
            });
        }

        this.data = data;
        console.log(`Modelo 3 generado: ${data.length} observaciones`);
        return data;
    }

    /**
     * Modelo 4: Balanceado con submuestreo NO balanceado
     */
    generateModel4() {
        console.log('Generando Modelo 4: Balanceado con submuestreo no balanceado');
        const data = [];
        const repetitions = 5; // n constante
        const subsamplesOptions = [3, 4, 5, 4, 3]; // m varía por repetición

        if (this.designType === 'bifactorial') {
            this.config.factorA.levels.forEach((varietyLevel, i) => {
                this.config.factorB.levels.forEach((fertLevel, j) => {
                    for (let rep = 1; rep <= repetitions; rep++) {
                        const currentSubsamples = subsamplesOptions[(rep - 1) % subsamplesOptions.length];
                        for (let sub = 1; sub <= currentSubsamples; sub++) {
                            data.push({
                                id: data.length + 1,
                                treatment: `${this.config.factorA.codes[i]}${this.config.factorB.codes[j]}`,
                                factorA: varietyLevel,
                                factorACode: this.config.factorA.codes[i],
                                factorB: fertLevel,
                                factorBCode: this.config.factorB.codes[j],
                                repetition: rep,
                                subsample: sub,
                                yield: this.calculateYield([
                                    this.config.factorA.codes[i],
                                    this.config.factorB.codes[j]
                                ])
                            });
                        }
                    }
                });
            });
        } else {
            // Trifactorial
            this.config.factorA.levels.forEach((varietyLevel, i) => {
                this.config.factorB.levels.forEach((fertLevel, j) => {
                    this.config.factorC.levels.forEach((altLevel, k) => {
                        for (let rep = 1; rep <= repetitions; rep++) {
                            const currentSubsamples = subsamplesOptions[(rep - 1) % subsamplesOptions.length];
                            for (let sub = 1; sub <= currentSubsamples; sub++) {
                                data.push({
                                    id: data.length + 1,
                                    treatment: `${this.config.factorA.codes[i]}${this.config.factorB.codes[j]}${this.config.factorC.codes[k]}`,
                                    factorA: varietyLevel,
                                    factorACode: this.config.factorA.codes[i],
                                    factorB: fertLevel,
                                    factorBCode: this.config.factorB.codes[j],
                                    factorC: altLevel,
                                    factorCCode: this.config.factorC.codes[k],
                                    repetition: rep,
                                    subsample: sub,
                                    yield: this.calculateYield([
                                        this.config.factorA.codes[i],
                                        this.config.factorB.codes[j],
                                        this.config.factorC.codes[k]
                                    ])
                                });
                            }
                        }
                    });
                });
            });
        }

        this.data = data;
        console.log(`Modelo 4 generado: ${data.length} observaciones`);
        return data;
    }

    /**
     * Modelo 5: NO balanceado con submuestreo balanceado
     */
    generateModel5() {
        console.log('Generando Modelo 5: No balanceado con submuestreo balanceado');
        const data = [];
        const repetitionsOptions = [4, 5, 6, 5, 4, 6]; // n varía por tratamiento
        const subsamples = 4; // m constante

        if (this.designType === 'bifactorial') {
            let treatmentIndex = 0;
            this.config.factorA.levels.forEach((varietyLevel, i) => {
                this.config.factorB.levels.forEach((fertLevel, j) => {
                    const currentReps = repetitionsOptions[treatmentIndex % repetitionsOptions.length];
                    for (let rep = 1; rep <= currentReps; rep++) {
                        for (let sub = 1; sub <= subsamples; sub++) {
                            data.push({
                                id: data.length + 1,
                                treatment: `${this.config.factorA.codes[i]}${this.config.factorB.codes[j]}`,
                                factorA: varietyLevel,
                                factorACode: this.config.factorA.codes[i],
                                factorB: fertLevel,
                                factorBCode: this.config.factorB.codes[j],
                                repetition: rep,
                                subsample: sub,
                                yield: this.calculateYield([
                                    this.config.factorA.codes[i],
                                    this.config.factorB.codes[j]
                                ])
                            });
                        }
                    }
                    treatmentIndex++;
                });
            });
        } else {
            // Trifactorial
            let treatmentIndex = 0;
            this.config.factorA.levels.forEach((varietyLevel, i) => {
                this.config.factorB.levels.forEach((fertLevel, j) => {
                    this.config.factorC.levels.forEach((altLevel, k) => {
                        const currentReps = repetitionsOptions[treatmentIndex % repetitionsOptions.length];
                        for (let rep = 1; rep <= currentReps; rep++) {
                            for (let sub = 1; sub <= subsamples; sub++) {
                                data.push({
                                    id: data.length + 1,
                                    treatment: `${this.config.factorA.codes[i]}${this.config.factorB.codes[j]}${this.config.factorC.codes[k]}`,
                                    factorA: varietyLevel,
                                    factorACode: this.config.factorA.codes[i],
                                    factorB: fertLevel,
                                    factorBCode: this.config.factorB.codes[j],
                                    factorC: altLevel,
                                    factorCCode: this.config.factorC.codes[k],
                                    repetition: rep,
                                    subsample: sub,
                                    yield: this.calculateYield([
                                        this.config.factorA.codes[i],
                                        this.config.factorB.codes[j],
                                        this.config.factorC.codes[k]
                                    ])
                                });
                            }
                        }
                        treatmentIndex++;
                    });
                });
            });
        }

        this.data = data;
        console.log(`Modelo 5 generado: ${data.length} observaciones`);
        return data;
    }

    /**
     * Modelo 6: NO balanceado con submuestreo NO balanceado
     */
    generateModel6() {
        console.log('Generando Modelo 6: No balanceado completo');
        const data = [];
        const repetitionsOptions = [3, 5, 4, 6, 4, 5]; // n varía
        const subsamplesOptions = [3, 4, 5, 4, 3];  // m varía

        if (this.designType === 'bifactorial') {
            let treatmentIndex = 0;
            this.config.factorA.levels.forEach((varietyLevel, i) => {
                this.config.factorB.levels.forEach((fertLevel, j) => {
                    const currentReps = repetitionsOptions[treatmentIndex % repetitionsOptions.length];
                    for (let rep = 1; rep <= currentReps; rep++) {
                        const currentSubsamples = subsamplesOptions[(rep - 1) % subsamplesOptions.length];
                        for (let sub = 1; sub <= currentSubsamples; sub++) {
                            data.push({
                                id: data.length + 1,
                                treatment: `${this.config.factorA.codes[i]}${this.config.factorB.codes[j]}`,
                                factorA: varietyLevel,
                                factorACode: this.config.factorA.codes[i],
                                factorB: fertLevel,
                                factorBCode: this.config.factorB.codes[j],
                                repetition: rep,
                                subsample: sub,
                                yield: this.calculateYield([
                                    this.config.factorA.codes[i],
                                    this.config.factorB.codes[j]
                                ])
                            });
                        }
                    }
                    treatmentIndex++;
                });
            });
        } else {
            // Trifactorial
            let treatmentIndex = 0;
            this.config.factorA.levels.forEach((varietyLevel, i) => {
                this.config.factorB.levels.forEach((fertLevel, j) => {
                    this.config.factorC.levels.forEach((altLevel, k) => {
                        const currentReps = repetitionsOptions[treatmentIndex % repetitionsOptions.length];
                        for (let rep = 1; rep <= currentReps; rep++) {
                            const currentSubsamples = subsamplesOptions[(rep - 1) % subsamplesOptions.length];
                            for (let sub = 1; sub <= currentSubsamples; sub++) {
                                data.push({
                                    id: data.length + 1,
                                    treatment: `${this.config.factorA.codes[i]}${this.config.factorB.codes[j]}${this.config.factorC.codes[k]}`,
                                    factorA: varietyLevel,
                                    factorACode: this.config.factorA.codes[i],
                                    factorB: fertLevel,
                                    factorBCode: this.config.factorB.codes[j],
                                    factorC: altLevel,
                                    factorCCode: this.config.factorC.codes[k],
                                    repetition: rep,
                                    subsample: sub,
                                    yield: this.calculateYield([
                                        this.config.factorA.codes[i],
                                        this.config.factorB.codes[j],
                                        this.config.factorC.codes[k]
                                    ])
                                });
                            }
                        }
                        treatmentIndex++;
                    });
                });
            });
        }

        this.data = data;
        console.log(`Modelo 6 generado: ${data.length} observaciones`);
        return data;
    }

    /**
     * Calcula el rendimiento basado en factores
     */
    calculateYield(factors) {
        const base = DataConfig.yieldRanges.base;
        let yieldValue = base.min + Math.random() * (base.max - base.min);

        // Agregar bonificaciones por factores
        factors.forEach(factor => {
            if (DataConfig.yieldRanges[factor]) {
                yieldValue += DataConfig.yieldRanges[factor].bonus;
            }
        });

        // Agregar variabilidad aleatoria
        const noise = (Math.random() - 0.5) * 0.3;
        yieldValue += noise;

        // Asegurar que esté en rango realista
        yieldValue = Math.max(1.5, Math.min(4.5, yieldValue));

        return parseFloat(yieldValue.toFixed(3));
    }

    /**
     * Obtiene resumen de datos
     */
    getSummary() {
        const treatments = [...new Set(this.data.map(d => d.treatment))];
        const factors = this.designType === 'bifactorial' ? 2 : 3;

        return {
            totalObservations: this.data.length,
            totalTreatments: treatments.length,
            factors: factors,
            modelType: this.modelType,
            designType: this.designType,
            treatments: treatments
        };
    }
}

/**
 * Función auxiliar para exportar datos a CSV
 */
function exportToCSV(data, filename = 'datos_quinua_puno.csv') {
    if (!data || data.length === 0) {
        console.error('No hay datos para exportar');
        return;
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(h => {
            const value = row[h];
            // Si el valor contiene comas, encerrarlo entre comillas
            return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
        }).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    console.log(`CSV exportado: ${filename}`);
}

/**
 * Función auxiliar para exportar datos a Excel
 */
function exportToExcel(data, filename = 'datos_quinua_puno.xlsx') {
    if (!data || data.length === 0) {
        console.error('No hay datos para exportar');
        return;
    }

    // Verificar si XLSX está disponible
    if (typeof XLSX === 'undefined') {
        console.error('Librería XLSX no está cargada');
        alert('Error: No se puede exportar a Excel. Librería no disponible.');
        return;
    }

    try {
        // Crear workbook
        const wb = XLSX.utils.book_new();

        // Convertir datos a worksheet
        const ws = XLSX.utils.json_to_sheet(data);

        // Agregar worksheet al workbook
        XLSX.utils.book_append_sheet(wb, ws, 'Datos Quinua');

        // Generar archivo
        XLSX.writeFile(wb, filename);

        console.log(`Excel exportado: ${filename}`);
    } catch (error) {
        console.error('Error exportando a Excel:', error);
        alert('Error al exportar a Excel: ' + error.message);
    }
}

// Exponer funciones globalmente
window.DataGenerator = DataGenerator;
window.DataConfig = DataConfig;
window.exportToCSV = exportToCSV;
window.exportToExcel = exportToExcel;

console.log('data-generator.js cargado correctamente');