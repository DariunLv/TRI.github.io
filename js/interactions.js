// ========================================
// INTERACTIONS.JS - Interacciones de UI
// ========================================

/**
 * Manejo de selección de modelos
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
    window.selectedModel = modelNumber;

    // Mostrar formulación del modelo
    displayModelFormulas(modelNumber);

    // Generar datos con el nuevo modelo
    generateNewData();

    // Scroll suave a la sección de datos
    setTimeout(() => {
        scrollToSection('data');
    }, 500);

    // Mostrar notificación
    Swal.fire({
        title: `Modelo ${modelNumber} Seleccionado`,
        text: `Se generarán datos según el Modelo ${modelNumber}`,
        icon: 'success',
        timer: 2000,
        showConfirmButton: false,
        toast: true,
        position: 'top-end'
    });
}

/**
 * Muestra las fórmulas del modelo seleccionado
 */
function displayModelFormulas(modelNumber) {
    const formulasSection = document.getElementById('model-formulas-section');
    const equationsContainer = document.getElementById('model-equations');

    if (!formulasSection || !equationsContainer) return;

    formulasSection.classList.remove('d-none');

    const formulas = {
        3: {
            title: 'Modelo 3: DCA Balanceado Completo',
            description: 'Muestreo balanceado (n constante) y submuestreo balanceado (m constante)',
            equations: `
                <div class="equation-block">
                    <h5>Modelo Lineal Bifactorial:</h5>
                    <div class="formula-box">
                        $$y_{ijk} = \\mu + \\alpha_i + \\beta_j + (\\alpha\\beta)_{ij} + \\varepsilon_{ijk}$$
                    </div>
                    <p class="mt-3"><strong>Donde:</strong></p>
                    <ul>
                        <li><code>y<sub>ijk</sub></code>: Observación k en el nivel i del factor A y nivel j del factor B</li>
                        <li><code>μ</code>: Media general de la población</li>
                        <li><code>α<sub>i</sub></code>: Efecto del i-ésimo nivel del factor A</li>
                        <li><code>β<sub>j</sub></code>: Efecto del j-ésimo nivel del factor B</li>
                        <li><code>(αβ)<sub>ij</sub></code>: Efecto de la interacción entre A y B</li>
                        <li><code>ε<sub>ijk</sub></code>: Error aleatorio ~ N(0, σ²)</li>
                    </ul>
                </div>
                
                <div class="equation-block mt-4">
                    <h5>Modelo Lineal Trifactorial:</h5>
                    <div class="formula-box">
                        $$y_{ijkl} = \\mu + \\alpha_i + \\beta_j + \\gamma_k + (\\alpha\\beta)_{ij} + (\\alpha\\gamma)_{ik} + (\\beta\\gamma)_{jk} + (\\alpha\\beta\\gamma)_{ijk} + \\varepsilon_{ijkl}$$
                    </div>
                    <p class="mt-3"><strong>Componentes adicionales:</strong></p>
                    <ul>
                        <li><code>γ<sub>k</sub></code>: Efecto del k-ésimo nivel del factor C</li>
                        <li><code>(αγ)<sub>ik</sub></code>: Interacción entre factores A y C</li>
                        <li><code>(βγ)<sub>jk</sub></code>: Interacción entre factores B y C</li>
                        <li><code>(αβγ)<sub>ijk</sub></code>: Interacción triple entre A, B y C</li>
                    </ul>
                </div>
                
                <div class="equation-block mt-4">
                    <h5>Características del Modelo 3:</h5>
                    <ul class="feature-list">
                        <li><i class="fas fa-check text-success"></i> n<sub>i</sub> = n (constante para todos los tratamientos)</li>
                        <li><i class="fas fa-check text-success"></i> m<sub>ij</sub> = m (constante para todas las repeticiones)</li>
                        <li><i class="fas fa-check text-success"></i> Mayor eficiencia estadística</li>
                        <li><i class="fas fa-check text-success"></i> Fácil interpretación de resultados</li>
                        <li><i class="fas fa-check text-success"></i> Ideal para diseños experimentales planificados</li>
                    </ul>
                </div>
            `
        },
        4: {
            title: 'Modelo 4: DCA Mixto Tipo 1',
            description: 'Muestreo balanceado (n constante) pero submuestreo NO balanceado (m varía)',
            equations: `
                <div class="equation-block">
                    <h5>Modelo Lineal:</h5>
                    <div class="formula-box">
                        $$y_{ijk} = \\mu + \\alpha_i + \\beta_j + (\\alpha\\beta)_{ij} + e_{ij} + \\eta_{ijk}$$
                    </div>
                    <p class="mt-3"><strong>Donde:</strong></p>
                    <ul>
                        <li><code>e<sub>ij</sub></code>: Error de muestreo (entre repeticiones)</li>
                        <li><code>η<sub>ijk</sub></code>: Error de submuestreo (dentro de repeticiones)</li>
                        <li>Los demás componentes son iguales al Modelo 3</li>
                    </ul>
                </div>
                
                <div class="equation-block mt-4">
                    <h5>Descomposición del Error:</h5>
                    <div class="formula-box">
                        $$\\varepsilon_{ijk} = e_{ij} + \\eta_{ijk}$$
                    </div>
                    <p class="mt-3">El error total se descompone en:</p>
                    <ul>
                        <li><strong>Error de muestreo:</strong> Variación entre repeticiones del mismo tratamiento</li>
                        <li><strong>Error de submuestreo:</strong> Variación dentro de cada repetición</li>
                    </ul>
                </div>
                
                <div class="equation-block mt-4">
                    <h5>Características del Modelo 4:</h5>
                    <ul class="feature-list">
                        <li><i class="fas fa-check text-success"></i> n<sub>i</sub> = n (constante)</li>
                        <li><i class="fas fa-times text-danger"></i> m<sub>ij</sub> varía entre repeticiones</li>
                        <li><i class="fas fa-info-circle text-info"></i> Refleja situaciones donde el número de submuestras no es uniforme</li>
                        <li><i class="fas fa-info-circle text-info"></i> Requiere ajustes en el cálculo de grados de libertad</li>
                    </ul>
                </div>
            `
        },
        5: {
            title: 'Modelo 5: DCA Mixto Tipo 2',
            description: 'Muestreo NO balanceado (n varía) pero submuestreo balanceado (m constante)',
            equations: `
                <div class="equation-block">
                    <h5>Modelo Lineal:</h5>
                    <div class="formula-box">
                        $$y_{ijk} = \\mu_i + e_{ij} + \\eta_{ijk}$$
                    </div>
                    <p class="mt-3"><strong>Donde:</strong></p>
                    <ul>
                        <li><code>μ<sub>i</sub></code>: Media del tratamiento i (μ + α<sub>i</sub>)</li>
                        <li><code>e<sub>ij</sub></code>: Error de muestreo</li>
                        <li><code>η<sub>ijk</sub></code>: Error de submuestreo</li>
                    </ul>
                </div>
                
                <div class="equation-block mt-4">
                    <h5>Expansión Completa:</h5>
                    <div class="formula-box">
                        $$y_{ijk} = \\mu + \\alpha_i + \\beta_j + (\\alpha\\beta)_{ij} + e_{ij} + \\eta_{ijk}$$
                        $$\\text{donde } i=1,2,...,p \\quad j=1,2,...,n_i \\quad k=1,2,...,m$$
                    </div>
                    <p class="mt-3">Nota: n<sub>i</sub> varía según el tratamiento</p>
                </div>
                
                <div class="equation-block mt-4">
                    <h5>Características del Modelo 5:</h5>
                    <ul class="feature-list">
                        <li><i class="fas fa-times text-danger"></i> n<sub>i</sub> varía entre tratamientos</li>
                        <li><i class="fas fa-check text-success"></i> m = constante para todas las repeticiones</li>
                        <li><i class="fas fa-info-circle text-info"></i> Común en experimentos de campo con pérdida de unidades experimentales</li>
                        <li><i class="fas fa-info-circle text-info"></i> Requiere ponderación en el análisis</li>
                    </ul>
                </div>
            `
        },
        6: {
            title: 'Modelo 6: DCA No Balanceado Completo',
            description: 'Muestreo NO balanceado (n varía) y submuestreo NO balanceado (m varía)',
            equations: `
                <div class="equation-block">
                    <h5>Modelo Lineal General:</h5>
                    <div class="formula-box">
                        $$y_{ijk} = \\mu_i + e_{ij} + \\eta_{ijk}$$
                        $$\\text{donde } i=1,2,...,p \\quad j=1,2,...,n_i \\quad k=1,2,...,m_{ij}$$
                    </div>
                    <p class="mt-3"><strong>Notación:</strong></p>
                    <ul>
                        <li>n<sub>i</sub>: Número de repeticiones del tratamiento i (varía)</li>
                        <li>m<sub>ij</sub>: Número de submuestras en la repetición j del tratamiento i (varía)</li>
                    </ul>
                </div>
                
                <div class="equation-block mt-4">
                    <h5>Forma Expandida:</h5>
                    <div class="formula-box">
                        $$y_{ijk} = \\mu + \\alpha_i + \\beta_j + (\\alpha\\beta)_{ij} + e_{ij} + \\eta_{ijk}$$
                    </div>
                    <p class="mt-3">Este es el modelo más flexible y realista, ya que permite:</p>
                    <ul>
                        <li>Diferente número de repeticiones por tratamiento</li>
                        <li>Diferente número de submuestras por repetición</li>
                        <li>Refleja condiciones experimentales reales con pérdidas variables</li>
                    </ul>
                </div>
                
                <div class="equation-block mt-4">
                    <h5>Características del Modelo 6:</h5>
                    <ul class="feature-list">
                        <li><i class="fas fa-times text-danger"></i> n<sub>i</sub> varía entre tratamientos</li>
                        <li><i class="fas fa-times text-danger"></i> m<sub>ij</sub> varía entre repeticiones</li>
                        <li><i class="fas fa-exclamation-triangle text-warning"></i> Mayor complejidad en cálculos</li>
                        <li><i class="fas fa-info-circle text-info"></i> Más realista para datos de campo</li>
                        <li><i class="fas fa-info-circle text-info"></i> Requiere métodos de estimación ponderados</li>
                    </ul>
                </div>
                
                <div class="equation-block mt-4">
                    <h5>Ventajas y Desventajas:</h5>
                    <div class="row">
                        <div class="col-md-6">
                            <h6 class="text-success"><i class="fas fa-plus-circle"></i> Ventajas:</h6>
                            <ul>
                                <li>No se pierden datos por desbalance</li>
                                <li>Refleja condiciones reales de experimentación</li>
                                <li>Máxima flexibilidad</li>
                            </ul>
                        </div>
                        <div class="col-md-6">
                            <h6 class="text-danger"><i class="fas fa-minus-circle"></i> Desventajas:</h6>
                            <ul>
                                <li>Menor potencia estadística</li>
                                <li>Cálculos más complejos</li>
                                <li>Interpretación menos directa</li>
                            </ul>
                        </div>
                    </div>
                </div>
            `
        }
    };

    const modelInfo = formulas[modelNumber];

    equationsContainer.innerHTML = `
        <div class="model-info-header">
            <h4>${modelInfo.title}</h4>
            <p class="lead">${modelInfo.description}</p>
        </div>
        ${modelInfo.equations}
    `;

    // Renderizar MathJax
    if (window.MathJax) {
        MathJax.typesetPromise([equationsContainer]);
    }

    // Animación
    equationsContainer.classList.add('animate__animated', 'animate__fadeIn');
}

