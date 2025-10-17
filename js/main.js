// ========================================
// MAIN.JS - Lógica Principal (CORREGIDO)
// ========================================

// Variables globales
let currentData = null;
let currentANOVA = null;
let selectedModel = null;
let designType = 'bifactorial'; // Por defecto bifactorial

/**
 * Inicialización al cargar el documento
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('Dashboard DCA inicializado');

    // Inicializar tooltips de Bootstrap si existen
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl));

    // Mostrar mensaje inicial
    displayInitialMessage();

    // Agregar selector de diseño
    addDesignTypeSelector();

    // Inicializar comparación de modelos
    setTimeout(compareModels, 500);
});

/**
 * Agrega selector de tipo de diseño
 */
function addDesignTypeSelector() {
    const modelsSection = document.querySelector('.models-section .section-header');
    if (!modelsSection) return;

    const selectorHTML = `
        <div class="design-type-selector mt-4" data-aos="fade-up">
            <div class="row justify-content-center">
                <div class="col-md-8">
                    <div class="selector-card">
                        <h5 class="text-center mb-3">
                            <i class="fas fa-layer-group me-2"></i>Tipo de Diseño Factorial
                        </h5>
                        <div class="btn-group w-100" role="group">
                            <input type="radio" class="btn-check" name="designType" id="designBifactorial" value="bifactorial" checked>
                            
                            <input type="radio" class="btn-check" name="designType" id="designTrifactorial" value="trifactorial">
                            <label class="btn btn-outline-primary btn-lg" for="designTrifactorial">
                                <i class="fas fa-cube d-block mb-2" style="font-size: 2rem;"></i>
                                <strong>Trifactorial</strong>
                                <small class="d-block">3 Factores (A × B × C)</small>
                            </label>
                        </div>
                        <p class="text-center text-muted mt-3 mb-0">
                            <i class="fas fa-info-circle me-1"></i>
                            Selecciona el tipo de diseño antes de elegir el modelo
                        </p>
                    </div>
                </div>
            </div>
        </div>
    `;

    modelsSection.insertAdjacentHTML('afterend', selectorHTML);

    // Agregar event listeners
    document.querySelectorAll('input[name="designType"]').forEach(input => {
        input.addEventListener('change', (e) => {
            designType = e.target.value;
            console.log('Diseño cambiado a:', designType);

            // Resetear modelo seleccionado
            if (selectedModel) {
                document.querySelectorAll('.model-card').forEach(card => {
                    card.classList.remove('selected');
                });
                selectedModel = null;
                document.getElementById('model-formulas-section')?.classList.add('d-none');
            }

            Swal.fire({
                title: `Diseño ${designType === 'bifactorial' ? 'Bifactorial' : 'Trifactorial'} Seleccionado`,
                text: 'Ahora selecciona un modelo para continuar',
                icon: 'info',
                timer: 2000,
                showConfirmButton: false,
                toast: true,
                position: 'top-end'
            });
        });
    });
}

/**
 * Muestra mensaje inicial
 */
