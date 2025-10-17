// ========================================
// CHARTS.JS - Gráficos Interactivos
// ========================================

/**
 * Clase para manejo de gráficos
 */
class ChartManager {
    constructor() {
        this.currentChart = null;
        this.data = null;
        this.anovaResults = null;
    }

    /**
     * Inicializa con datos
     */
    init(data, anovaResults) {
        this.data = data;
        this.anovaResults = anovaResults;
    }

    /**
     * Crea diagrama de cajas (Box Plot)
     */
    createBoxPlot() {
        if (!this.data) return;

        const treatments = [...new Set(this.data.map(d => d.treatment))];
        const traces = [];

        treatments.forEach(treatment => {
            const values = this.data
                .filter(d => d.treatment === treatment)
                .map(d => d.yield);

            traces.push({
                y: values,
                name: treatment,
                type: 'box',
                boxmean: 'sd',
                marker: {
                    color: this.getColorForTreatment(treatment)
                }
            });
        });

        const layout = {
            title: {
                text: 'Distribución del Rendimiento por Tratamiento',
                font: { size: 18, family: 'Poppins' }
            },
            yaxis: {
                title: 'Rendimiento (TM/ha)',
                gridcolor: 'rgba(102, 126, 234, 0.1)'
            },
            xaxis: {
                title: 'Tratamiento'
            },
            plot_bgcolor: 'rgba(0,0,0,0)',
            paper_bgcolor: 'rgba(0,0,0,0)',
            font: { family: 'Poppins' },
            showlegend: true,
            hovermode: 'closest'
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            displaylogo: false,
            modeBarButtonsToRemove: ['lasso2d', 'select2d']
        };

        Plotly.newPlot('boxPlot', traces, layout, config);
    }

    /**
     * Crea gráfico de dispersión
     */
    createScatterPlot() {
        if (!this.data) return;

        const treatments = [...new Set(this.data.map(d => d.treatment))];
        const traces = [];

        treatments.forEach(treatment => {
            const treatmentData = this.data.filter(d => d.treatment === treatment);

            traces.push({
                x: treatmentData.map((d, i) => i + 1),
                y: treatmentData.map(d => d.yield),
                mode: 'markers',
                name: treatment,
                marker: {
                    size: 10,
                    color: this.getColorForTreatment(treatment),
                    opacity: 0.7,
                    line: {
                        color: 'white',
                        width: 1
                    }
                },
                text: treatmentData.map(d =>
                    `Tratamiento: ${d.treatment}<br>` +
                    `Rendimiento: ${d.yield.toFixed(3)} TM/ha<br>` +
                    `Repetición: ${d.repetition}<br>` +
                    `Submuestra: ${d.subsample}`
                ),
                hoverinfo: 'text'
            });
        });

        const layout = {
            title: {
                text: 'Gráfico de Dispersión por Tratamiento',
                font: { size: 18, family: 'Poppins' }
            },
            xaxis: {
                title: 'Observación',
                gridcolor: 'rgba(102, 126, 234, 0.1)'
            },
            yaxis: {
                title: 'Rendimiento (TM/ha)',
                gridcolor: 'rgba(102, 126, 234, 0.1)'
            },
            plot_bgcolor: 'rgba(0,0,0,0)',
            paper_bgcolor: 'rgba(0,0,0,0)',
            font: { family: 'Poppins' },
            showlegend: true,
            hovermode: 'closest'
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            displaylogo: false
        };

        Plotly.newPlot('scatterPlot', traces, layout, config);
    }

    /**
     * Crea violin plot
     */
    createViolinPlot() {
        if (!this.data) return;

        const treatments = [...new Set(this.data.map(d => d.treatment))];
        const traces = [];

        treatments.forEach(treatment => {
            const values = this.data
                .filter(d => d.treatment === treatment)
                .map(d => d.yield);

            traces.push({
                type: 'violin',
                y: values,
                name: treatment,
                box: {
                    visible: true
                },
                meanline: {
                    visible: true
                },
                marker: {
                    color: this.getColorForTreatment(treatment)
                }
            });
        });

        const layout = {
            title: {
                text: 'Violin Plot - Distribución de Rendimiento',
                font: { size: 18, family: 'Poppins' }
            },
            yaxis: {
                title: 'Rendimiento (TM/ha)',
                gridcolor: 'rgba(102, 126, 234, 0.1)'
            },
            xaxis: {
                title: 'Tratamiento'
            },
            plot_bgcolor: 'rgba(0,0,0,0)',
            paper_bgcolor: 'rgba(0,0,0,0)',
            font: { family: 'Poppins' },
            showlegend: false
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            displaylogo: false
        };

        Plotly.newPlot('violinPlot', traces, layout, config);
    }