/**
 * Cambia entre modo oscuro y claro
 */
function toggleDarkMode() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    // Cambiar icono
    const themeIcon = document.getElementById('theme-icon');
    if (themeIcon) {
        themeIcon.classList.toggle('fa-moon');
        themeIcon.classList.toggle('fa-sun');
    }

    // Actualizar gráficos si existen
    if (window.chartManager && window.chartManager.data) {
        setTimeout(() => {
            chartManager.updateAll();
        }, 300);
    }
}

/**
 * Muestra un gráfico específico
 */
function showChart(chartType) {
    // Ocultar todos los paneles
    document.querySelectorAll('.chart-panel').forEach(panel => {
        panel.classList.remove('active');
    });

    // Remover clase active de todos los botones
    document.querySelectorAll('.btn-chart-type').forEach(btn => {
        btn.classList.remove('active');
    });

    // Mostrar panel seleccionado
    const panel = document.getElementById(`chart-${chartType}`);
    if (panel) {
        panel.classList.add('active');
    }

    // Activar botón seleccionado
    const btn = document.querySelector(`[data-chart="${chartType}"]`);
    if (btn) {
        btn.classList.add('active');
    }

    // Generar gráfico correspondiente
    if (window.chartManager && window.chartManager.data) {
        switch (chartType) {
            case 'box':
                chartManager.createBoxPlot();
                updateChartDescription('box');
                break;
            case 'scatter':
                chartManager.createScatterPlot();
                updateChartDescription('scatter');
                break;
            case 'violin':
                chartManager.createViolinPlot();
                updateChartDescription('violin');
                break;
            case 'heatmap':
                chartManager.createHeatmap();
                updateChartDescription('heatmap');
                break;
            case '3d':
                chartManager.create3DPlot();
                updateChartDescription('3d');
                break;
            case 'interaction':
                chartManager.createInteractionPlot();
                updateChartDescription('interaction');
                break;
        }
    }
}