function displayInitialMessage() {
    const dataTableWrapper = document.getElementById('data-table-wrapper');
    if (dataTableWrapper) {
        dataTableWrapper.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-hand-pointer fa-4x text-muted mb-3"></i>
                <h4 class="text-muted">Selecciona un modelo para comenzar</h4>
                <p class="text-secondary">Los datos se generarán automáticamente según el modelo elegido</p>
            </div>
        `;
    }
}

/**
 * Selecciona un modelo - CORREGIDO
 */
function selectModel(modelNumber) {
    // Remover selección previa
    document.querySelectorAll('.model-card').forEach(card => {
        card.classList.remove('selected');
    });

    // Seleccionar nuevo modelo
    const selectedCard = document.getElementById(`model-${modelNumber}`);
    if (selectedCard) {
        selectedCard.classList.add('selected');
    }

    // Actualizar modelo seleccionado globalmente
    selectedModel = modelNumber;
    window.selectedModel = modelNumber;

    // Mostrar formulación del modelo - PRIMERO
    displayModelFormulas(modelNumber);

    // Mostrar sección de fórmulas
    const formulasSection = document.getElementById('model-formulas-section');
    if (formulasSection) {
        formulasSection.classList.remove('d-none');

        // Scroll suave a las fórmulas
        setTimeout(() => {
            formulasSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 300);
    }

    // Mostrar notificación
    Swal.fire({
        title: `Modelo ${modelNumber} Seleccionado`,
        html: `
            <p>Revisa las fórmulas y el desarrollo matemático del modelo.</p>
            <p class="mb-0"><strong>Cuando estés listo, haz clic en "Generar Datos"</strong></p>
        `,
        icon: 'success',
        confirmButtonText: 'Generar Datos Ahora',
        showCancelButton: true,
        cancelButtonText: 'Ver Fórmulas Primero'
    }).then((result) => {
        if (result.isConfirmed) {
            generateNewData();
        }
    });
}

/**
 * Genera nuevos datos según el modelo seleccionado - CORREGIDO
 */
function generateNewData() {
    if (!selectedModel) {
        Swal.fire({
            title: 'Selecciona un Modelo',
            text: 'Primero debes seleccionar un modelo (3, 4, 5 o 6)',
            icon: 'warning',
            confirmButtonText: 'Entendido'
        });
        return;
    }

    // Mostrar loader
    Swal.fire({
        title: 'Generando Datos...',
        html: `
            <div class="mb-3">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Cargando...</span>
                </div>
            </div>
            <p>Generando ${designType === 'bifactorial' ? 'diseño bifactorial' : 'diseño trifactorial'}</p>
            <p class="text-muted">Modelo ${selectedModel}</p>
        `,
        allowOutsideClick: false,
        showConfirmButton: false
    });

    // Simular delay para mostrar animación
    setTimeout(() => {
        try {
            // Generar datos
            const generator = new DataGenerator(selectedModel, designType);
            currentData = generator.generate();
            window.currentData = currentData;

            console.log('Datos generados:', currentData.length, 'observaciones');

            // Mostrar resumen
            const summary = generator.getSummary();
            console.log('Resumen:', summary);

            // Actualizar interfaz
            updateDataInfo(summary);
            displayDataTable(currentData);
            displayFactors(summary);
            calculateDescriptiveStats(currentData);

            // Realizar ANOVA
            performANOVA();

            // Generar gráficos
            chartManager.init(currentData, currentANOVA);
            chartManager.updateAll();

            // Cerrar loader
            Swal.close();

            // Mostrar éxito
            Swal.fire({
                title: '¡Datos Generados Exitosamente!',
                html: `
                    <div class="text-start">
                        <p><strong><i class="fas fa-database me-2"></i>Total de observaciones:</strong> ${summary.totalObservations}</p>
                        <p><strong><i class="fas fa-layer-group me-2"></i>Tratamientos:</strong> ${summary.totalTreatments}</p>
                        <p><strong><i class="fas fa-project-diagram me-2"></i>Factores:</strong> ${summary.factors}</p>
                        <p><strong><i class="fas fa-chart-line me-2"></i>Diseño:</strong> ${summary.designType === 'bifactorial' ? 'Bifactorial (A × B)' : 'Trifactorial (A × B × C)'}</p>
                    </div>
                    <div class="alert alert-info mt-3 mb-0">
                        <i class="fas fa-arrow-down me-2"></i>Desplázate hacia abajo para ver los datos y análisis
                    </div>
                `,
                icon: 'success',
                confirmButtonText: 'Ver Datos',
                showCancelButton: true,
                cancelButtonText: 'Cerrar'
            }).then((result) => {
                if (result.isConfirmed) {
                    scrollToSection('data');
                }
            });

        } catch (error) {
            console.error('Error generando datos:', error);
            Swal.fire({
                title: 'Error',
                text: 'Hubo un error al generar los datos: ' + error.message,
                icon: 'error',
                confirmButtonText: 'Intentar de nuevo'
            });
        }
    }, 1500);
}

/**
 * Actualiza la información de datos en cards - CORREGIDO
 */
function updateDataInfo(summary) {
    const obsEl = document.getElementById('total-observations');
    const treatEl = document.getElementById('total-treatments');
    const factorsEl = document.getElementById('total-factors');
    const designEl = document.getElementById('design-type');

    if (obsEl) obsEl.textContent = summary.totalObservations;
    if (treatEl) treatEl.textContent = summary.totalTreatments;
    if (factorsEl) factorsEl.textContent = summary.factors;
    if (designEl) designEl.textContent = summary.designType === 'bifactorial' ? 'Bifactorial' : 'Trifactorial';

    // Animar los números
    [obsEl, treatEl, factorsEl].forEach(el => {
        if (el) {
            el.classList.add('animate__animated', 'animate__flipInX');
            setTimeout(() => {
                el.classList.remove('animate__animated', 'animate__flipInX');
            }, 1000);
        }
    });
}

/**
 * Muestra la tabla de datos - MEJORADO
 */
function displayDataTable(data, viewType = 'full') {
    const wrapper = document.getElementById('data-table-wrapper');
    if (!wrapper || !data || data.length === 0) {
        console.error('No hay datos para mostrar');
        if (wrapper) {
            wrapper.innerHTML = `
                <div class="alert alert-warning">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    No se pudieron cargar los datos. Por favor, intenta generar nuevos datos.
                </div>
            `;
        }
        return;
    }

    console.log('Mostrando tabla con', data.length, 'filas');

    let headers = ['ID', 'Tratamiento', 'Factor A', 'Factor B'];
    if (data[0].factorC) {
        headers.push('Factor C');
    }
    headers.push('Repetición', 'Submuestra', 'Rendimiento (TM/ha)');

    let tableHTML = `
        <div class="table-responsive">
            <table class="table table-hover table-striped">
                <thead class="table-primary">
                    <tr>
                        ${headers.map(h => `<th>${h}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
    `;




    const displayData = viewType === 'summary' ? data.slice(0, 30) : data;

    displayData.forEach((row, index) => {
        let rowHTML = `
            <tr class="animate__animated animate__fadeIn" style="animation-delay: ${Math.min(index * 0.01, 1)}s">
                <td><span class="badge bg-secondary">${row.id}</span></td>
                <td><span class="badge bg-primary">${row.treatment}</span></td>
                <td><strong>${row.factorA}</strong></td>
                <td>${row.factorB}</td>
        `;

        if (row.factorC) {
            rowHTML += `<td>${row.factorC}</td>`;
        }

        rowHTML += `
                <td><span class="badge bg-info">${row.repetition}</span></td>
                <td><span class="badge bg-warning text-dark">${row.subsample}</span></td>
                <td><strong class="text-success">${row.yield.toFixed(3)}</strong></td>
            </tr>
        `;

        tableHTML += rowHTML;
    });

    tableHTML += `
                </tbody>
            </table>
        </div>
    `;

    if (viewType === 'summary' && data.length > 30) {
        tableHTML += `
            <div class="text-center mt-3">
                <p class="text-muted">Mostrando 30 de ${data.length} observaciones</p>
                <button class="btn btn-outline-primary" onclick="displayDataTable(window.currentData, 'full')">
                    <i class="fas fa-eye me-2"></i>Ver Todas las Observaciones
                </button>
            </div>
        `;
    }

    wrapper.innerHTML = tableHTML;
}

/**
 * Muestra los factores del experimento - MEJORADO
 */
function displayFactors(summary) {
    const factorsDisplay = document.getElementById('factors-display');
    if (!factorsDisplay) return;

    const config = DataConfig[summary.designType];
    if (!config) {
        console.error('Configuración no encontrada para:', summary.designType);
        return;
    }

    let html = '';

    // Factor A
    html += `
        <div class="col-lg-${summary.designType === 'trifactorial' ? '4' : '6'}">
            <div class="factor-card animate__animated animate__fadeInLeft">
                <div class="factor-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                    <i class="fas fa-seedling"></i>
                </div>
                <h5>Factor A: ${config.factorA.name}</h5>
                <div class="factor-divider"></div>
                <ul class="factor-levels">
                    ${config.factorA.levels.map((level, i) =>
        `<li>
                            <span class="level-code">${config.factorA.codes[i]}</span> 
                            <span class="level-name">${level}</span>
                        </li>`
    ).join('')}
                </ul>
                <div class="factor-footer">
                    <i class="fas fa-layer-group me-2"></i>${config.factorA.levels.length} niveles
                </div>
            </div>
        </div>
    `;

    // Factor B
    html += `
        <div class="col-lg-${summary.designType === 'trifactorial' ? '4' : '6'}">
            <div class="factor-card animate__animated animate__fadeInUp">
                <div class="factor-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
                    <i class="fas fa-flask"></i>
                </div>
                <h5>Factor B: ${config.factorB.name}</h5>
                <div class="factor-divider"></div>
                <ul class="factor-levels">
                    ${config.factorB.levels.map((level, i) =>
        `<li>
                            <span class="level-code">${config.factorB.codes[i]}</span> 
                            <span class="level-name">${level}</span>
                        </li>`
    ).join('')}
                </ul>
                <div class="factor-footer">
                    <i class="fas fa-layer-group me-2"></i>${config.factorB.levels.length} niveles
                </div>
            </div>
        </div>
    `;

    // Factor C (si es trifactorial)
    if (summary.designType === 'trifactorial') {
        html += `
            <div class="col-lg-4">
                <div class="factor-card animate__animated animate__fadeInRight">
                    <div class="factor-icon" style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);">
                        <i class="fas fa-mountain"></i>
                    </div>
                    <h5>Factor C: ${config.factorC.name}</h5>
                    <div class="factor-divider"></div>
                    <ul class="factor-levels">
                        ${config.factorC.levels.map((level, i) =>
            `<li>
                                <span class="level-code">${config.factorC.codes[i]}</span> 
                                <span class="level-name">${level}</span>
                            </li>`
        ).join('')}
                    </ul>
                    <div class="factor-footer">
                        <i class="fas fa-layer-group me-2"></i>${config.factorC.levels.length} niveles
                    </div>
                </div>
            </div>
        `;
    }

    factorsDisplay.innerHTML = html;
}

/**
 * Calcula estadísticas descriptivas - MEJORADO
 */
function calculateDescriptiveStats(data) {
    const statsGrid = document.getElementById('descriptive-stats');
    if (!statsGrid || !data || data.length === 0) return;

    // Agrupar por tratamiento
    const treatments = [...new Set(data.map(d => d.treatment))].sort();

    console.log('Calculando estadísticas para', treatments.length, 'tratamientos');

    let html = '';

    treatments.forEach((treatment, index) => {
        const values = data.filter(d => d.treatment === treatment).map(d => d.yield);
        const stats = Statistics.descriptiveStats(values);

        html += `
            <div class="stat-card animate__animated animate__zoomIn" style="animation-delay: ${index * 0.1}s">
                <div class="stat-header">
                    <h5>
                        <span class="badge" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                            ${treatment}
                        </span>
                    </h5>
                </div>
                <div class="stat-body">
                    <div class="stat-row">
                        <span class="stat-label"><i class="fas fa-hashtag me-2"></i>n:</span>
                        <span class="stat-value">${stats.n}</span>
                    </div>
                    <div class="stat-row highlight">
                        <span class="stat-label"><i class="fas fa-chart-line me-2"></i>Media:</span>
                        <span class="stat-value"><strong>${stats.mean.toFixed(3)}</strong> TM/ha</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label"><i class="fas fa-arrows-alt-h me-2"></i>Mediana:</span>
                        <span class="stat-value">${stats.median.toFixed(3)} TM/ha</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label"><i class="fas fa-wave-square me-2"></i>DE:</span>
                        <span class="stat-value">${stats.sd.toFixed(3)}</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label"><i class="fas fa-percentage me-2"></i>CV:</span>
                        <span class="stat-value">${stats.cv.toFixed(2)}%</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label"><i class="fas fa-arrow-down me-2"></i>Mín:</span>
                        <span class="stat-value">${stats.min.toFixed(3)}</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label"><i class="fas fa-arrow-up me-2"></i>Máx:</span>
                        <span class="stat-value">${stats.max.toFixed(3)}</span>
                    </div>
                    <div class="stat-row">
                        <span class="stat-label"><i class="fas fa-arrows-alt-v me-2"></i>Rango:</span>
                        <span class="stat-value">${stats.range.toFixed(3)}</span>
                    </div>
                </div>
            </div>
        `;
    });

    statsGrid.innerHTML = html;
}

/**
 * Realiza el análisis ANOVA - MEJORADO
 */
function performANOVA(alpha = 0.05) {
    if (!currentData || currentData.length === 0) {
        console.error('No hay datos para realizar ANOVA');
        return;
    }

    console.log('Realizando ANOVA con', currentData.length, 'observaciones');
    console.log('Tipo de diseño:', designType);

    try {
        const calculator = new ANOVACalculator(currentData, designType);
        currentANOVA = calculator.calculate(alpha);
        window.currentANOVA = currentANOVA;

        console.log('ANOVA completado:', currentANOVA);

        // Mostrar tabla ANOVA
        displayANOVATable(currentANOVA);

        // Mostrar cálculos detallados
        displayCalculations(currentANOVA);

        // Mostrar decisión estadística
        displayStatisticalDecision(currentANOVA);

        // Generar interpretaciones
        generateInterpretations(currentANOVA);

        // Generar conclusiones
        generateConclusions(currentANOVA);

        // Actualizar gráficos
        if (chartManager && chartManager.data) {
            chartManager.anovaResults = currentANOVA;
            chartManager.updateAll();
        }

        console.log('Análisis ANOVA completado exitosamente');

    } catch (error) {
        console.error('Error en ANOVA:', error);
        Swal.fire({
            title: 'Error en ANOVA',
            text: 'Hubo un error al realizar el análisis: ' + error.message,
            icon: 'error'
        });
    }
}

// ... (El resto de las funciones continúan igual: displayANOVATable, displayCalculations, etc.)
// Las funciones restantes ya están completas en la versión anterior
/**
 * Muestra la tabla ANOVA
 */
// ... (continuación del archivo anterior)

/**
 * Muestra la tabla ANOVA - COMPLETA
 */
/**
 * Muestra la tabla ANOVA - VERSIÓN COMPLETA CON DESARROLLO PASO A PASO
 * 
 */



function displayANOVATable(anova) {
    const container = document.getElementById('anova-table-container');
    if (!container) return;

    let html = `
    
        <!-- PASO 1: DESARROLLO DETALLADO DE CÁLCULOS -->
        <div class="anova-development mb-5">
            <h4 class="text-primary mb-4">
                <i class="fas fa-calculator me-2"></i>Desarrollo Paso a Paso del ANOVA ${anova.type === 'bifactorial' ? 'Bifactorial' : 'Trifactorial'}
            </h4>
            
            <!-- Paso 1: Datos Básicos -->
            <div class="calculation-step">
                <div class="step-header">
                    <span class="step-number">1</span>
                    <h5>Información General del Experimento</h5>
                </div>
                <div class="step-content">
                    <div class="row g-3">
                        <div class="col-md-3">
                            <div class="info-box">
                                <label>N (Total observaciones):</label>
                                <div class="info-value">${anova.N}</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="info-box">
                                <label>Media General (ȳ...):</label>
                                <div class="info-value">${anova.grandMean.toFixed(4)}</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="info-box">
                                <label>Nivel de significancia (α):</label>
                                <div class="info-value">${anova.alpha}</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="info-box">
                                <label>Tipo de diseño:</label>
                                <div class="info-value">${anova.type === 'bifactorial' ? 'A × B' : 'A × B × C'}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Paso 2: Estructura del Diseño -->
            <div class="calculation-step">
                <div class="step-header">
                    <span class="step-number">2</span>
                    <h5>Estructura del Diseño Factorial</h5>
                </div>
                <div class="step-content">
                    <table class="table table-sm table-bordered">
                        <thead class="table-light">
                            <tr>
                                <th>Factor</th>
                                <th>Nombre</th>
                                <th>Niveles</th>
                                <th>Símbolo</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>A</strong></td>
                                <td>${anova.factors.A.name}</td>
                                <td class="text-center"><span class="badge bg-primary">a = ${anova.factors.A.levels}</span></td>
                                <td><em>i = 1, 2, ..., ${anova.factors.A.levels}</em></td>
                            </tr>
                            <tr>
                                <td><strong>B</strong></td>
                                <td>${anova.factors.B.name}</td>
                                <td class="text-center"><span class="badge bg-success">b = ${anova.factors.B.levels}</span></td>
                                <td><em>j = 1, 2, ..., ${anova.factors.B.levels}</em></td>
                            </tr>
                            ${anova.type === 'trifactorial' ? `
                            <tr>
                                <td><strong>C</strong></td>
                                <td>${anova.factors.C.name}</td>
                                <td class="text-center"><span class="badge bg-info">c = ${anova.factors.C.levels}</span></td>
                                <td><em>k = 1, 2, ..., ${anova.factors.C.levels}</em></td>
                            </tr>
                            ` : ''}
                        </tbody>
                    </table>
                    <p class="text-muted mb-0">
                        <i class="fas fa-info-circle me-1"></i>
                        Total de tratamientos = ${anova.type === 'bifactorial' ?
            `a × b = ${anova.factors.A.levels} × ${anova.factors.B.levels} = ${anova.factors.A.levels * anova.factors.B.levels}` :
            `a × b × c = ${anova.factors.A.levels} × ${anova.factors.B.levels} × ${anova.factors.C.levels} = ${anova.factors.A.levels * anova.factors.B.levels * anova.factors.C.levels}`}
                    </p>
                </div>
            </div>

            <!-- Paso 3: Sumas de Cuadrados -->
            <div class="calculation-step">
                <div class="step-header">
                    <span class="step-number">3</span>
                    <h5>Cálculo de Sumas de Cuadrados (SC)</h5>
                </div>
                <div class="step-content">
                    <div class="formula-box">
                        <strong>SC Total (SCT):</strong>
                        <p class="formula">SCT = Σ(yᵢⱼₖ - ȳ...)² = <span class="result">${anova.anovaTable.total.SS.toFixed(4)}</span></p>
                        <small class="text-muted">Variabilidad total de los datos respecto a la media general</small>
                    </div>

                    <div class="formula-box mt-3">
                        <strong>SC Factor A (SCA):</strong>
                        <p class="formula">SCA = Σnᵢ(ȳᵢ.. - ȳ...)² = <span class="result">${anova.anovaTable.factorA.SS.toFixed(4)}</span></p>
                        <small class="text-muted">Variabilidad debida al Factor A (${anova.factors.A.name})</small>
                    </div>

                    <div class="formula-box mt-3">
                        <strong>SC Factor B (SCB):</strong>
                        <p class="formula">SCB = Σnⱼ(ȳ.ⱼ. - ȳ...)² = <span class="result">${anova.anovaTable.factorB.SS.toFixed(4)}</span></p>
                        <small class="text-muted">Variabilidad debida al Factor B (${anova.factors.B.name})</small>
                    </div>

                    ${anova.type === 'trifactorial' ? `
                    <div class="formula-box mt-3">
                        <strong>SC Factor C (SCC):</strong>
                        <p class="formula">SCC = Σnₖ(ȳ..ₖ - ȳ...)² = <span class="result">${anova.anovaTable.factorC.SS.toFixed(4)}</span></p>
                        <small class="text-muted">Variabilidad debida al Factor C (${anova.factors.C.name})</small>
                    </div>
                    ` : ''}

                    <div class="formula-box mt-3">
                        <strong>SC Interacción A×B (SCAB):</strong>
                        <p class="formula">SCAB = Σnᵢⱼ(ȳᵢⱼ. - ȳᵢ.. - ȳ.ⱼ. + ȳ...)² = <span class="result">${anova.anovaTable.interactionAB.SS.toFixed(4)}</span></p>
                        <small class="text-muted">Variabilidad debida a la interacción entre Factor A y Factor B</small>
                    </div>

                    ${anova.type === 'trifactorial' ? `
                    <div class="formula-box mt-3">
                        <strong>SC Interacción A×C (SCAC):</strong>
                        <p class="formula">SCAC = <span class="result">${anova.anovaTable.interactionAC.SS.toFixed(4)}</span></p>
                    </div>

                    <div class="formula-box mt-3">
                        <strong>SC Interacción B×C (SCBC):</strong>
                        <p class="formula">SCBC = <span class="result">${anova.anovaTable.interactionBC.SS.toFixed(4)}</span></p>
                    </div>

                    <div class="formula-box mt-3">
                        <strong>SC Interacción A×B×C (SCABC):</strong>
                        <p class="formula">SCABC = <span class="result">${anova.anovaTable.interactionABC.SS.toFixed(4)}</span></p>
                        <small class="text-muted">Variabilidad debida a la interacción triple entre los tres factores</small>
                    </div>
                    ` : ''}

                    <div class="formula-box mt-3 bg-light">
                        <strong>SC Error (SCE):</strong>
                        <p class="formula">SCE = SCT - SCA - SCB ${anova.type === 'trifactorial' ? '- SCC' : ''} - SCAB ${anova.type === 'trifactorial' ? '- SCAC - SCBC - SCABC' : ''} = <span class="result">${anova.anovaTable.error.SS.toFixed(4)}</span></p>
                        <small class="text-muted">Variabilidad no explicada por el modelo (error experimental)</small>
                    </div>
                </div>
            </div>

            <!-- Paso 4: Grados de Libertad -->
            <div class="calculation-step">
                <div class="step-header">
                    <span class="step-number">4</span>
                    <h5>Grados de Libertad (gl)</h5>
                </div>
                <div class="step-content">
                    <table class="table table-sm table-bordered">
                        <thead class="table-light">
                            <tr>
                                <th>Fuente</th>
                                <th>Fórmula</th>
                                <th>Cálculo</th>
                                <th>gl</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Factor A</td>
                                <td>a - 1</td>
                                <td>${anova.factors.A.levels} - 1</td>
                                <td><strong>${anova.anovaTable.factorA.df}</strong></td>
                            </tr>
                            <tr>
                                <td>Factor B</td>
                                <td>b - 1</td>
                                <td>${anova.factors.B.levels} - 1</td>
                                <td><strong>${anova.anovaTable.factorB.df}</strong></td>
                            </tr>
                            ${anova.type === 'trifactorial' ? `
                            <tr>
                                <td>Factor C</td>
                                <td>c - 1</td>
                                <td>${anova.factors.C.levels} - 1</td>
                                <td><strong>${anova.anovaTable.factorC.df}</strong></td>
                            </tr>
                            ` : ''}
                            <tr>
                                <td>Interacción A×B</td>
                                <td>(a-1)(b-1)</td>
                                <td>(${anova.factors.A.levels}-1)(${anova.factors.B.levels}-1)</td>
                                <td><strong>${anova.anovaTable.interactionAB.df}</strong></td>
                            </tr>
                            ${anova.type === 'trifactorial' ? `
                            <tr>
                                <td>Interacción A×C</td>
                                <td>(a-1)(c-1)</td>
                                <td>(${anova.factors.A.levels}-1)(${anova.factors.C.levels}-1)</td>
                                <td><strong>${anova.anovaTable.interactionAC.df}</strong></td>
                            </tr>
                            <tr>
                                <td>Interacción B×C</td>
                                <td>(b-1)(c-1)</td>
                                <td>(${anova.factors.B.levels}-1)(${anova.factors.C.levels}-1)</td>
                                <td><strong>${anova.anovaTable.interactionBC.df}</strong></td>
                            </tr>
                            <tr>
                                <td>Interacción A×B×C</td>
                                <td>(a-1)(b-1)(c-1)</td>
                                <td>(${anova.factors.A.levels}-1)(${anova.factors.B.levels}-1)(${anova.factors.C.levels}-1)</td>
                                <td><strong>${anova.anovaTable.interactionABC.df}</strong></td>
                            </tr>
                            ` : ''}
                            <tr class="table-secondary">
                                <td>Error</td>
                                <td>N - ${anova.type === 'bifactorial' ? 'ab' : 'abc'}</td>
                                <td>${anova.N} - ${anova.type === 'bifactorial' ?
            `${anova.factors.A.levels}×${anova.factors.B.levels}` :
            `${anova.factors.A.levels}×${anova.factors.B.levels}×${anova.factors.C.levels}`}</td>
                                <td><strong>${anova.anovaTable.error.df}</strong></td>
                            </tr>
                            <tr class="table-primary">
                                <td><strong>Total</strong></td>
                                <td>N - 1</td>
                                <td>${anova.N} - 1</td>
                                <td><strong>${anova.anovaTable.total.df}</strong></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Paso 5: Cuadrados Medios -->
            <div class="calculation-step">
                <div class="step-header">
                    <span class="step-number">5</span>
                    <h5>Cuadrados Medios (CM)</h5>
                </div>
                <div class="step-content">
                    <p class="mb-3">Los cuadrados medios se calculan dividiendo cada suma de cuadrados por sus grados de libertad:</p>
                    <div class="formula-box">
                        <p class="formula text-center"><strong>CM = SC / gl</strong></p>
                    </div>
                    <div class="row mt-3 g-3">
                        <div class="col-md-6">
                            <div class="cm-box">
                                <strong>CMA:</strong> ${anova.anovaTable.factorA.SS.toFixed(4)} / ${anova.anovaTable.factorA.df} = <span class="result">${anova.anovaTable.factorA.MS.toFixed(4)}</span>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="cm-box">
                                <strong>CMB:</strong> ${anova.anovaTable.factorB.SS.toFixed(4)} / ${anova.anovaTable.factorB.df} = <span class="result">${anova.anovaTable.factorB.MS.toFixed(4)}</span>
                            </div>
                        </div>
                        ${anova.type === 'trifactorial' ? `
                        <div class="col-md-6">
                            <div class="cm-box">
                                <strong>CMC:</strong> ${anova.anovaTable.factorC.SS.toFixed(4)} / ${anova.anovaTable.factorC.df} = <span class="result">${anova.anovaTable.factorC.MS.toFixed(4)}</span>
                            </div>
                        </div>
                        ` : ''}
                        <div class="col-md-6">
                            <div class="cm-box">
                                <strong>CMAB:</strong> ${anova.anovaTable.interactionAB.SS.toFixed(4)} / ${anova.anovaTable.interactionAB.df} = <span class="result">${anova.anovaTable.interactionAB.MS.toFixed(4)}</span>
                            </div>
                        </div>
                        ${anova.type === 'trifactorial' ? `
                        <div class="col-md-6">
                            <div class="cm-box">
                                <strong>CMAC:</strong> ${anova.anovaTable.interactionAC.SS.toFixed(4)} / ${anova.anovaTable.interactionAC.df} = <span class="result">${anova.anovaTable.interactionAC.MS.toFixed(4)}</span>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="cm-box">
                                <strong>CMBC:</strong> ${anova.anovaTable.interactionBC.SS.toFixed(4)} / ${anova.anovaTable.interactionBC.df} = <span class="result">${anova.anovaTable.interactionBC.MS.toFixed(4)}</span>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="cm-box">
                                <strong>CMABC:</strong> ${anova.anovaTable.interactionABC.SS.toFixed(4)} / ${anova.anovaTable.interactionABC.df} = <span class="result">${anova.anovaTable.interactionABC.MS.toFixed(4)}</span>
                            </div>
                        </div>
                        ` : ''}
                        <div class="col-md-6">
                            <div class="cm-box bg-light">
                                <strong>CME:</strong> ${anova.anovaTable.error.SS.toFixed(4)} / ${anova.anovaTable.error.df} = <span class="result">${anova.anovaTable.error.MS.toFixed(4)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Paso 6: Estadístico F -->
            <div class="calculation-step">
                <div class="step-header">
                    <span class="step-number">6</span>
                    <h5>Estadístico F y Comparación con F Crítico</h5>
                </div>
                <div class="step-content">
                    <p class="mb-3">El estadístico F se calcula dividiendo el cuadrado medio del efecto entre el cuadrado medio del error:</p>
                    <div class="formula-box">
                        <p class="formula text-center"><strong>F = CM<sub>efecto</sub> / CM<sub>error</sub></strong></p>
                    </div>
                    
                    <div class="alert alert-info mt-3">
                        <strong><i class="fas fa-info-circle me-2"></i>Criterio de Decisión:</strong>
                        Si F<sub>calculado</sub> > F<sub>crítico</sub> (α = ${anova.alpha}), se rechaza H₀
                    </div>

                    <table class="table table-bordered mt-3">
                        <thead class="table-light">
                            <tr>
                                <th>Efecto</th>
                                <th>Cálculo F</th>
                                <th>F calculado</th>
                                <th>F crítico</th>
                                <th>Decisión</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr class="${anova.anovaTable.factorA.significant ? 'table-danger' : ''}">
                                <td><strong>Factor A</strong></td>
                                <td>${anova.anovaTable.factorA.MS.toFixed(4)} / ${anova.anovaTable.error.MS.toFixed(4)}</td>
                                <td><strong>${anova.anovaTable.factorA.F.toFixed(4)}</strong></td>
                                <td>${anova.anovaTable.factorA.FCrit.toFixed(4)}</td>
                                <td>
                                    ${anova.anovaTable.factorA.significant ?
            '<span class="badge bg-danger">Rechazar H₀</span>' :
            '<span class="badge bg-success">No Rechazar H₀</span>'}
                                </td>
                            </tr>
                            <tr class="${anova.anovaTable.factorB.significant ? 'table-danger' : ''}">
                                <td><strong>Factor B</strong></td>
                                <td>${anova.anovaTable.factorB.MS.toFixed(4)} / ${anova.anovaTable.error.MS.toFixed(4)}</td>
                                <td><strong>${anova.anovaTable.factorB.F.toFixed(4)}</strong></td>
                                <td>${anova.anovaTable.factorB.FCrit.toFixed(4)}</td>
                                <td>
                                    ${anova.anovaTable.factorB.significant ?
            '<span class="badge bg-danger">Rechazar H₀</span>' :
            '<span class="badge bg-success">No Rechazar H₀</span>'}
                                </td>
                            </tr>
                            ${anova.type === 'trifactorial' ? `
                            <tr class="${anova.anovaTable.factorC.significant ? 'table-danger' : ''}">
                                <td><strong>Factor C</strong></td>
                                <td>${anova.anovaTable.factorC.MS.toFixed(4)} / ${anova.anovaTable.error.MS.toFixed(4)}</td>
                                <td><strong>${anova.anovaTable.factorC.F.toFixed(4)}</strong></td>
                                <td>${anova.anovaTable.factorC.FCrit.toFixed(4)}</td>
                                <td>
                                    ${anova.anovaTable.factorC.significant ?
                '<span class="badge bg-danger">Rechazar H₀</span>' :
                '<span class="badge bg-success">No Rechazar H₀</span>'}
                                </td>
                            </tr>
                            ` : ''}
                            <tr class="${anova.anovaTable.interactionAB.significant ? 'table-danger' : ''}">
                                <td><strong>A×B</strong></td>
                                <td>${anova.anovaTable.interactionAB.MS.toFixed(4)} / ${anova.anovaTable.error.MS.toFixed(4)}</td>
                                <td><strong>${anova.anovaTable.interactionAB.F.toFixed(4)}</strong></td>
                                <td>${anova.anovaTable.interactionAB.FCrit.toFixed(4)}</td>
                                <td>
                                    ${anova.anovaTable.interactionAB.significant ?
            '<span class="badge bg-danger">Rechazar H₀</span>' :
            '<span class="badge bg-success">No Rechazar H₀</span>'}
                                </td>
                            </tr>
                            ${anova.type === 'trifactorial' ? `
                            <tr class="${anova.anovaTable.interactionAC.significant ? 'table-danger' : ''}">
                                <td><strong>A×C</strong></td>
                                <td>${anova.anovaTable.interactionAC.MS.toFixed(4)} / ${anova.anovaTable.error.MS.toFixed(4)}</td>
                                <td><strong>${anova.anovaTable.interactionAC.F.toFixed(4)}</strong></td>
                                <td>${anova.anovaTable.interactionAC.FCrit.toFixed(4)}</td>
                                <td>
                                    ${anova.anovaTable.interactionAC.significant ?
                '<span class="badge bg-danger">Rechazar H₀</span>' :
                '<span class="badge bg-success">No Rechazar H₀</span>'}
                                </td>
                            </tr>
                            <tr class="${anova.anovaTable.interactionBC.significant ? 'table-danger' : ''}">
                                <td><strong>B×C</strong></td>
                                <td>${anova.anovaTable.interactionBC.MS.toFixed(4)} / ${anova.anovaTable.error.MS.toFixed(4)}</td>
                                <td><strong>${anova.anovaTable.interactionBC.F.toFixed(4)}</strong></td>
                                <td>${anova.anovaTable.interactionBC.FCrit.toFixed(4)}</td>
                                <td>
                                    ${anova.anovaTable.interactionBC.significant ?
                '<span class="badge bg-danger">Rechazar H₀</span>' :
                '<span class="badge bg-success">No Rechazar H₀</span>'}
                                </td>
                            </tr>
                            <tr class="${anova.anovaTable.interactionABC.significant ? 'table-danger' : ''}">
                                <td><strong>A×B×C</strong></td>
                                <td>${anova.anovaTable.interactionABC.MS.toFixed(4)} / ${anova.anovaTable.error.MS.toFixed(4)}</td>
                                <td><strong>${anova.anovaTable.interactionABC.F.toFixed(4)}</strong></td>
                                <td>${anova.anovaTable.interactionABC.FCrit.toFixed(4)}</td>
                                <td>
                                    ${anova.anovaTable.interactionABC.significant ?
                '<span class="badge bg-danger">Rechazar H₀</span>' :
                '<span class="badge bg-success">No Rechazar H₀</span>'}
                                </td>
                            </tr>
                            ` : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- TABLA ANOVA FINAL - FORMATO CLÁSICO -->
        <div class="anova-final-table mt-5">
            <h4 class="text-primary mb-4">
                <i class="fas fa-table me-2"></i>Tabla ANOVA Final (Formato Clásico)
            </h4>
            <div class="table-responsive">
                <table class="table table-bordered table-hover anova-classic-table">
                    <thead class="table-primary">
                        <tr>
                            <th>Fuente de Variación</th>
                            <th class="text-center">SC</th>
                            <th class="text-center">gl</th>
                            <th class="text-center">CM</th>
                            <th class="text-center">F</th>
                            <th class="text-center">F<sub>crítico</sub></th>
                            <th class="text-center">p-valor</th>
                            <th class="text-center">Significancia</th>
                        </tr>
                    </thead>
                    <tbody>
    `;

    // Filas de la tabla según el tipo
    if (anova.type === 'bifactorial') {
        html += `
                        <tr>
                            <td><strong>Factor A (${anova.factors.A.name})</strong></td>
                            <td class="text-end">${anova.anovaTable.factorA.SS.toFixed(4)}</td>
                            <td class="text-center">${anova.anovaTable.factorA.df}</td>
                            <td class="text-end">${anova.anovaTable.factorA.MS.toFixed(4)}</td>
                            <td class="text-end ${anova.anovaTable.factorA.significant ? 'fw-bold text-danger' : ''}">${anova.anovaTable.factorA.F.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.factorA.FCrit.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.factorA.pValue.toFixed(4)}</td>
                            <td class="text-center">
                                ${anova.anovaTable.factorA.significant ?
                '<span class="badge bg-danger">**</span>' :
                '<span class="badge bg-secondary">NS</span>'}
                            </td>
                        </tr>
                        <tr>
                            <td><strong>Factor B (${anova.factors.B.name})</strong></td>
                            <td class="text-end">${anova.anovaTable.factorB.SS.toFixed(4)}</td>
                            <td class="text-center">${anova.anovaTable.factorB.df}</td>
                            <td class="text-end">${anova.anovaTable.factorB.MS.toFixed(4)}</td>
                            <td class="text-end ${anova.anovaTable.factorB.significant ? 'fw-bold text-danger' : ''}">${anova.anovaTable.factorB.F.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.factorB.FCrit.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.factorB.pValue.toFixed(4)}</td>
                            <td class="text-center">
                                ${anova.anovaTable.factorB.significant ?
                '<span class="badge bg-danger">**</span>' :
                '<span class="badge bg-secondary">NS</span>'}
                            </td>
                        </tr>
                        <tr>
                            <td><strong>Interacción A×B</strong></td>
                            <td class="text-end">${anova.anovaTable.interaction.SS.toFixed(4)}</td>
                            <td class="text-center">${anova.anovaTable.interaction.df}</td>
                            <td class="text-end">${anova.anovaTable.interaction.MS.toFixed(4)}</td>
                            <td class="text-end ${anova.anovaTable.interaction.significant ? 'fw-bold text-danger' : ''}">${anova.anovaTable.interaction.F.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.interaction.FCrit.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.interaction.pValue.toFixed(4)}</td>
                            <td class="text-center">
                                ${anova.anovaTable.interaction.significant ?
                '<span class="badge bg-danger">**</span>' :
                '<span class="badge bg-secondary">NS</span>'}
                            </td>
                        </tr>
        `;
    } else {
        // Trifactorial
        html += `
                        <tr>
                            <td><strong>Factor A (${anova.factors.A.name})</strong></td>
                            <td class="text-end">${anova.anovaTable.factorA.SS.toFixed(4)}</td>
                            <td class="text-center">${anova.anovaTable.factorA.df}</td>
                            <td class="text-end">${anova.anovaTable.factorA.MS.toFixed(4)}</td>
                            <td class="text-end ${anova.anovaTable.factorA.significant ? 'fw-bold text-danger' : ''}">${anova.anovaTable.factorA.F.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.factorA.FCrit.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.factorA.pValue.toFixed(4)}</td>
                            <td class="text-center">
                                ${anova.anovaTable.factorA.significant ?
                '<span class="badge bg-danger">**</span>' :
                '<span class="badge bg-secondary">NS</span>'}
                            </td>
                        </tr>
                        <tr>
                            <td><strong>Factor B (${anova.factors.B.name})</strong></td>
                            <td class="text-end">${anova.anovaTable.factorB.SS.toFixed(4)}</td>
                            <td class="text-center">${anova.anovaTable.factorB.df}</td>
                            <td class="text-end">${anova.anovaTable.factorB.MS.toFixed(4)}</td>
                            <td class="text-end ${anova.anovaTable.factorB.significant ? 'fw-bold text-danger' : ''}">${anova.anovaTable.factorB.F.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.factorB.FCrit.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.factorB.pValue.toFixed(4)}</td>
                            <td class="text-center">
                                ${anova.anovaTable.factorB.significant ?
                '<span class="badge bg-danger">**</span>' :
                '<span class="badge bg-secondary">NS</span>'}
                            </td>
                        </tr>
                        <tr>
                            <td><strong>Factor C (${anova.factors.C.name})</strong></td>
                            <td class="text-end">${anova.anovaTable.factorC.SS.toFixed(4)}</td>
                            <td class="text-center">${anova.anovaTable.factorC.df}</td>
                            <td class="text-end">${anova.anovaTable.factorC.MS.toFixed(4)}</td>
                            <td class="text-end ${anova.anovaTable.factorC.significant ? 'fw-bold text-danger' : ''}">${anova.anovaTable.factorC.F.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.factorC.FCrit.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.factorC.pValue.toFixed(4)}</td>
                            <td class="text-center">
                                ${anova.anovaTable.factorC.significant ?
                '<span class="badge bg-danger">**</span>' :
                '<span class="badge bg-secondary">NS</span>'}
                            </td>
                        </tr>
                        <tr>
                            <td><strong>Interacción A×B</strong></td>
                            <td class="text-end">${anova.anovaTable.interactionAB.SS.toFixed(4)}</td>
                            <td class="text-center">${anova.anovaTable.interactionAB.df}</td>
                            <td class="text-end">${anova.anovaTable.interactionAB.MS.toFixed(4)}</td>
                            <td class="text-end ${anova.anovaTable.interactionAB.significant ? 'fw-bold text-danger' : ''}">${anova.anovaTable.interactionAB.F.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.interactionAB.FCrit.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.interactionAB.pValue.toFixed(4)}</td>
                            <td class="text-center">
                                ${anova.anovaTable.interactionAB.significant ?
                '<span class="badge bg-danger">**</span>' :
                '<span class="badge bg-secondary">NS</span>'}
                            </td>
                        </tr>
                        <tr>
                            <td><strong>Interacción A×C</strong></td>
                            <td class="text-end">${anova.anovaTable.interactionAC.SS.toFixed(4)}</td>
                            <td class="text-center">${anova.anovaTable.interactionAC.df}</td>
                            <td class="text-end">${anova.anovaTable.interactionAC.MS.toFixed(4)}</td>
                            <td class="text-end ${anova.anovaTable.interactionAC.significant ? 'fw-bold text-danger' : ''}">${anova.anovaTable.interactionAC.F.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.interactionAC.FCrit.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.interactionAC.pValue.toFixed(4)}</td>
                            <td class="text-center">
                                ${anova.anovaTable.interactionAC.significant ?
                '<span class="badge bg-danger">**</span>' :
                '<span class="badge bg-secondary">NS</span>'}
                            </td>
                        </tr>
                        <tr>
                            <td><strong>Interacción B×C</strong></td>
                            <td class="text-end">${anova.anovaTable.interactionBC.SS.toFixed(4)}</td>
                            <td class="text-center">${anova.anovaTable.interactionBC.df}</td>
                            <td class="text-end">${anova.anovaTable.interactionBC.MS.toFixed(4)}</td>
                            <td class="text-end ${anova.anovaTable.interactionBC.significant ? 'fw-bold text-danger' : ''}">${anova.anovaTable.interactionBC.F.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.interactionBC.FCrit.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.interactionBC.pValue.toFixed(4)}</td>
                            <td class="text-center">
                                ${anova.anovaTable.interactionBC.significant ?
                '<span class="badge bg-danger">**</span>' :
                '<span class="badge bg-secondary">NS</span>'}
                            </td>
                        </tr>
                        <tr>
                            <td><strong>Interacción A×B×C</strong></td>
                            <td class="text-end">${anova.anovaTable.interactionABC.SS.toFixed(4)}</td>
                            <td class="text-center">${anova.anovaTable.interactionABC.df}</td>
                            <td class="text-end">${anova.anovaTable.interactionABC.MS.toFixed(4)}</td>
                            <td class="text-end ${anova.anovaTable.interactionABC.significant ? 'fw-bold text-danger' : ''}">${anova.anovaTable.interactionABC.F.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.interactionABC.FCrit.toFixed(4)}</td>
                            <td class="text-end">${anova.anovaTable.interactionABC.pValue.toFixed(4)}</td>
                            <td class="text-center">
                                ${anova.anovaTable.interactionABC.significant ?
                '<span class="badge bg-danger">**</span>' :
                '<span class="badge bg-secondary">NS</span>'}
                            </td>
                        </tr>
        `;
    }

    // Filas finales (Error y Total)
    html += `
                        <tr class="table-secondary">
                            <td><strong>Error</strong></td>
                            <td class="text-end">${anova.anovaTable.error.SS.toFixed(4)}</td>
                            <td class="text-center">${anova.anovaTable.error.df}</td>
                            <td class="text-end">${anova.anovaTable.error.MS.toFixed(4)}</td>
                            <td colspan="4"></td>
                        </tr>
                        <tr class="table-primary fw-bold">
                            <td><strong>TOTAL</strong></td>
                            <td class="text-end">${anova.anovaTable.total.SS.toFixed(4)}</td>
                            <td class="text-center">${anova.anovaTable.total.df}</td>
                            <td colspan="5"></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div class="table-legend mt-3">
                <p class="mb-2"><strong>Leyenda de Significancia:</strong></p>
                <ul class="list-unstyled">
                    <li><span class="badge bg-danger">**</span> = Significativo (p < ${anova.alpha})</li>
                    <li><span class="badge bg-secondary">NS</span> = No Significativo (p ≥ ${anova.alpha})</li>
                </ul>
            </div>

            <!-- Métricas Adicionales -->
            <div class="row mt-4 g-3">
                <div class="col-md-4">
                    <div class="metric-card">
                        <div class="metric-icon bg-primary">
                            <i class="fas fa-percentage"></i>
                        </div>
                        <div class="metric-info">
                            <h6>R² (Coeficiente de Determinación)</h6>
                            <p class="metric-value">${(anova.rSquared * 100).toFixed(2)}%</p>
                            <small class="text-muted">Variabilidad explicada por el modelo</small>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="metric-card">
                        <div class="metric-icon bg-success">
                            <i class="fas fa-square-root-alt"></i>
                        </div>
                        <div class="metric-info">
                            <h6>Raíz del CME</h6>
                            <p class="metric-value">${anova.rootMSE.toFixed(4)}</p>
                            <small class="text-muted">Error estándar del modelo</small>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="metric-card">
                        <div class="metric-icon ${anova.cv < 15 ? 'bg-success' : anova.cv < 25 ? 'bg-warning' : 'bg-danger'}">
                            <i class="fas fa-crosshairs"></i>
                        </div>
                        <div class="metric-info">
                            <h6>CV (Coeficiente de Variación)</h6>
                            <p class="metric-value">${anova.cv.toFixed(2)}%</p>
                            <small class="text-muted">
                                ${anova.cv < 15 ? 'Excelente precisión' :
            anova.cv < 25 ? 'Buena precisión' : 'Precisión aceptable'}
                            </small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;
}

// CSS adicional que necesitas agregar a tu archivo styles.css
const additionalCSS = `
/* Estilos para desarrollo paso a paso */
.anova-development .calculation-step {
    background: white;
    border-left: 4px solid #667eea;
    border-radius: 8px;
    padding: 20px;
    margin-bottom: 25px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.step-header {
    display: flex;
    align-items: center;
    gap: 15px;
    margin-bottom: 20px;
}

.step-number {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    font-size: 1.2rem;
}

.step-header h5 {
    margin: 0;
    color: #2c3e50;
}

.formula-box {
    background: #f8f9fa;
    border-left: 3px solid #667eea;
    padding: 15px;
    border-radius: 5px;
    margin: 10px 0;
}

.formula-box .result {
    color: #e74c3c;
    font-weight: bold;
    font-size: 1.1em;
}

.cm-box {
    background: #f8f9fa;
    padding: 12px;
    border-radius: 5px;
    border: 1px solid #dee2e6;
}

.cm-box .result {
    color: #e74c3c;
    font-weight: bold;
}

.info-box {
    background: #f8f9fa;
    padding: 15px;
    border-radius: 8px;
    border: 1px solid #dee2e6;
    text-align: center;
}

.info-box label {
    display: block;
    font-weight: 600;
    color: #6c757d;
    margin-bottom: 8px;
    font-size: 0.9rem;
}

.info-box .info-value {
    font-size: 1.5rem;
    font-weight: bold;
    color: #2c3e50;
}

/* Tabla ANOVA clásica */
.anova-classic-table {
    font-size: 0.95rem;
}

.anova-classic-table th {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    font-weight: 600;
}

.anova-classic-table tbody tr:hover {
    background-color: #f8f9fa;
}

.table-legend {
    background: #f8f9fa;
    padding: 15px;
    border-radius: 8px;
    border: 1px solid #dee2e6;
}

.metric-card {
    display: flex;
    align-items: center;
    gap: 15px;
    background: white;
    padding: 20px;
    border-radius: 10px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.metric-icon {
    width: 60px;
    height: 60px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    color: white;
}

.metric-info h6 {
    margin: 0 0 5px 0;
    color: #6c757d;
    font-size: 0.9rem;
}

.metric-value {
    font-size: 1.8rem;
    font-weight: bold;
    color: #2c3e50;
    margin: 0;
}
`;

console.log('Función displayANOVATable actualizada con desarrollo paso a paso y tabla clásica');
/**
 * Muestra cálculos detallados
 */
function displayCalculations(anova) {
    const container = document.getElementById('calculations-display');
    if (!container) return;

    let html = `
        <div class="calculation-step animate__animated animate__fadeInUp">
            <div class="step-title">
                <i class="fas fa-calculator me-2"></i>
                Paso 1: Cálculo de Medias
            </div>
            <p><strong>Media General:</strong> $$\\bar{y}_{...} = ${anova.grandMean.toFixed(4)} \\text{ TM/ha}$$</p>
            <div class="row mt-3">
                <div class="col-md-6">
                    <h6><i class="fas fa-seedling me-2 text-primary"></i>Medias por Factor A (Variedad):</h6>
                    <ul class="calculation-list">
                        ${Object.entries(anova.means.factorA).map(([key, val]) =>
        `<li><strong>${key}:</strong> $$\\bar{y}_{${key}..} = ${val.toFixed(4)}$$ TM/ha</li>`
    ).join('')}
                    </ul>
                </div>
                <div class="col-md-6">
                    <h6><i class="fas fa-flask me-2 text-danger"></i>Medias por Factor B (Fertilizante):</h6>
                    <ul class="calculation-list">
                        ${Object.entries(anova.means.factorB).map(([key, val]) =>
        `<li><strong>${key}:</strong> $$\\bar{y}_{.${key}.} = ${val.toFixed(4)}$$ TM/ha</li>`
    ).join('')}
                    </ul>
                </div>
            </div>
        </div>
        
        <div class="calculation-step animate__animated animate__fadeInUp animate__delay-1s">
            <div class="step-title">
                <i class="fas fa-sigma me-2"></i>
                Paso 2: Suma de Cuadrados
            </div>
            <div class="step-formula">
                <p><strong>Suma de Cuadrados Total (SST):</strong></p>
                <div class="formula-box">
                    $$SST = \\sum_{i}\\sum_{j}\\sum_{k} (y_{ijk} - \\bar{y}_{...})^2 = ${anova.anovaTable.total.SS.toFixed(4)}$$
                </div>
                <p class="mt-2 text-muted">Representa la variabilidad total de los datos respecto a la media general.</p>
            </div>
            <div class="step-formula mt-3">
                <p><strong>Suma de Cuadrados Factor A (SSA):</strong></p>
                <div class="formula-box">
                    $$SSA = \\sum_{i} n_i(\\bar{y}_{i..} - \\bar{y}_{...})^2 = ${anova.anovaTable.factorA.SS.toFixed(4)}$$
                </div>
                <p class="mt-2 text-muted">Variabilidad debida a las diferencias entre niveles del Factor A.</p>
            </div>
            <div class="step-formula mt-3">
                <p><strong>Suma de Cuadrados Factor B (SSB):</strong></p>
                <div class="formula-box">
                    $$SSB = \\sum_{j} n_j(\\bar{y}_{.j.} - \\bar{y}_{...})^2 = ${anova.anovaTable.factorB.SS.toFixed(4)}$$
                </div>
                <p class="mt-2 text-muted">Variabilidad debida a las diferencias entre niveles del Factor B.</p>
            </div>
            ${anova.anovaTable.interaction ? `
            <div class="step-formula mt-3">
                <p><strong>Suma de Cuadrados Interacción A×B (SSAB):</strong></p>
                <div class="formula-box">
                    $$SSAB = \\sum_{i}\\sum_{j} n_{ij}(\\bar{y}_{ij.} - \\bar{y}_{i..} - \\bar{y}_{.j.} + \\bar{y}_{...})^2 = ${anova.anovaTable.interaction.SS.toFixed(4)}$$
                </div>
                <p class="mt-2 text-muted">Variabilidad debida a la interacción entre los factores A y B.</p>
            </div>
            ` : ''}
            <div class="step-formula mt-3">
                <p><strong>Suma de Cuadrados del Error (SSE):</strong></p>
                <div class="formula-box">
                    $$SSE = SST - SSA - SSB${anova.anovaTable.interaction ? ' - SSAB' : ''} = ${anova.anovaTable.error.SS.toFixed(4)}$$
                </div>
                <p class="mt-2 text-muted">Variabilidad no explicada por el modelo (error experimental).</p>
            </div>
        </div>
        
        <div class="calculation-step animate__animated animate__fadeInUp animate__delay-2s">
            <div class="step-title">
                <i class="fas fa-divide me-2"></i>
                Paso 3: Cuadrados Medios
            </div>
            <p>Los cuadrados medios (CM) se calculan dividiendo las sumas de cuadrados por sus respectivos grados de libertad:</p>
            <div class="formula-box mt-3">
                $$CM = \\frac{SC}{gl}$$
            </div>
            <div class="row mt-4">
                <div class="col-md-6">
                    <ul class="calculation-list">
                        <li><strong>CMA:</strong> $$${anova.anovaTable.factorA.MS.toFixed(4)} = \\frac{${anova.anovaTable.factorA.SS.toFixed(2)}}{${anova.anovaTable.factorA.df}}$$</li>
                        <li><strong>CMB:</strong> $$${anova.anovaTable.factorB.MS.toFixed(4)} = \\frac{${anova.anovaTable.factorB.SS.toFixed(2)}}{${anova.anovaTable.factorB.df}}$$</li>
                    </ul>
                </div>
                <div class="col-md-6">
                    <ul class="calculation-list">
                        ${anova.anovaTable.interaction ? `<li><strong>CMAB:</strong> $$${anova.anovaTable.interaction.MS.toFixed(4)} = \\frac{${anova.anovaTable.interaction.SS.toFixed(2)}}{${anova.anovaTable.interaction.df}}$$</li>` : ''}
                        <li><strong>CME:</strong> $$${anova.anovaTable.error.MS.toFixed(4)} = \\frac{${anova.anovaTable.error.SS.toFixed(2)}}{${anova.anovaTable.error.df}}$$</li>
                    </ul>
                </div>
            </div>
        </div>
        
        <div class="calculation-step animate__animated animate__fadeInUp animate__delay-3s">
            <div class="step-title">
                <i class="fas fa-chart-line me-2"></i>
                Paso 4: Estadístico F
            </div>
            <p>El estadístico F se calcula como el cociente entre el cuadrado medio del factor y el cuadrado medio del error:</p>
            <div class="formula-box mt-3">
                $$F = \\frac{CM_{Factor}}{CME}$$
            </div>
            <div class="step-result mt-4">
                <div class="alert alert-info">
                    <h6 class="mb-3"><i class="fas fa-calculator me-2"></i>Valores Calculados:</h6>
                    <p><strong>Factor A:</strong> $$F_A = \\frac{${anova.anovaTable.factorA.MS.toFixed(4)}}{${anova.anovaTable.error.MS.toFixed(4)}} = ${anova.anovaTable.factorA.F.toFixed(4)}$$</p>
                    <p><strong>Factor B:</strong> $$F_B = \\frac{${anova.anovaTable.factorB.MS.toFixed(4)}}{${anova.anovaTable.error.MS.toFixed(4)}} = ${anova.anovaTable.factorB.F.toFixed(4)}$$</p>
                    ${anova.anovaTable.interaction ? `<p><strong>Interacción A×B:</strong> $$F_{AB} = \\frac{${anova.anovaTable.interaction.MS.toFixed(4)}}{${anova.anovaTable.error.MS.toFixed(4)}} = ${anova.anovaTable.interaction.F.toFixed(4)}$$</p>` : ''}
                </div>
            </div>
        </div>
        
        <div class="calculation-step animate__animated animate__fadeInUp animate__delay-4s">
            <div class="step-title">
                <i class="fas fa-gavel me-2"></i>
                Paso 5: Comparación con F Crítico
            </div>
            <p>Se compara el F calculado con el F crítico de las tablas estadísticas al nivel de significancia α = ${anova.alpha}:</p>
            <div class="comparison-results mt-4">
                <div class="row g-3">
                    <div class="col-md-4">
                        <div class="comparison-box ${anova.anovaTable.factorA.significant ? 'significant' : 'not-significant'}">
                            <h6>Factor A</h6>
                            <p class="mb-2">$$F_{calc} = ${anova.anovaTable.factorA.F.toFixed(4)}$$</p>
                            <p class="mb-2">$$F_{crit} = ${anova.anovaTable.factorA.FCrit.toFixed(4)}$$</p>
                            <p class="mb-0"><strong>${anova.anovaTable.factorA.F.toFixed(4)} ${anova.anovaTable.factorA.significant ? '>' : '<'} ${anova.anovaTable.factorA.FCrit.toFixed(4)}</strong></p>
                            <span class="badge ${anova.anovaTable.factorA.significant ? 'bg-danger' : 'bg-success'} mt-2">
                                ${anova.anovaTable.factorA.significant ? 'SIGNIFICATIVO' : 'NO SIGNIFICATIVO'}
                            </span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="comparison-box ${anova.anovaTable.factorB.significant ? 'significant' : 'not-significant'}">
                            <h6>Factor B</h6>
                            <p class="mb-2">$$F_{calc} = ${anova.anovaTable.factorB.F.toFixed(4)}$$</p>
                            <p class="mb-2">$$F_{crit} = ${anova.anovaTable.factorB.FCrit.toFixed(4)}$$</p>
                            <p class="mb-0"><strong>${anova.anovaTable.factorB.F.toFixed(4)} ${anova.anovaTable.factorB.significant ? '>' : '<'} ${anova.anovaTable.factorB.FCrit.toFixed(4)}</strong></p>
                            <span class="badge ${anova.anovaTable.factorB.significant ? 'bg-danger' : 'bg-success'} mt-2">
                                ${anova.anovaTable.factorB.significant ? 'SIGNIFICATIVO' : 'NO SIGNIFICATIVO'}
                            </span>
                        </div>
                    </div>
                    ${anova.anovaTable.interaction ? `
                    <div class="col-md-4">
                        <div class="comparison-box ${anova.anovaTable.interaction.significant ? 'significant' : 'not-significant'}">
                            <h6>Interacción A×B</h6>
                            <p class="mb-2">$$F_{calc} = ${anova.anovaTable.interaction.F.toFixed(4)}$$</p>
                            <p class="mb-2">$$F_{crit} = ${anova.anovaTable.interaction.FCrit.toFixed(4)}$$</p>
                            <p class="mb-0"><strong>${anova.anovaTable.interaction.F.toFixed(4)} ${anova.anovaTable.interaction.significant ? '>' : '<'} ${anova.anovaTable.interaction.FCrit.toFixed(4)}</strong></p>
                            <span class="badge ${anova.anovaTable.interaction.significant ? 'bg-danger' : 'bg-success'} mt-2">
                                ${anova.anovaTable.interaction.significant ? 'SIGNIFICATIVO' : 'NO SIGNIFICATIVO'}
                            </span>
                        </div>
                    </div>
                    ` : ''}
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;

    // Renderizar MathJax
    if (window.MathJax) {
        MathJax.typesetPromise([container]).catch((err) => console.error('Error MathJax:', err));
    }
}

/**
 * Muestra decisión estadística
 */
function displayStatisticalDecision(anova) {
    const container = document.getElementById('statistical-decision');
    if (!container) return;

    // Determinar si se rechaza H0
    const rejectFactorA = anova.anovaTable.factorA.significant;
    const rejectFactorB = anova.anovaTable.factorB.significant;
    const rejectInteraction = anova.anovaTable.interaction ? anova.anovaTable.interaction.significant : false;

    const overallReject = rejectFactorA || rejectFactorB || rejectInteraction;

    container.className = `decision-card ${overallReject ? 'reject' : 'accept'} animate__animated animate__zoomIn`;

    let html = `
        <div class="decision-icon">
            <i class="fas ${overallReject ? 'fa-times-circle' : 'fa-check-circle'}"></i>
        </div>
        <h3 class="decision-title">${overallReject ? 'Se Rechaza H₀' : 'No se Rechaza H₀'}</h3>
        <p class="decision-explanation">
            ${overallReject ?
            'Existen diferencias estadísticamente significativas entre al menos algunos de los tratamientos evaluados. Los factores estudiados SÍ tienen efecto sobre el rendimiento de quinua.' :
            'No se encontraron diferencias estadísticamente significativas entre los tratamientos evaluados. No hay evidencia suficiente para afirmar que los factores afectan el rendimiento.'}
        </p>
        
        <div class="decision-details">
            <h5 class="mb-4 text-center">
                <i class="fas fa-clipboard-list me-2"></i>Decisiones por Componente
            </h5>
            <ul>
                <li>
                    <div class="decision-item">
                        <i class="fas ${rejectFactorA ? 'fa-times-circle text-danger' : 'fa-check-circle text-success'} fa-2x"></i>
                        <div class="decision-content">
                            <strong>Factor A (Variedad de Quinua):</strong>
                            <p class="mb-1">${anova.decisions.factorA}</p>
                            <small class="text-muted">
                                F = ${anova.anovaTable.factorA.F.toFixed(4)}, 
                                F<sub>crítico</sub> = ${anova.anovaTable.factorA.FCrit.toFixed(4)}, 
                                p = ${anova.anovaTable.factorA.pValue.toFixed(4)}
                            </small>
                        </div>
                    </div>
                </li>
                <li>
                    <div class="decision-item">
                        <i class="fas ${rejectFactorB ? 'fa-times-circle text-danger' : 'fa-check-circle text-success'} fa-2x"></i>
                        <div class="decision-content">
                            <strong>Factor B (Tipo de Fertilizante):</strong>
                            <p class="mb-1">${anova.decisions.factorB}</p>
                            <small class="text-muted">
                                F = ${anova.anovaTable.factorB.F.toFixed(4)}, 
                                F<sub>crítico</sub> = ${anova.anovaTable.factorB.FCrit.toFixed(4)}, 
                                p = ${anova.anovaTable.factorB.pValue.toFixed(4)}
                            </small>
                        </div>
                    </div>
                </li>
                ${anova.anovaTable.interaction ? `
                <li>
                    <div class="decision-item">
                        <i class="fas ${rejectInteraction ? 'fa-times-circle text-danger' : 'fa-check-circle text-success'} fa-2x"></i>
                        <div class="decision-content">
                            <strong>Interacción A×B:</strong>
                            <p class="mb-1">${anova.decisions.interaction}</p>
                            <small class="text-muted">
                                F = ${anova.anovaTable.interaction.F.toFixed(4)}, 
                                F<sub>crítico</sub> = ${anova.anovaTable.interaction.FCrit.toFixed(4)}, 
                                p = ${anova.anovaTable.interaction.pValue.toFixed(4)}
                            </small>
                        </div>
                    </div>
                </li>
                ` : ''} 
            </ul>
            
                <div class="alert ${overallReject ? 'alert-danger' : 'alert-success'} mt-4">
                    <h6><i class="fas fa-info-circle me-2"></i>Criterio de Decisión</h6>
                    <p class="mb-2">
                        Se utilizó un nivel de significancia <strong>α = ${anova.alpha}</strong> (${((1 - anova.alpha) * 100).toFixed(0)}% de confianza).
                    </p>
                    <p class="mb-0">
                        <strong>Regla:</strong> Si F<sub>calculado</sub> > F<sub>crítico</sub> (o p-valor < α), se rechaza H₀.
                    </p>
                </div>
                
                ${overallReject ? `
                <div class="alert alert-warning mt-3">
                    <h6><i class="fas fa-exclamation-triangle me-2"></i>Recomendación</h6>
                    <p class="mb-0">
                        Se recomienda realizar pruebas de comparación múltiple (Tukey, Bonferroni, etc.) 
                        para identificar específicamente qué tratamientos difieren entre sí.
                    </p>
                </div>
                ` : ''}
            </div>
        `;

    container.innerHTML = html;
}

/**
 * Genera interpretaciones - PARTE 1
 */
function generateInterpretations(anova) {
    // Interpretación estadística
    const statInterpretation = document.getElementById('statistical-interpretation');
    if (statInterpretation) {
        let html = `
                <div class="interpretation-item animate__animated animate__fadeInUp">
                    <h5><i class="fas fa-chart-bar me-2"></i>Resultados del ANOVA ${anova.type === 'bifactorial' ? 'Bifactorial' : 'Trifactorial'}</h5>
                    <p>
                        El análisis evaluó <strong>${anova.N} observaciones</strong> distribuidas en 
                        ${anova.type === 'bifactorial' ?
                `${anova.factors.A.levels} niveles del Factor A y ${anova.factors.B.levels} niveles del Factor B` :
                `una estructura ${anova.factors.A.levels}×${anova.factors.B.levels}×${anova.factors.C.levels} (A×B×C)`}.
                    </p>
                    
                    <div class="metric-highlight">
                        <h6><i class="fas fa-percentage me-2"></i>Varianza Explicada</h6>
                        <div class="progress" style="height: 30px;">
                            <div class="progress-bar bg-primary" role="progressbar" 
                                style="width: ${(anova.rSquared * 100).toFixed(0)}%;" 
                                aria-valuenow="${(anova.rSquared * 100).toFixed(0)}" 
                                aria-valuemin="0" aria-valuemax="100">
                                <strong>${(anova.rSquared * 100).toFixed(2)}%</strong>
                            </div>
                        </div>
                        <p class="mt-2 mb-0">
                            El modelo explica el <strong>${(anova.rSquared * 100).toFixed(2)}%</strong> 
                            de la variabilidad total en el rendimiento (R² = ${anova.rSquared.toFixed(4)}).
                        </p>
                    </div>
                    
                    <div class="metric-highlight mt-3">
                        <h6><i class="fas fa-crosshairs me-2"></i>Precisión Experimental</h6>
                        <p>
                            El coeficiente de variación es <strong>${anova.cv.toFixed(2)}%</strong>, 
                            indicando <strong class="text-${anova.cv < 15 ? 'success' : anova.cv < 25 ? 'primary' : 'warning'}">
                            ${anova.cv < 15 ? 'EXCELENTE' : anova.cv < 25 ? 'BUENA' : 'ACEPTABLE'}</strong> 
                            precisión experimental.
                        </p>
                        <div class="cv-scale">
                            <div class="cv-marker" style="left: ${Math.min(anova.cv, 30) / 30 * 100}%;"></div>
                            <div class="cv-ranges">
                                <span class="cv-excellent">0-15% Excelente</span>
                                <span class="cv-good">15-25% Bueno</span>
                                <span class="cv-acceptable">25-30% Aceptable</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="interpretation-item animate__animated animate__fadeInUp animate__delay-1s">
                    <h5><i class="fas fa-microscope me-2"></i>Efectos Principales</h5>
                    <ul class="effects-list">
                        <li class="${anova.anovaTable.factorA.significant ? 'significant-effect' : 'not-significant-effect'}">
                            <div class="effect-header">
                                <i class="fas ${anova.anovaTable.factorA.significant ? 'fa-check-circle text-danger' : 'fa-times-circle text-muted'}"></i>
                                <strong>Factor A - Variedad de Quinua</strong>
                            </div>
                            <p>${anova.anovaTable.factorA.significant ?
                `Se encontraron <strong>diferencias significativas</strong> (F = ${anova.anovaTable.factorA.F.toFixed(2)}, p < ${anova.alpha}). 
                                Las variedades de quinua evaluadas producen rendimientos estadísticamente diferentes. La mejor variedad fue 
                                <strong>${Object.entries(anova.means.factorA).reduce((a, b) => a[1] > b[1] ? a : b)[0]}</strong> 
                                con ${Object.entries(anova.means.factorA).reduce((a, b) => a[1] > b[1] ? a : b)[1].toFixed(3)} TM/ha.` :
                `No se encontraron diferencias significativas (F = ${anova.anovaTable.factorA.F.toFixed(2)}, p > ${anova.alpha}). 
                                Las variedades evaluadas tienen rendimientos estadísticamente similares.`}
                            </p>
                        </li>
                        <li class="${anova.anovaTable.factorB.significant ? 'significant-effect' : 'not-significant-effect'}">
                            <div class="effect-header">
                                <i class="fas ${anova.anovaTable.factorB.significant ? 'fa-check-circle text-danger' : 'fa-times-circle text-muted'}"></i>
                                <strong>Factor B - Tipo de Fertilizante</strong>
                            </div>
                            <p>${anova.anovaTable.factorB.significant ?
                `Se encontraron <strong>diferencias significativas</strong> (F = ${anova.anovaTable.factorB.F.toFixed(2)}, p < ${anova.alpha}). 
                                El tipo de fertilización afecta significativamente el rendimiento. El mejor fertilizante fue 
                                <strong>${Object.entries(anova.means.factorB).reduce((a, b) => a[1] > b[1] ? a : b)[0]}</strong> 
                                con ${Object.entries(anova.means.factorB).reduce((a, b) => a[1] > b[1] ? a : b)[1].toFixed(3)} TM/ha.` :
                `No se encontraron diferencias significativas (F = ${anova.anovaTable.factorB.F.toFixed(2)}, p > ${anova.alpha}). 
                                Los diferentes fertilizantes producen efectos similares.`}
                            </p>
                        </li>
                    </ul>
                </div>
            `;

        statInterpretation.innerHTML = html;
    }

    // Interpretación práctica
    const practInterpretation = document.getElementById('practical-interpretation');
    if (practInterpretation) {
        const bestVariety = Object.entries(anova.means.factorA).reduce((a, b) => a[1] > b[1] ? a : b);
        const bestFert = Object.entries(anova.means.factorB).reduce((a, b) => a[1] > b[1] ? a : b);
        const worstVariety = Object.entries(anova.means.factorA).reduce((a, b) => a[1] < b[1] ? a : b);

        const improvement = ((bestVariety[1] - worstVariety[1]) / worstVariety[1] * 100);

        let html = `
                <div class="interpretation-item animate__animated animate__fadeInUp">
                    <h5><i class="fas fa-tractor me-2"></i>Implicaciones Agronómicas</h5>
                    <p class="lead">Para los productores de quinua en la región de Puno:</p>
                    
                    <div class="practical-recommendations">
            `;

        if (anova.anovaTable.factorA.significant) {
            html += `
                    <div class="recommendation-box">
                        <div class="recommendation-icon">
                            <i class="fas fa-seedling"></i>
                        </div>
                        <div class="recommendation-content">
                            <h6>Selección de Variedad</h6>
                            <p>
                                La variedad <strong>${bestVariety[0]}</strong> mostró el mejor rendimiento promedio 
                                (<strong>${bestVariety[1].toFixed(3)} TM/ha</strong>), siendo 
                                <strong>${improvement.toFixed(1)}% superior</strong> a la variedad de menor rendimiento.
                            </p>
                            <div class="alert alert-success mb-0">
                                <i class="fas fa-lightbulb me-2"></i>
                                <strong>Recomendación:</strong> Priorizar esta variedad para siembras comerciales 
                                y establecer parcelas demostrativas para transferencia tecnológica.
                            </div>
                        </div>
                    </div>
                `;
        }

        if (anova.anovaTable.factorB.significant) {
            html += `
                    <div class="recommendation-box">
                        <div class="recommendation-icon">
                            <i class="fas fa-flask"></i>
                        </div>
                        <div class="recommendation-content">
                            <h6>Manejo de Fertilización</h6>
                            <p>
                                El fertilizante <strong>${bestFert[0]}</strong> resultó en el mayor rendimiento 
                                (<strong>${bestFert[1].toFixed(3)} TM/ha</strong>).
                            </p>
                            <div class="alert alert-info mb-0">
                                <i class="fas fa-calculator me-2"></i>
                                <strong>Análisis económico sugerido:</strong> Evaluar relación costo-beneficio 
                                considerando precio del fertilizante vs. incremento en producción.
                            </div>
                        </div>
                    </div>
                `;
        }

        if (anova.anovaTable.interaction && anova.anovaTable.interaction.significant) {
            html += `
                    <div class="recommendation-box warning">
                        <div class="recommendation-icon">
                            <i class="fas fa-exchange-alt"></i>
                        </div>
                        <div class="recommendation-content">
                            <h6>Interacciones Importantes</h6>
                            <p>
                                <strong>¡ATENCIÓN!</strong> Existe una interacción significativa entre variedad y fertilizante.
                            </p>
                            <div class="alert alert-warning mb-0">
                                <i class="fas fa-exclamation-triangle me-2"></i>
                                Esto significa que la mejor combinación debe evaluarse específicamente. 
                                El efecto de un factor <strong>depende del nivel del otro</strong>.
                            </div>
                        </div>
                    </div>
                `;
        }

        html += `
                    </div>
                </div>
                
                <div class="interpretation-item animate__animated animate__fadeInUp animate__delay-1s">
                    <h5><i class="fas fa-dollar-sign me-2"></i>Impacto Económico Estimado</h5>
                    <div class="economic-analysis">
                        <div class="row g-3">
                            <div class="col-md-6">
                                <div class="economic-card">
                                    <h6>Rendimiento Promedio</h6>
                                    <p class="economic-value">${anova.grandMean.toFixed(3)} TM/ha</p>
                                    <small class="text-muted">Media general del experimento</small>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="economic-card">
                                    <h6>Ingreso Bruto Estimado*</h6>
                                    <p class="economic-value">S/. ${(anova.grandMean * 4000).toFixed(0)}/ha</p>
                                    <small class="text-muted">*Precio referencial: S/. 4,000/TM</small>
                                </div>
                            </div>
                            ${anova.anovaTable.factorA.significant ? `
                            <div class="col-md-12">
                                <div class="economic-card highlight">
                                    <h6>Potencial de Mejora</h6>
                                    <p class="economic-value">+S/. ${((bestVariety[1] - anova.grandMean) * 4000).toFixed(0)}/ha</p>
                                    <small class="text-muted">
                                        Ingreso adicional usando la mejor variedad vs. promedio general
                                    </small>
                                </div>
                            </div>
                            ` : ''}
                        </div>
                        <p class="mt-3 text-center">
                            <i class="fas fa-info-circle me-2"></i>
                            <em>Para 85,000 familias productoras en Puno con promedio de 1 ha cada una, 
                            esto representa un potencial de mejora de ingresos a nivel regional.</em>
                        </p>
                    </div>
                </div>
            `;

        practInterpretation.innerHTML = html;
    }

    // Interpretación del modelo
    generateModelInterpretation(anova);

    // Interpretación de interacciones
    generateInteractionInterpretation(anova);
}

/**
 * Genera interpretación del modelo
 */
function generateModelInterpretation(anova) {
    const modelInterpretation = document.getElementById('model-interpretation');
    if (!modelInterpretation) return;

    const modelDescriptions = {
        3: {
            name: 'Balanceado Completo',
            description: 'Diseño ideal con estructura perfectamente balanceada',
            advantages: [
                'Máxima eficiencia estadística',
                'Cálculos simplificados y directos',
                'Mayor potencia de prueba',
                'Interpretación intuitiva de resultados',
                'Óptimo para condiciones controladas'
            ],
            limitations: [
                'Requiere planificación rigurosa',
                'Difícil mantener balance en campo',
                'Poco flexible ante pérdidas de datos',
                'Menos realista para producción comercial'
            ],
            icon: 'fa-balance-scale',
            color: 'success'
        },
        4: {
            name: 'Mixto Tipo 1',
            description: 'Balance en repeticiones, flexible en submuestras',
            advantages: [
                'Flexible en submuestreo',
                'Refleja variabilidad en mediciones',
                'Buena eficiencia estadística',
                'Aplicable a datos de laboratorio'
            ],
            limitations: [
                'Cálculos más complejos que Modelo 3',
                'Requiere ponderación en algunos análisis',
                'Menor eficiencia que diseño completamente balanceado'
            ],
            icon: 'fa-chart-mixed',
            color: 'primary'
        },
        5: {
            name: 'Mixto Tipo 2',
            description: 'Permite pérdidas en unidades experimentales',
            advantages: [
                'Tolerante a pérdida de unidades',
                'Realista para condiciones de campo',
                'No descarta tratamientos completos',
                'Balance en submuestreo mantiene precisión'
            ],
            limitations: [
                'Requiere ponderación en análisis',
                'Menor precisión en estimaciones',
                'Mayor complejidad interpretativa'
            ],
            icon: 'fa-random',
            color: 'info'
        },
        6: {
            name: 'No Balanceado Completo',
            description: 'Máxima flexibilidad, refleja datos reales',
            advantages: [
                'Máxima flexibilidad',
                'No se descartan datos',
                'Refleja condiciones reales de campo',
                'Aplicable a datos históricos',
                'Útil cuando el balance es imposible'
            ],
            limitations: [
                'Menor potencia estadística',
                'Interpretación más compleja',
                'Mayor error estándar',
                'Requiere métodos avanzados de estimación',
                'Dificultad en pruebas post-hoc'
            ],
            icon: 'fa-project-diagram',
            color: 'warning'
        }
    };

    const modelInfo = modelDescriptions[selectedModel];

    let html = `
            <div class="interpretation-item animate__animated animate__fadeInUp">
                <div class="model-header">
                    <div class="model-icon-large">
                        <i class="fas ${modelInfo.icon}"></i>
                    </div>
                    <div>
                        <h5><i class="fas fa-cogs me-2"></i>Modelo ${selectedModel}: ${modelInfo.name}</h5>
                        <p class="lead mb-0">${modelInfo.description}</p>
                    </div>
                </div>
                
                <div class="model-analysis mt-4">
                    <p>
                        Este experimento utilizó un <strong>Diseño Completamente al Azar ${modelInfo.name}</strong> 
                        para evaluar el rendimiento de quinua. La estructura del diseño permite una aleatorización 
                        completa de los tratamientos a las unidades experimentales.
                    </p>
                    
                    <div class="row mt-4 g-4">
                        <div class="col-md-6">
                            <div class="advantages-box">
                                <h6 class="text-success">
                                    <i class="fas fa-plus-circle me-2"></i>Ventajas del Modelo
                                </h6>
                                <ul class="styled-list">
                                    ${modelInfo.advantages.map(adv =>
        `<li><i class="fas fa-check text-success me-2"></i>${adv}</li>`
    ).join('')}
                                </ul>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="limitations-box">
                                <h6 class="text-warning">
                                    <i class="fas fa-exclamation-triangle me-2"></i>Limitaciones
                                </h6>
                                <ul class="styled-list">
                                    ${modelInfo.limitations.map(lim =>
        `<li><i class="fas fa-minus text-warning me-2"></i>${lim}</li>`
    ).join('')}
                                </ul>
                            </div>
                        </div>
                    </div>
                    
                    <div class="model-suitability mt-4">
                        <h6><i class="fas fa-thumbs-up me-2"></i>Idoneidad para este Estudio</h6>
                        <div class="alert alert-${modelInfo.color}">
                            ${selectedModel === 3 ?
            `<strong>ÓPTIMO:</strong> Este modelo es ideal dado que el experimento fue planificado 
                                y ejecutado bajo condiciones controladas, maximizando la eficiencia estadística.` :
            selectedModel === 4 ?
                `<strong>APROPIADO:</strong> Este modelo equilibra control experimental con flexibilidad 
                                en el submuestreo, adecuado para mediciones repetidas con variabilidad natural.` :
                selectedModel === 5 ?
                    `<strong>REALISTA:</strong> Este modelo representa un balance entre rigor experimental 
                                y realismo de campo, apropiado cuando ocurren pérdidas inevitables.` :
                    `<strong>FLEXIBLE:</strong> Este modelo es el más apropiado cuando se trabaja con datos 
                                de campo donde las pérdidas y variabilidad son inevitables, sacrificando algo de 
                                eficiencia por mayor aplicabilidad práctica.`}
                        </div>
                    </div>
                    
                    <div class="model-metrics mt-4">
                        <h6><i class="fas fa-chart-bar me-2"></i>Métricas del Modelo Aplicado</h6>
                        <div class="row g-3">
                            <div class="col-md-4">
                                <div class="metric-item">
                                    <span class="metric-label">Observaciones:</span>
                                    <span class="metric-value">${anova.N}</span>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="metric-item">
                                    <span class="metric-label">Grados de Libertad Error:</span>
                                    <span class="metric-value">${anova.anovaTable.error.df}</span>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="metric-item">
                                    <span class="metric-label">Potencia relativa:</span>
                                    <span class="metric-value">${selectedModel === 3 ? '100%' : selectedModel <= 5 ? '85-95%' : '70-85%'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

    modelInterpretation.innerHTML = html;
}

/**
 * Genera interpretación de interacciones
 */
function generateInteractionInterpretation(anova) {
    const interactionInterpretation = document.getElementById('interaction-interpretation');
    if (!interactionInterpretation || !anova.anovaTable.interaction) return;

    let html = `
            <div class="interpretation-item animate__animated animate__fadeInUp">
                <h5><i class="fas fa-exchange-alt me-2"></i>Análisis de Interacciones Factoriales</h5>
                
                ${anova.anovaTable.interaction.significant ? `
                <div class="alert alert-danger">
                    <h6><i class="fas fa-exclamation-triangle me-2"></i>Interacción Significativa Detectada</h6>
                    <p class="mb-2">
                        Se encontró una <strong>interacción significativa</strong> entre Variedad y Fertilizante 
                        (F = ${anova.anovaTable.interaction.F.toFixed(2)}, p < ${anova.alpha}).
                    </p>
                    <div class="interaction-explanation">
                        <p><strong>¿Qué significa esto?</strong></p>
                        <p>
                            El efecto del tipo de fertilizante sobre el rendimiento <strong>DEPENDE</strong> 
                            de la variedad de quinua utilizada (y viceversa). No existe una recomendación 
                            general válida para todos los casos.
                        </p>
                        <p class="mb-0">
                            <strong>Ejemplo práctico:</strong> Una variedad puede responder muy bien al fertilizante químico, 
                            mientras que otra variedad puede tener mejor rendimiento con fertilizante orgánico.
                        </p>
                    </div>
                    <div class="mt-3">
                        <h6><i class="fas fa-clipboard-check me-2"></i>Recomendaciones:</h6>
                        <ol>
                            <li>Realizar análisis de efectos simples para cada combinación</li>
                            <li>Identificar la combinación óptima variedad × fertilizante</li>
                            <li>Desarrollar guías técnicas específicas por combinación</li>
                            <li>NO hacer recomendaciones generales sobre un factor sin considerar el otro</li>
                        </ol>
                    </div>
                </div>
                ` : `
                <div class="alert alert-success">
                    <h6><i class="fas fa-check-circle me-2"></i>No Hay Interacción Significativa</h6>
                    <p class="mb-2">
                        No se encontró interacción significativa entre Variedad y Fertilizante 
                        (F = ${anova.anovaTable.interaction.F.toFixed(2)}, p > ${anova.alpha}).
                    </p>
                    <div class="interaction-explanation">
                        <p><strong>¿Qué significa esto?</strong></p>
                        <p>
                            El efecto de cada factor es <strong>INDEPENDIENTE</strong> del otro. 
                            Las líneas en el gráfico de interacciones serán aproximadamente paralelas.
                        </p>
                        <p class="mb-0">
                            <strong>Ventaja práctica:</strong> Las recomendaciones sobre variedad y fertilizante 
                            pueden hacerse por separado, simplificando la transferencia tecnológica.
                        </p>
                    </div>
                </div>
                `}
                
                <h6 class="mt-4"><i class="fas fa-table me-2"></i>Medias por Combinación Factorial</h6>
                <div class="table-responsive">
                    <table class="table table-bordered table-hover interaction-table">
                        <thead class="table-primary">
                            <tr>
                                <th>Variedad / Fertilizante</th>
                                ${Object.keys(anova.means.factorB).sort().map(b =>
        `<th class="text-center">${b}</th>`
    ).join('')}
                                <th class="text-center table-secondary">Media Variedad</th>
                            </tr>
                        </thead>
                        <tbody>
        `;

    Object.keys(anova.means.factorA).sort().forEach(a => {
        html += `<tr><td><strong>${a}</strong></td>`;
        let rowSum = 0;
        let rowCount = 0;

        Object.keys(anova.means.factorB).sort().forEach(b => {
            const key = `${a}_${b}`;
            const mean = anova.means.interaction ? (anova.means.interaction[key] || 0) : 0;
            rowSum += mean;
            rowCount++;

            // Determinar si es el máximo de la fila
            const isMax = mean === Math.max(...Object.keys(anova.means.factorB).map(bf =>
                anova.means.interaction ? (anova.means.interaction[`${a}_${bf}`] || 0) : 0
            ));

            html += `<td class="text-center ${isMax ? 'table-success fw-bold' : ''}">${mean.toFixed(3)}</td>`;
        });

        const rowMean = rowSum / rowCount;
        html += `<td class="text-center table-secondary"><strong>${rowMean.toFixed(3)}</strong></td>`;
        html += `</tr>`;
    });

    // Fila de medias por columna
    html += `<tr class="table-secondary"><td><strong>Media Fertilizante</strong></td>`;
    Object.keys(anova.means.factorB).sort().forEach(b => {
        html += `<td class="text-center"><strong>${anova.means.factorB[b].toFixed(3)}</strong></td>`;
    });
    html += `<td class="text-center table-dark"><strong>${anova.grandMean.toFixed(3)}</strong></td></tr>`;

    html += `
                        </tbody>
                    </table>
                </div>
                <p class="text-muted text-center">
                    <i class="fas fa-info-circle me-1"></i>
                    Las celdas en <span class="badge bg-success">verde</span> indican el mayor rendimiento para cada variedad.
                </p>
            </div>
        `;

    interactionInterpretation.innerHTML = html;
}

/**
 * Genera conclusiones - COMPLETO
 */
function generateConclusions(anova) {
    // Resumen ejecutivo
    const executiveSummary = document.getElementById('executive-summary');
    if (executiveSummary) {
        const anySignificant = anova.anovaTable.factorA.significant ||
            anova.anovaTable.factorB.significant ||
            (anova.anovaTable.interaction && anova.anovaTable.interaction.significant);

        let html = `
                <div class="summary-highlight animate__animated animate__fadeIn">
                    <h5><i class="fas fa-flag-checkered me-2"></i>Conclusión Principal</h5>
                    <p class="lead">
                        ${anySignificant ?
                `El estudio <strong>SÍ identificó diferencias significativas</strong> en el rendimiento de quinua. ` +
                `Los factores evaluados tienen un efecto importante sobre la producción y deben ser considerados ` +
                `en las recomendaciones técnicas para productores.` :
                `El estudio <strong>NO encontró diferencias significativas</strong> entre los tratamientos evaluados. ` +
                `Los factores estudiados no mostraron efectos sustanciales sobre el rendimiento en las condiciones ` +
                `del experimento.`}
                    </p>
                </div>
                
                <div class="row mt-4 g-3">
                    <div class="col-md-3">
                        <div class="summary-stat animate__animated animate__fadeInUp">
                            <i class="fas fa-chart-line fa-2x text-primary mb-2"></i>
                            <h3>${anova.grandMean.toFixed(2)}</h3>
                            <p>Rendimiento Promedio (TM/ha)</p>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="summary-stat animate__animated animate__fadeInUp animate__delay-1s">
                            <i class="fas fa-percentage fa-2x text-success mb-2"></i>
                        <h3>${(anova.rSquared * 100).toFixed(1)}%</h3>
                        <p>Varianza Explicada (R²)</p>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="summary-stat animate__animated animate__fadeInUp animate__delay-2s">
                        <i class="fas fa-database fa-2x text-info mb-2"></i>
                        <h3>${anova.N}</h3>
                        <p>Observaciones Totales</p>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="summary-stat animate__animated animate__fadeInUp animate__delay-3s">
                        <i class="fas fa-crosshairs fa-2x text-warning mb-2"></i>
                        <h3>${anova.cv.toFixed(1)}%</h3>
                        <p>Coeficiente de Variación</p>
                    </div>
                </div>
            </div>
            
            <div class="key-findings mt-4 animate__animated animate__fadeInUp animate__delay-4s">
                <h6><i class="fas fa-star me-2 text-warning"></i>Hallazgos Clave:</h6>
                <ul>
                    ${anova.anovaTable.factorA.significant ?
                `<li><i class="fas fa-check-circle text-success me-2"></i>
                        Las variedades de quinua evaluadas <strong>difieren significativamente</strong> en su rendimiento.</li>` :
                `<li><i class="fas fa-times-circle text-muted me-2"></i>
                        Las variedades de quinua no mostraron diferencias significativas.</li>`}
                    ${anova.anovaTable.factorB.significant ?
                `<li><i class="fas fa-check-circle text-success me-2"></i>
                        El tipo de fertilización tiene un <strong>impacto significativo</strong> en la producción.</li>` :
                `<li><i class="fas fa-times-circle text-muted me-2"></i>
                        Los tipos de fertilización no difieren significativamente.</li>`}
                    ${anova.anovaTable.interaction && anova.anovaTable.interaction.significant ?
                `<li><i class="fas fa-exclamation-triangle text-warning me-2"></i>
                        Existe <strong>interacción significativa</strong> entre variedad y fertilizante.</li>` :
                anova.anovaTable.interaction ?
                    `<li><i class="fas fa-info-circle text-info me-2"></i>
                        No hay interacción significativa - los factores actúan independientemente.</li>` : ''}
                    <li><i class="fas fa-medal text-${anova.cv < 15 ? 'success' : anova.cv < 25 ? 'primary' : 'warning'} me-2"></i>
                    La precisión experimental fue <strong>${anova.cv < 15 ? 'EXCELENTE' : anova.cv < 25 ? 'BUENA' : 'ACEPTABLE'}</strong> 
                    (CV = ${anova.cv.toFixed(2)}%).</li>
                    <li><i class="fas fa-chart-pie text-primary me-2"></i>
                    El modelo explica el <strong>${(anova.rSquared * 100).toFixed(1)}%</strong> de la variabilidad observada.</li>
                </ul>
            </div>
        `;

        executiveSummary.innerHTML = html;
    }

    // Conclusiones principales
    const conclusionsContent = document.getElementById('conclusions-content');
    if (conclusionsContent) {
        let conclusions = [];
        let conclusionNumber = 1;

        // Conclusión sobre Factor A
        if (anova.anovaTable.factorA.significant) {
            const bestVariety = Object.entries(anova.means.factorA).reduce((a, b) => a[1] > b[1] ? a : b);
            const worstVariety = Object.entries(anova.means.factorA).reduce((a, b) => a[1] < b[1] ? a : b);
            const difference = ((bestVariety[1] - worstVariety[1]) / worstVariety[1] * 100).toFixed(1);

            conclusions.push({
                number: conclusionNumber++,
                text: `La <strong>variedad de quinua tiene un efecto significativo</strong> sobre el rendimiento 
                      (F = ${anova.anovaTable.factorA.F.toFixed(2)}, p < ${anova.alpha}). La variedad 
                      <strong>${bestVariety[0]}</strong> presentó el mayor rendimiento promedio con 
                      <strong>${bestVariety[1].toFixed(3)} TM/ha</strong>, superando en un <strong>${difference}%</strong> 
                      a la variedad de menor rendimiento (${worstVariety[0]}: ${worstVariety[1].toFixed(3)} TM/ha).`,
                icon: 'fa-seedling',
                color: 'success'
            });
        } else {
            conclusions.push({
                number: conclusionNumber++,
                text: `<strong>No se encontraron diferencias significativas</strong> entre las variedades de quinua 
                      evaluadas (F = ${anova.anovaTable.factorA.F.toFixed(2)}, p > ${anova.alpha}). Todas las 
                      variedades mostraron rendimientos estadísticamente similares, con una media general de 
                      <strong>${anova.grandMean.toFixed(3)} TM/ha</strong>.`,
                icon: 'fa-equals',
                color: 'info'
            });
        }

        // Conclusión sobre Factor B
        if (anova.anovaTable.factorB.significant) {
            const bestFert = Object.entries(anova.means.factorB).reduce((a, b) => a[1] > b[1] ? a : b);
            conclusions.push({
                number: conclusionNumber++,
                text: `El <strong>tipo de fertilización influye significativamente</strong> en la producción de quinua 
                      (F = ${anova.anovaTable.factorB.F.toFixed(2)}, p < ${anova.alpha}). El fertilizante 
                      <strong>${bestFert[0]}</strong> resultó en el mayor rendimiento 
                      (<strong>${bestFert[1].toFixed(3)} TM/ha</strong>), demostrando su efectividad en las 
                      condiciones del altiplano puneño.`,
                icon: 'fa-flask',
                color: 'success'
            });
        } else {
            conclusions.push({
                number: conclusionNumber++,
                text: `Los diferentes tipos de fertilización evaluados <strong>no mostraron diferencias significativas</strong> 
                      en su efecto sobre el rendimiento (F = ${anova.anovaTable.factorB.F.toFixed(2)}, p > ${anova.alpha}). 
                      Esto sugiere que, en las condiciones estudiadas, los tres tipos de fertilización producen 
                      resultados comparables.`,
                icon: 'fa-equals',
                color: 'info'
            });
        }

        // Conclusión sobre Interacción
        if (anova.anovaTable.interaction) {
            if (anova.anovaTable.interaction.significant) {
                conclusions.push({
                    number: conclusionNumber++,
                    text: `Se detectó una <strong>interacción significativa</strong> entre variedad y tipo de fertilizante 
                          (F = ${anova.anovaTable.interaction.F.toFixed(2)}, p < ${anova.alpha}). Esto indica que el 
                          efecto del fertilizante <strong>varía según la variedad</strong> utilizada, requiriendo 
                          recomendaciones específicas para cada combinación variedad-fertilizante en lugar de 
                          recomendaciones generales.`,
                    icon: 'fa-exchange-alt',
                    color: 'warning'
                });
            } else {
                conclusions.push({
                    number: conclusionNumber++,
                    text: `<strong>No se encontró interacción significativa</strong> entre variedad y fertilizante 
                          (F = ${anova.anovaTable.interaction.F.toFixed(2)}, p > ${anova.alpha}), lo que permite 
                          hacer <strong>recomendaciones independientes</strong> para cada factor sin considerar 
                          su combinación, simplificando la transferencia tecnológica.`,
                    icon: 'fa-check-double',
                    color: 'success'
                });
            }
        }

        // Conclusión sobre el modelo
        conclusions.push({
            number: conclusionNumber++,
            text: `El modelo experimental utilizado (<strong>Modelo ${selectedModel}</strong>) explicó el 
                  <strong>${(anova.rSquared * 100).toFixed(2)}%</strong> de la variabilidad observada en el rendimiento, 
                  con un coeficiente de variación de <strong>${anova.cv.toFixed(2)}%</strong>, reflejando 
                  ${anova.cv < 15 ? 'un <strong>control experimental excelente</strong>' :
                    anova.cv < 25 ? 'un <strong>buen control experimental</strong>' :
                        'un <strong>control experimental aceptable</strong>'} y validando la confiabilidad de los resultados.`,
            icon: 'fa-chart-pie',
            color: 'primary'
        });

        // Conclusión sobre aplicabilidad
        conclusions.push({
            number: conclusionNumber++,
            text: `Los resultados obtenidos son <strong>aplicables a las condiciones agroecológicas</strong> del 
                  altiplano puneño entre 3,800 y 4,100 msnm, pudiendo servir como referencia para programas de 
                  extensión agrícola, políticas de desarrollo rural y toma de decisiones de los productores en la región.`,
            icon: 'fa-map-marked-alt',
            color: 'info'
        });

        let html = '';
        conclusions.forEach(conc => {
            html += `
                <div class="conclusion-item animate__animated animate__fadeInLeft" style="animation-delay: ${(conc.number - 1) * 0.1}s">
                    <div class="conclusion-badge">
                        <div class="conclusion-number bg-${conc.color}">${conc.number}</div>
                    </div>
                    <div class="conclusion-content">
                        <div class="conclusion-icon text-${conc.color}">
                            <i class="fas ${conc.icon}"></i>
                        </div>
                        <p>${conc.text}</p>
                    </div>
                </div>
            `;
        });

        conclusionsContent.innerHTML = html;
    }

    // Recomendaciones
    generateRecommendations(anova);

    // Hallazgos clave
    generateKeyFindings(anova);

    // Limitaciones y futuras investigaciones
    generateLimitationsAndFuture(anova);
}

/**
 * Genera recomendaciones
 */
function generateRecommendations(anova) {
    const recommendationsContent = document.getElementById('recommendations-content');
    if (!recommendationsContent) return;

    let recommendations = [];
    let recNumber = 1;

    // Recomendación sobre variedad
    if (anova.anovaTable.factorA.significant) {
        const bestVariety = Object.entries(anova.means.factorA).reduce((a, b) => a[1] > b[1] ? a : b);
        recommendations.push({
            number: recNumber++,
            text: `<strong>Priorizar la variedad ${bestVariety[0]}</strong> en programas de producción comercial 
                  de quinua, dado su rendimiento superior demostrado (${bestVariety[1].toFixed(3)} TM/ha). Establecer 
                  <strong>parcelas demostrativas</strong> en diferentes zonas agroecológicas de Puno para capacitar 
                  a productores en su manejo agronómico específico y validar resultados a nivel de productor.`,
            icon: 'fa-seedling',
            priority: 'alta'
        });
    }

    // Recomendación sobre fertilizante
    if (anova.anovaTable.factorB.significant) {
        const bestFert = Object.entries(anova.means.factorB).reduce((a, b) => a[1] > b[1] ? a : b);
        recommendations.push({
            number: recNumber++,
            text: `Implementar el uso de fertilización <strong>${bestFert[0]}</strong> como estrategia principal 
                  para maximizar rendimientos. Realizar un <strong>análisis económico costo-beneficio detallado</strong> 
                  considerando los precios locales de fertilizantes y quinua, costos de aplicación, y disponibilidad 
                  en la región para validar la viabilidad económica de esta recomendación para pequeños productores.`,
            icon: 'fa-flask',
            priority: 'alta'
        });
    }

    // Recomendación sobre interacción
    if (anova.anovaTable.interaction && anova.anovaTable.interaction.significant) {
        recommendations.push({
            number: recNumber++,
            text: `Desarrollar <strong>guías técnicas específicas</strong> para cada combinación variedad-fertilizante, 
                  ya que la interacción significativa indica que no existe una recomendación única válida para todos 
                  los casos. Realizar <strong>ensayos adaptativos</strong> en diferentes zonas agroecológicas de Puno 
                  (circunlacustre, suni, puna) para validar las mejores combinaciones localmente.`,
            icon: 'fa-map-signs',
            priority: 'alta'
        });
    }

    // Recomendación sobre continuidad de investigación
    recommendations.push({
        number: recNumber++,
        text: `Continuar la investigación con <strong>diseños experimentales más complejos</strong> que incluyan 
              factores adicionales como densidad de siembra (50,000 - 120,000 plantas/ha), época de siembra 
              (septiembre-noviembre), sistemas de riego (secano, riego complementario), y control de plagas y 
              enfermedades para desarrollar <strong>paquetes tecnológicos integrales</strong>.`,
        icon: 'fa-microscope',
        priority: 'media'
    });

    // Recomendación sobre seguimiento
    recommendations.push({
        number: recNumber++,
        text: `Establecer un <strong>programa de seguimiento a largo plazo</strong> (3-5 años) para evaluar la 
              sostenibilidad de las prácticas recomendadas, incluyendo análisis de fertilidad del suelo, sanidad 
              del cultivo, cambio climático, viabilidad económica, y aceptación por parte de pequeños productores 
              organizados en cooperativas.`,
        icon: 'fa-chart-line',
        priority: 'media'
    });

    // Recomendación sobre capacitación
    recommendations.push({
        number: recNumber++,
        text: `Capacitar a <strong>extensionistas agrícolas y líderes campesinos</strong> en la interpretación de 
              resultados experimentales, principios de diseño experimental, y toma de decisiones basada en evidencia. 
              Implementar un sistema de <strong>Escuelas de Campo para Agricultores (ECAs)</strong> enfocadas en 
              quinua en las principales zonas productoras.`,
        icon: 'fa-chalkboard-teacher',
        priority: 'alta'
    });

    // Recomendación sobre comercialización
    recommendations.push({
        number: recNumber++,
        text: `Fortalecer las <strong>cadenas de valor de quinua</strong> vinculando la mejora en rendimiento con 
              mejores precios de venta. Promover la <strong>certificación orgánica</strong> y denominación de origen 
              para quinua del altiplano puneño, lo que puede incrementar el valor agregado y acceso a mercados 
              internacionales exigentes.`,
        icon: 'fa-dollar-sign',
        priority: 'media'
    });

    let html = '';
    recommendations.forEach(rec => {
        const priorityColors = {
            'alta': 'danger',
            'media': 'warning',
            'baja': 'info'
        };

        html += `
            <div class="recommendation-item animate__animated animate__fadeInRight" style="animation-delay: ${(rec.number - 1) * 0.1}s">
                <div class="recommendation-badge">
                    <div class="recommendation-number bg-${priorityColors[rec.priority]}">${rec.number}</div>
                    <span class="priority-badge badge bg-${priorityColors[rec.priority]}">
                        ${rec.priority.toUpperCase()}
                    </span>
                </div>
                <div class="recommendation-content">
                    <div class="recommendation-icon text-${priorityColors[rec.priority]}">
                        <i class="fas ${rec.icon}"></i>
                    </div>
                    <p>${rec.text}</p>
                </div>
            </div>
        `;
    });

    recommendationsContent.innerHTML = html;
}

/**
 * Genera hallazgos clave
 */
function generateKeyFindings(anova) {
    const keyFindings = document.getElementById('key-findings');
    if (!keyFindings) return;

    const bestTreatment = Object.entries(anova.means.interaction || anova.means.factorA)
        .reduce((a, b) => a[1] > b[1] ? a : b);

    const findings = [
        {
            icon: 'fa-trophy',
            iconColor: 'warning',
            title: 'Mejor Tratamiento',
            value: bestTreatment[0],
            subtitle: `${bestTreatment[1].toFixed(3)} TM/ha`,
            description: 'Combinación con mayor rendimiento'
        },
        {
            icon: 'fa-chart-line',
            iconColor: 'success',
            title: 'Rango de Rendimiento',
            value: `${Math.min(...Object.values(anova.means.factorA)).toFixed(2)} - ${Math.max(...Object.values(anova.means.factorA)).toFixed(2)}`,
            subtitle: 'TM/ha',
            description: 'Variación entre tratamientos'
        },
        {
            icon: 'fa-crosshairs',
            iconColor: 'primary',
            title: 'Precisión Experimental',
            value: anova.cv < 15 ? 'Excelente' : anova.cv < 25 ? 'Buena' : 'Aceptable',
            subtitle: `CV = ${anova.cv.toFixed(2)}%`,
            description: 'Calidad del experimento'
        },
        {
            icon: 'fa-check-double',
            iconColor: 'info',
            title: 'Efectos Significativos',
            value: (anova.anovaTable.factorA.significant ? 1 : 0) +
                (anova.anovaTable.factorB.significant ? 1 : 0) +
                (anova.anovaTable.interaction?.significant ? 1 : 0),
            subtitle: `de ${anova.anovaTable.interaction ? '3' : '2'} factores`,
            description: 'Factores con efecto significativo'
        }
    ];

    let html = '';
    findings.forEach((finding, index) => {
        html += `
            <div class="col-md-3">
                <div class="finding-item animate__animated animate__zoomIn" style="animation-delay: ${index * 0.15}s">
                    <div class="finding-icon">
                        <i class="fas ${finding.icon} text-${finding.iconColor}"></i>
                    </div>
                    <h5>${finding.title}</h5>
                    <div class="finding-value">${finding.value}</div>
                    <div class="finding-subtitle">${finding.subtitle}</div>
                    <p class="text-muted">${finding.description}</p>
                </div>
            </div>
        `;
    });

    keyFindings.innerHTML = html;
}

/**
 * Genera limitaciones y futuras investigaciones
 */
function generateLimitationsAndFuture(anova) {
    // Limitaciones
    const limitationsList = document.getElementById('limitations-list');
    if (limitationsList) {
        const limitations = [
            'Los datos fueron generados de manera simulada con parámetros realistas, pero pueden no reflejar completamente toda la variabilidad presente en condiciones reales de campo.',
            `El estudio se limitó a condiciones específicas del altiplano puneño (3,800-4,100 msnm) durante una temporada agrícola, por lo que la extrapolación a otras regiones o épocas requiere validación adicional.`,
            `El Modelo ${selectedModel} ${selectedModel > 3 ? 'presenta desbalance en las observaciones, lo que puede reducir' : 'requiere balance perfecto, lo que puede limitar'} su aplicabilidad en situaciones de campo menos controladas.`,
            'No se evaluaron otros factores agronómicos importantes como el efecto de plagas (polilla de la quinua, aves), enfermedades (mildiu), malezas, o la variabilidad climática interanual (heladas, sequías).',
            'El análisis no incluyó evaluaciones de calidad nutricional (contenido de proteína, aminoácidos, saponinas) ni de rentabilidad económica detallada que son cruciales para la toma de decisiones de productores.',
            `El coeficiente de variación de ${anova.cv.toFixed(2)}% sugiere ${anova.cv > 20 ? 'que existe variabilidad no explicada que podría reducirse con mejor control experimental o' : ''} la necesidad de considerar covariables adicionales en futuros estudios.`
        ];

        let html = '';
        limitations.forEach((lim, index) => {
            html += `
                <li class="animate__animated animate__fadeInLeft" style="animation-delay: ${index * 0.1}s">
                    <i class="fas fa-exclamation-circle me-2 text-warning"></i>${lim}
                </li>
            `;
        });

        limitationsList.innerHTML = html;
    }

    // Investigación futura
    const futureResearchList = document.getElementById('future-research-list');
    if (futureResearchList) {
        const futureResearch = [
            'Evaluar el <strong>efecto de factores climáticos</strong> (temperatura, precipitación, radiación solar, heladas) sobre el rendimiento mediante diseños multifactoriales que incluyan años como factor de bloqueo.',
            'Realizar <strong>estudios de largo plazo (5-10 años)</strong> para evaluar la sostenibilidad agronómica, económica y ambiental de las prácticas recomendadas, incluyendo análisis de rotación de cultivos y manejo de suelos.',
            'Incorporar <strong>análisis económico detallado</strong> con costos de producción actualizados, análisis de sensibilidad a precios, punto de equilibrio, y evaluación de riesgo para diferentes tamaños de productores.',
            'Evaluar la <strong>calidad nutricional y funcional</strong> de la quinua producida bajo diferentes tratamientos, incluyendo contenido de proteínas, perfil de aminoácidos, saponinas, y compuestos bioactivos.',
            'Estudiar el efecto de <strong>prácticas agroecológicas</strong> (rotación con leguminosas, abonos verdes, biocontroladores, asociación de cultivos) y su comparación con manejo convencional en términos de rendimiento y sostenibilidad.',
            'Implementar <strong>diseños en bloques completos al azar</strong> o diseños de parcelas divididas para controlar mejor la variabilidad espacial del suelo y topografía característica del altiplano.',
            'Desarrollar <strong>modelos predictivos</strong> que integren variables edáficas (textura, pH, materia orgánica), climáticas (temperatura, lluvia) y de manejo (densidad, fertilización) para optimizar recomendaciones sitio-específicas.',
            'Realizar estudios de <strong>adaptación al cambio climático</strong>, evaluando variedades tolerantes a sequía, heladas y temperaturas extremas proyectadas para las próximas décadas en el altiplano.',
            'Investigar <strong>métodos de mejoramiento genético participativo</strong> que involucren a productores en la selección de variedades que combinen alto rendimiento con características deseadas localmente (color, sabor, precocidad).',
            'Implementar <strong>investigación de sistemas</strong> que evalúe la quinua dentro del contexto del sistema agrícola completo de las familias campesinas, incluyendo interacciones con crianza de alpacas y otros cultivos.'
        ];

        let html = '';
        futureResearch.forEach((research, index) => {
            html += `
                <li class="animate__animated animate__fadeInRight" style="animation-delay: ${index * 0.08}s">
                    <i class="fas fa-lightbulb me-2 text-info"></i>${research}
                </li>
            `;
        });

        futureResearchList.innerHTML = html;
    }
}

/**
 * Compara modelos - TABLA COMPARATIVA
 */
function compareModels() {
    const comparisonTable = document.getElementById('models-comparison-table');
    if (!comparisonTable) return;

    const tbody = comparisonTable.querySelector('tbody');
    if (!tbody) return;

    const comparisons = [
        {
            feature: 'Estructura de Datos',
            m3: 'n<sub>i</sub> = constante<br>m = constante',
            m4: 'n<sub>i</sub> = constante<br>m<sub>ij</sub> varía',
            m5: 'n<sub>i</sub> varía<br>m = constante',
            m6: 'n<sub>i</sub> varía<br>m<sub>ij</sub> varía'
        },
        {
            feature: 'Complejidad Cálculos',
            m3: '<span class="badge bg-success">Baja</span>',
            m4: '<span class="badge bg-warning text-dark">Media</span>',
            m5: '<span class="badge bg-warning text-dark">Media-Alta</span>',
            m6: '<span class="badge bg-danger">Alta</span>'
        },
        {
            feature: 'Eficiencia Estadística',
            m3: '<span class="comparison-badge excellent">Máxima (100%)</span>',
            m4: '<span class="comparison-badge good">Alta (85-95%)</span>',
            m5: '<span class="comparison-badge good">Alta (80-90%)</span>',
            m6: '<span class="comparison-badge moderate">Media (70-85%)</span>'
        },
        {
            feature: 'Potencia de Prueba',
            m3: '<i class="fas fa-star text-warning"></i><i class="fas fa-star text-warning"></i><i class="fas fa-star text-warning"></i><i class="fas fa-star text-warning"></i><i class="fas fa-star text-warning"></i>',
            m4: '<i class="fas fa-star text-warning"></i><i class="fas fa-star text-warning"></i><i class="fas fa-star text-warning"></i><i class="fas fa-star text-warning"></i><i class="far fa-star text-muted"></i>',
            m5: '<i class="fas fa-star text-warning"></i><i class="fas fa-star text-warning"></i><i class="fas fa-star text-warning"></i><i class="fas fa-star text-warning"></i><i class="far fa-star text-muted"></i>',
            m6: '<i class="fas fa-star text-warning"></i><i class="fas fa-star text-warning"></i><i class="fas fa-star text-warning"></i><i class="far fa-star text-muted"></i><i class="far fa-star text-muted"></i>'
        },
        {
            feature: 'Flexibilidad Campo',
            m3: '<span class="badge bg-danger">Baja</span>',
            m4: '<span class="badge bg-warning text-dark">Media</span>',
            m5: '<span class="badge bg-primary">Alta</span>',
            m6: '<span class="badge bg-success">Máxima</span>'
        },
        {
            feature: 'Interpretabilidad',
            m3: '<span class="badge bg-success">Fácil</span>',
            m4: '<span class="badge bg-primary">Moderada</span>',
            m5: '<span class="badge bg-warning text-dark">Moderada</span>',
            m6: '<span class="badge bg-danger">Compleja</span>'
        },
        {
            feature: 'Grados Libertad Error',
            m3: 'Máximo',
            m4: 'Alto',
            m5: 'Medio-Alto',
            m6: 'Variable'
        },
        {
            feature: 'Ideal Para',
            m3: 'Experimentos controlados<br>Invernaderos<br>Ensayos planificados',
            m4: 'Mediciones repetidas<br>Análisis de laboratorio<br>Submuestreo variable',
            m5: 'Pérdida de unidades<br>Ensayos de campo<br>Datos incompletos',
            m6: 'Datos observacionales<br>Campo no controlado<br>Estudios retrospectivos'
        },
        {
            feature: 'Costo Implementación',
            m3: '<span class="text-danger">Alto</span> (Control riguroso)',
            m4: '<span class="text-warning">Medio-Alto</span>',
            m5: '<span class="text-primary">Medio</span>',
            m6: '<span class="text-success">Bajo</span> (Flexible)'
        }
    ];

    tbody.innerHTML = comparisons.map((comp, index) => `
        <tr class="animate__animated animate__fadeInUp" style="animation-delay: ${index * 0.05}s">
            <td><strong><i class="fas fa-caret-right text-primary me-2"></i>${comp.feature}</strong></td>
            <td class="text-center ${selectedModel === 3 ? 'table-success fw-bold' : ''}">${comp.m3}</td>
            <td class="text-center ${selectedModel === 4 ? 'table-success fw-bold' : ''}">${comp.m4}</td>
            <td class="text-center ${selectedModel === 5 ? 'table-success fw-bold' : ''}">${comp.m5}</td>
            <td class="text-center ${selectedModel === 6 ? 'table-success fw-bold' : ''}">${comp.m6}</td>
        </tr>
    `).join('');
}

/**
 * Exporta datos a Excel - MEJORADO
 */
function exportData() {
    if (!currentData) {
        Swal.fire({
            title: 'No hay datos',
            text: 'Primero genera datos seleccionando un modelo',
            icon: 'warning'
        });
        return;
    }

    try {
        exportToExcel(currentData, `datos_quinua_puno_modelo${selectedModel}_${Date.now()}.xlsx`);

        Swal.fire({
            title: '¡Datos Exportados!',
            html: `
                <i class="fas fa-check-circle fa-3x text-success mb-3"></i>
                <p>Los datos se han descargado exitosamente</p>
                <small class="text-muted">${currentData.length} observaciones exportadas</small>
            `,
            icon: 'success',
            timer: 3000,
            showConfirmButton: false,
            toast: true,
            position: 'top-end'
        });
    } catch (error) {
        console.error('Error exportando:', error);
        Swal.fire({
            title: 'Error',
            text: 'Hubo un error al exportar los datos: ' + error.message,
            icon: 'error'
        });
    }
}

/**
 * Exporta a PDF
 */
function exportPDF() {
    Swal.fire({
        title: 'Exportar a PDF',
        html: `
            <p>La funcionalidad de exportación a PDF estará disponible próximamente.</p>
            <p class="mt-3">Por ahora puedes usar la función de <strong>impresión del navegador</strong>:</p>
            <ul class="text-start">
                <li>Windows/Linux: <kbd>Ctrl + P</kbd></li>
                <li>Mac: <kbd>⌘ + P</kbd></li>
            </ul>
        `,
        icon: 'info',
        showCancelButton: true,
        confirmButtonText: '<i class="fas fa-print me-2"></i>Abrir Vista de Impresión',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            window.print();
        }
    });
}

/**
 * Exporta a Word
 */
function exportWord() {
    Swal.fire({
        title: 'Exportar a Word',
        text: 'Esta funcionalidad estará disponible en una próxima actualización.',
        icon: 'info',
        confirmButtonText: 'Entendido'
    });
}

/**
 * Imprime el reporte
 */
function printReport() {
    // Ocultar elementos no imprimibles
    const noprint = document.querySelectorAll('.no-print, .navbar, .floating-controls, .back-to-top');
    noprint.forEach(el => el.style.display = 'none');

    window.print();

    // Restaurar elementos
    setTimeout(() => {
        noprint.forEach(el => el.style.display = '');
    }, 1000);
}

/**
 * Scroll suave a sección
 */
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        const offset = 80;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
    }
}

// Exponer funciones globales necesarias
window.selectModel = selectModel;
window.generateNewData = generateNewData;
window.scrollToSection = scrollToSection;
window.exportData = exportData;
window.exportPDF = exportPDF;
window.exportWord = exportWord;
window.printReport = printReport;
window.sortData = sortData;
window.filterData = filterData;
window.toggleDataView = toggleDataView;
window.showChart = showChart;
window.updateAlpha = updateAlpha;
window.toggleDarkMode = toggleDarkMode;
window.showWelcomeInfo = showWelcomeInfo;
window.showDataInfo = showDataInfo;
window.showHelp = showHelp;
window.resetDashboard = resetDashboard;
window.displayDataTable = displayDataTable;