    /**
     * Crea mapa de calor
     */
    createHeatmap() {
        if (!this.data || !this.anovaResults) return;

        // Obtener medias por tratamiento
        const treatments = [...new Set(this.data.map(d => d.treatment))].sort();
        const factorsA = [...new Set(this.data.map(d => d.factorA))];
        const factorsB = [...new Set(this.data.map(d => d.factorB))];

        // Crear matriz de medias
        const zData = [];
        const yLabels = factorsA;
        const xLabels = factorsB;

        factorsA.forEach(factorA => {
            const row = [];
            factorsB.forEach(factorB => {
                const values = this.data
                    .filter(d => d.factorA === factorA && d.factorB === factorB)
                    .map(d => d.yield);
                row.push(Statistics.mean(values));
            });
            zData.push(row);
        });

        const trace = {
            z: zData,
            x: xLabels,
            y: yLabels,
            type: 'heatmap',
            colorscale: [
                [0, '#667eea'],
                [0.5, '#f093fb'],
                [1, '#f5576c']
            ],
            colorbar: {
                title: 'Rendimiento<br>(TM/ha)',
                titleside: 'right'
            },
            text: zData.map(row => row.map(val => val.toFixed(2))),
            hovertemplate: 'Variedad: %{y}<br>Fertilizante: %{x}<br>Rendimiento: %{z:.3f} TM/ha<extra></extra>'
        };

        const layout = {
            title: {
                text: 'Mapa de Calor - Interacción entre Factores',
                font: { size: 18, family: 'Poppins' }
            },
            xaxis: {
                title: 'Tipo de Fertilizante',
                side: 'bottom'
            },
            yaxis: {
                title: 'Variedad de Quinua'
            },
            plot_bgcolor: 'rgba(0,0,0,0)',
            paper_bgcolor: 'rgba(0,0,0,0)',
            font: { family: 'Poppins' }
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            displaylogo: false
        };

        Plotly.newPlot('heatmapPlot', [trace], layout, config);
    }

    /**
     * Crea gráfico 3D
     */
    create3DPlot() {
        if (!this.data) return;

        const treatments = [...new Set(this.data.map(d => d.treatment))];
        const traces = [];

        treatments.forEach(treatment => {
            const treatmentData = this.data.filter(d => d.treatment === treatment);

            traces.push({
                x: treatmentData.map(d => d.repetition),
                y: treatmentData.map(d => d.subsample),
                z: treatmentData.map(d => d.yield),
                mode: 'markers',
                type: 'scatter3d',
                name: treatment,
                marker: {
                    size: 5,
                    color: this.getColorForTreatment(treatment),
                    opacity: 0.8
                },
                text: treatmentData.map(d =>
                    `${d.treatment}: ${d.yield.toFixed(3)} TM/ha`
                )
            });
        });

        const layout = {
            title: {
                text: 'Visualización 3D del Rendimiento',
                font: { size: 18, family: 'Poppins' }
            },
            scene: {
                xaxis: { title: 'Repetición' },
                yaxis: { title: 'Submuestra' },
                zaxis: { title: 'Rendimiento (TM/ha)' },
                camera: {
                    eye: { x: 1.5, y: 1.5, z: 1.3 }
                }
            },
            plot_bgcolor: 'rgba(0,0,0,0)',
            paper_bgcolor: 'rgba(0,0,0,0)',
            font: { family: 'Poppins' },
            showlegend: true
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            displaylogo: false
        };

        Plotly.newPlot('threeDPlot', traces, layout, config);
    }

    /**
     * Crea gráfico de interacciones
     */
    createInteractionPlot() {
        if (!this.data || !this.anovaResults) return;

        const factorsA = [...new Set(this.data.map(d => d.factorA))];
        const factorsB = [...new Set(this.data.map(d => d.factorB))];

        const traces = [];

        factorsB.forEach(factorB => {
            const xData = [];
            const yData = [];

            factorsA.forEach(factorA => {
                const values = this.data
                    .filter(d => d.factorA === factorA && d.factorB === factorB)
                    .map(d => d.yield);
                xData.push(factorA);
                yData.push(Statistics.mean(values));
            });

            traces.push({
                x: xData,
                y: yData,
                mode: 'lines+markers',
                name: factorB,
                line: {
                    width: 3
                },
                marker: {
                    size: 10
                }
            });
        });

        const layout = {
            title: {
                text: 'Gráfico de Interacciones - Variedad × Fertilizante',
                font: { size: 18, family: 'Poppins' }
            },
            xaxis: {
                title: 'Variedad de Quinua',
                gridcolor: 'rgba(102, 126, 234, 0.1)'
            },
            yaxis: {
                title: 'Rendimiento Promedio (TM/ha)',
                gridcolor: 'rgba(102, 126, 234, 0.1)'
            },
            plot_bgcolor: 'rgba(0,0,0,0)',
            paper_bgcolor: 'rgba(0,0,0,0)',
            font: { family: 'Poppins' },
            showlegend: true,
            hovermode: 'closest',
            annotations: [{
                text: this.anovaResults.anovaTable.interaction.significant
                    ? '⚠️ Interacción SIGNIFICATIVA detectada'
                    : 'ℹ️ No hay interacción significativa',
                xref: 'paper',
                yref: 'paper',
                x: 0.5,
                y: 1.1,
                xanchor: 'center',
                yanchor: 'bottom',
                showarrow: false,
                font: {
                    size: 14,
                    color: this.anovaResults.anovaTable.interaction.significant
                        ? '#f5576c'
                        : '#667eea'
                }
            }]
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            displaylogo: false
        };

        Plotly.newPlot('interactionPlot', traces, layout, config);
    }

    /**
     * Obtiene color para tratamiento
     */
    getColorForTreatment(treatment) {
        const colors = [
            '#667eea', '#764ba2', '#f093fb', '#f5576c',
            '#11998e', '#38ef7d', '#4facfe', '#00f2fe',
            '#fa709a', '#fee140', '#30cfd0', '#330867'
        ];

        const index = treatment.charCodeAt(treatment.length - 1) % colors.length;
        return colors[index];
    }

    /**
     * Actualiza todos los gráficos
     */
    updateAll() {
        this.createBoxPlot();
        this.createScatterPlot();
        this.createViolinPlot();
        this.createHeatmap();
        this.create3DPlot();
        this.createInteractionPlot();
    }
}

// Instancia global
const chartManager = new ChartManager();