/**
 * Actualiza la descripción del gráfico
 */
function updateChartDescription(chartType) {
    const descriptionEl = document.getElementById('chart-description');
    if (!descriptionEl) return;

    const descriptions = {
        box: {
            title: 'Diagrama de Cajas (Box Plot)',
            text: `El diagrama de cajas muestra la distribución de los datos mediante cuartiles. 
                   La línea central representa la mediana, la caja contiene el 50% central de los datos (IQR), 
                   y los bigotes se extienden hasta 1.5 veces el IQR. Los puntos fuera de este rango son valores atípicos. 
                   Este gráfico permite comparar fácilmente la dispersión y simetría entre tratamientos.`,
            icon: 'fa-box'
        },
        scatter: {
            title: 'Gráfico de Dispersión',
            text: `El gráfico de dispersión muestra cada observación individual como un punto. 
                   Permite identificar patrones, tendencias y valores atípicos en los datos. 
                   Los diferentes colores representan distintos tratamientos, facilitando la comparación 
                   visual de la distribución y variabilidad entre grupos.`,
            icon: 'fa-braille'
        },
        violin: {
            title: 'Violin Plot',
            text: `El violin plot combina un diagrama de cajas con un estimador de densidad kernel. 
                   El ancho del "violín" en cada punto representa la densidad de probabilidad de los datos. 
                   Proporciona más información sobre la distribución que un simple diagrama de cajas, 
                   revelando características como multimodalidad o asimetría.`,
            icon: 'fa-wave-square'
        },
        heatmap: {
            title: 'Mapa de Calor',
            text: `El mapa de calor visualiza la interacción entre dos factores mediante colores. 
                   Los colores cálidos (rojos) indican mayores rendimientos, mientras que los colores fríos (azules) 
                   indican menores rendimientos. Este gráfico es especialmente útil para identificar 
                   combinaciones óptimas de factores y detectar patrones de interacción.`,
            icon: 'fa-th'
        },
        '3d': {
            title: 'Visualización 3D',
            text: `El gráfico 3D permite visualizar simultáneamente tres variables: repetición, submuestra y rendimiento. 
                   Puede rotarse interactivamente para explorar los datos desde diferentes ángulos. 
                   Este tipo de visualización es útil para identificar patrones espaciales y agrupaciones en los datos.`,
            icon: 'fa-cube'
        },
        interaction: {
            title: 'Gráfico de Interacciones',
            text: `El gráfico de interacciones muestra cómo el efecto de un factor cambia según los niveles del otro factor. 
                   Las líneas paralelas indican ausencia de interacción, mientras que líneas que se cruzan o divergen 
                   sugieren una interacción significativa. Esta visualización es crucial para interpretar 
                   correctamente los resultados de un ANOVA factorial.`,
            icon: 'fa-project-diagram'
        }
    };

    const desc = descriptions[chartType];
    descriptionEl.innerHTML = `
        <div class="description-content">
            <h5><i class="fas ${desc.icon} me-2 text-primary"></i>${desc.title}</h5>
            <p>${desc.text}</p>
        </div>
    `;

    descriptionEl.classList.add('animate__animated', 'animate__fadeIn');
}

/**
 * Actualiza el nivel alfa
 */
function updateAlpha() {
    const alphaSelect = document.getElementById('alpha-level');
    if (!alphaSelect) return;

    const alpha = parseFloat(alphaSelect.value);
    const confidence = (1 - alpha) * 100;

    // Actualizar barra de confianza
    const confidenceFill = document.getElementById('confidence-fill');
    const confidenceText = document.getElementById('confidence-text');

    if (confidenceFill) {
        confidenceFill.style.width = confidence + '%';
    }

    if (confidenceText) {
        confidenceText.textContent = confidence + '%';
    }

    // Recalcular ANOVA con nuevo alfa
    if (window.currentData) {
        performANOVA(alpha);
    }
}

/**
 * Muestra información de bienvenida
 */
function showWelcomeInfo() {
    Swal.fire({
        title: '¡Bienvenido al Dashboard DCA!',
        html: `
            <div class="text-start">
                <h5 class="mb-3">Guía rápida de uso:</h5>
                <ol class="guide-list">
                    <li><strong>Selecciona un modelo:</strong> Elige entre los modelos 3, 4, 5 o 6 según tu tipo de diseño experimental.</li>
                    <li><strong>Revisa los datos:</strong> Los datos se generan automáticamente representando un experimento de quinua en Puno.</li>
                    <li><strong>Analiza los resultados:</strong> Explora el análisis ANOVA completo con todas las interpretaciones.</li>
                    <li><strong>Visualiza:</strong> Utiliza los gráficos interactivos para entender mejor tus datos.</li>
                    <li><strong>Compara modelos:</strong> Descubre qué modelo es mejor para tu situación experimental.</li>
                    <li><strong>Exporta:</strong> Descarga tus resultados en PDF, Excel o Word.</li>
                </ol>
                <div class="alert alert-info mt-3">
                    <i class="fas fa-lightbulb me-2"></i>
                    <strong>Consejo:</strong> Comienza con el Modelo 3 si es tu primera vez usando el dashboard.
                </div>
            </div>
        `,
        icon: 'info',
        confirmButtonText: 'Entendido',
        width: 600
    });
}

/**
 * Muestra información sobre los datos
 */
function showDataInfo() {
    Swal.fire({
        title: 'Información sobre los Datos',
        html: `
            <div class="text-start">
                <h6 class="mb-3">Contexto del Experimento:</h6>
                <p>Los datos representan un experimento de rendimiento de quinua en la región de Puno, Perú.</p>
                
                <h6 class="mt-3 mb-2">Factores evaluados:</h6>
                <ul>
                    <li><strong>Factor A - Variedad:</strong> Blanca de Juli, Pasankalla, Kancolla, Salcedo INIA</li>
                    <li><strong>Factor B - Fertilizante:</strong> Orgánico, Químico, Mixto</li>
                    <li><strong>Factor C - Altitud:</strong> 3800-3900, 3900-4000, 4000-4100 msnm (trifactorial)</li>
                </ul>
                
                <h6 class="mt-3 mb-2">Variable de respuesta:</h6>
                <p><strong>Rendimiento:</strong> Medido en toneladas por hectárea (TM/ha)</p>
                
                <div class="alert alert-warning mt-3">
                    <i class="fas fa-info-circle me-2"></i>
                    Los datos son generados aleatoriamente pero están basados en rangos realistas de producción de quinua en el altiplano.
                </div>
            </div>
        `,
        icon: 'info',
        confirmButtonText: 'Cerrar',
        width: 600
    });
}

/**
 * Muestra ayuda general
 */
function showHelp() {
    Swal.fire({
        title: 'Ayuda',
        html: `
            <div class="text-start">
                <h6 class="mb-3">Conceptos clave:</h6>
                
                <div class="help-item mb-3">
                    <h6><i class="fas fa-question-circle text-primary me-2"></i>¿Qué es un DCA?</h6>
                    <p>El Diseño Completamente al Azar (DCA) es un diseño experimental donde los tratamientos 
                    se asignan aleatoriamente a las unidades experimentales.</p>
                </div>
                
                <div class="help-item mb-3">
                    <h6><i class="fas fa-question-circle text-primary me-2"></i>¿Qué es ANOVA?</h6>
                    <p>El Análisis de Varianza (ANOVA) es una técnica estadística para determinar si existen 
                    diferencias significativas entre las medias de varios grupos.</p>
                </div>
                
                <div class="help-item mb-3">
                    <h6><i class="fas fa-question-circle text-primary me-2"></i>¿Qué significa "interacción"?</h6>
                    <p>Una interacción ocurre cuando el efecto de un factor depende del nivel del otro factor. 
                    Es crucial en diseños factoriales.</p>
                </div>
                
                <div class="help-item mb-3">
                    <h6><i class="fas fa-question-circle text-primary me-2"></i>¿Balanceado vs No Balanceado?</h6>
                    <p><strong>Balanceado:</strong> Igual número de observaciones por tratamiento<br>
                    <strong>No Balanceado:</strong> Diferente número de observaciones por tratamiento</p>
                </div>
                
                <div class="alert alert-info mt-3">
                    <i class="fas fa-book me-2"></i>
                    Para más información, consulta la sección de Teoría en el dashboard.
                </div>
            </div>
        `,
        icon: 'question',
        confirmButtonText: 'Cerrar',
        width: 700
    });
}

/**
 * Reinicia el dashboard
 */
function resetDashboard() {
    Swal.fire({
        title: '¿Reiniciar Dashboard?',
        text: 'Se perderán todos los datos actuales y deberás seleccionar un nuevo modelo.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, reiniciar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#f5576c'
    }).then((result) => {
        if (result.isConfirmed) {
            // Limpiar selección de modelo
            document.querySelectorAll('.model-card').forEach(card => {
                card.classList.remove('selected');
            });

            // Limpiar datos globales
            window.selectedModel = null;
            window.currentData = null;
            window.currentANOVA = null;

            // Ocultar secciones
            document.getElementById('model-formulas-section')?.classList.add('d-none');

            // Limpiar tablas y gráficos
            document.getElementById('data-table-wrapper').innerHTML =
                '<p class="text-center text-muted py-5">Selecciona un modelo para generar datos</p>';

            // Scroll al inicio
            window.scrollTo({ top: 0, behavior: 'smooth' });

            Swal.fire({
                title: 'Dashboard Reiniciado',
                text: 'Puedes comenzar seleccionando un nuevo modelo',
                icon: 'success',
                timer: 2000,
                showConfirmButton: false
            });
        }
    });
}

/**
 * Ordena los datos en la tabla
 */
function sortData() {
    Swal.fire({
        title: 'Ordenar Datos',
        html: `
            <div class="text-start">
                <label for="sort-field" class="form-label">Ordenar por:</label>
                <select id="sort-field" class="form-select mb-3">
                    <option value="id">ID</option>
                    <option value="treatment">Tratamiento</option>
                    <option value="factorA">Factor A</option>
                    <option value="factorB">Factor B</option>
                    <option value="yield">Rendimiento</option>
                    <option value="repetition">Repetición</option>
                </select>
                
                <label class="form-label">Orden:</label>
                <div class="form-check">
                    <input class="form-check-input" type="radio" name="sort-order" id="asc" value="asc" checked>
                    <label class="form-check-label" for="asc">Ascendente</label>
                </div>
                <div class="form-check">
                    <input class="form-check-input" type="radio" name="sort-order" id="desc" value="desc">
                    <label class="form-check-label" for="desc">Descendente</label>
                </div>
            </div>
        `,
        confirmButtonText: 'Ordenar',
        showCancelButton: true,
        preConfirm: () => {
            const field = document.getElementById('sort-field').value;
            const order = document.querySelector('input[name="sort-order"]:checked').value;
            return { field, order };
        }
    }).then((result) => {
        if (result.isConfirmed && window.currentData) {
            const { field, order } = result.value;

            window.currentData.sort((a, b) => {
                if (order === 'asc') {
                    return a[field] > b[field] ? 1 : -1;
                } else {
                    return a[field] < b[field] ? 1 : -1;
                }
            });

            displayDataTable(window.currentData);
        }
    });
}

/**
 * Filtra los datos
 */
function filterData() {
    if (!window.currentData) return;

    const treatments = [...new Set(window.currentData.map(d => d.treatment))];

    Swal.fire({
        title: 'Filtrar Datos',
        html: `
            <div class="text-start">
                <label for="filter-treatment" class="form-label">Filtrar por tratamiento:</label>
                <select id="filter-treatment" class="form-select mb-3" multiple size="5">
                    <option value="all" selected>Todos</option>
                    ${treatments.map(t => `<option value="${t}">${t}</option>`).join('')}
                </select>
                <small class="text-muted">Mantén presionada la tecla Ctrl (Cmd en Mac) para seleccionar múltiples opciones</small>
            </div>
        `,
        confirmButtonText: 'Aplicar Filtro',
        showCancelButton: true,
        preConfirm: () => {
            const select = document.getElementById('filter-treatment');
            const selected = Array.from(select.selectedOptions).map(opt => opt.value);
            return selected;
        }
    }).then((result) => {
        if (result.isConfirmed) {
            const selected = result.value;

            if (selected.includes('all')) {
                displayDataTable(window.currentData);
            } else {
                const filtered = window.currentData.filter(d => selected.includes(d.treatment));
                displayDataTable(filtered);
            }
        }
    });
}

/**
 * Cambia la vista de datos
 */
function toggleDataView() {
    Swal.fire({
        title: 'Cambiar Vista',
        text: 'Selecciona el tipo de vista que deseas ver:',
        icon: 'question',
        showCancelButton: true,
        showDenyButton: true,
        confirmButtonText: 'Vista Completa',
        denyButtonText: 'Vista Resumida',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            displayDataTable(window.currentData, 'full');
        } else if (result.isDenied) {
            displayDataTable(window.currentData, 'summary');
        }
    });
}

/**
 * Animación de scroll suave a sección
 */
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        const offset = 80; // Altura del navbar
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
    }
}

/**
 * Maneja el scroll para mostrar/ocultar elementos
 */
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;

    // Parallax effect en hero
    const hero = document.querySelector('.hero-section');
    if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
    }

    // Fade in elements on scroll
    const fadeElements = document.querySelectorAll('[data-aos]');
    fadeElements.forEach(el => {
        const rect = el.getBoundingClientRect();
        const isVisible = rect.top < window.innerHeight - 100;

        if (isVisible && !el.classList.contains('aos-animate')) {
            el.classList.add('aos-animate');
        }
    });
});

/**
 * Inicialización del tema al cargar
 */
document.addEventListener('DOMContentLoaded', () => {
    // Cargar tema guardado
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);

    const themeIcon = document.getElementById('theme-icon');
    if (themeIcon) {
        if (savedTheme === 'dark') {
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
        }
    }

    // Smooth scroll para enlaces de navegación
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = this.getAttribute('href').substring(1);
            scrollToSection(target);
        });
    });
});