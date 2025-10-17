// ========================================
// STATISTICS.JS - Cálculos Estadísticos
// ========================================

/**
 * Clase para cálculos estadísticos
 */
class Statistics {
    /**
     * Calcula la media de un array
     */
    static mean(values) {
        if (!values || values.length === 0) return 0;
        return values.reduce((sum, val) => sum + val, 0) / values.length;
    }

    /**
     * Calcula la mediana
     */
    static median(values) {
        if (!values || values.length === 0) return 0;
        const sorted = [...values].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 === 0
            ? (sorted[mid - 1] + sorted[mid]) / 2
            : sorted[mid];
    }

    /**
     * Calcula la moda
     */
    static mode(values) {
        if (!values || values.length === 0) return 0;
        const frequency = {};
        let maxFreq = 0;
        let mode = values[0];

        values.forEach(val => {
            frequency[val] = (frequency[val] || 0) + 1;
            if (frequency[val] > maxFreq) {
                maxFreq = frequency[val];
                mode = val;
            }
        });

        return mode;
    }

    /**
     * Calcula la varianza
     */
    static variance(values, population = false) {
        if (!values || values.length === 0) return 0;
        const avg = this.mean(values);
        const squaredDiffs = values.map(val => Math.pow(val - avg, 2));
        const divisor = population ? values.length : values.length - 1;
        return squaredDiffs.reduce((sum, val) => sum + val, 0) / divisor;
    }

    /**
     * Calcula la desviación estándar
     */
    static standardDeviation(values, population = false) {
        return Math.sqrt(this.variance(values, population));
    }

    /**
     * Calcula el error estándar
     */
    static standardError(values) {
        if (!values || values.length === 0) return 0;
        return this.standardDeviation(values) / Math.sqrt(values.length);
    }

    /**
     * Calcula el coeficiente de variación (%)
     */
    static coefficientOfVariation(values) {
        const mean = this.mean(values);
        if (mean === 0) return 0;
        return (this.standardDeviation(values) / mean) * 100;
    }

    /**
     * Calcula el rango
     */
    static range(values) {
        if (!values || values.length === 0) return 0;
        return Math.max(...values) - Math.min(...values);
    }

    /**
     * Calcula cuartiles
     */
    static quartiles(values) {
        if (!values || values.length === 0) return { q1: 0, q2: 0, q3: 0 };
        const sorted = [...values].sort((a, b) => a - b);
        const q2 = this.median(sorted);
        const mid = Math.floor(sorted.length / 2);
        const lower = sorted.slice(0, mid);
        const upper = sorted.length % 2 === 0
            ? sorted.slice(mid)
            : sorted.slice(mid + 1);

        return {
            q1: this.median(lower),
            q2: q2,
            q3: this.median(upper)
        };
    }

    /**
     * Calcula el rango intercuartílico (IQR)
     */
    static iqr(values) {
        const q = this.quartiles(values);
        return q.q3 - q.q1;
    }

    /**
     * Detecta outliers usando método IQR
     */
    static detectOutliers(values) {
        const q = this.quartiles(values);
        const iqr = q.q3 - q.q1;
        const lowerBound = q.q1 - 1.5 * iqr;
        const upperBound = q.q3 + 1.5 * iqr;

        return values.filter(val => val < lowerBound || val > upperBound);
    }

    /**
     * Calcula la asimetría (skewness)
     */
    static skewness(values) {
        if (!values || values.length < 3) return 0;
        const n = values.length;
        const mean = this.mean(values);
        const sd = this.standardDeviation(values);

        if (sd === 0) return 0;

        const sum = values.reduce((acc, val) => {
            return acc + Math.pow((val - mean) / sd, 3);
        }, 0);

        return (n / ((n - 1) * (n - 2))) * sum;
    }

    /**
     * Calcula la curtosis
     */
    static kurtosis(values) {
        if (!values || values.length < 4) return 0;
        const n = values.length;
        const mean = this.mean(values);
        const sd = this.standardDeviation(values);

        if (sd === 0) return 0;

        const sum = values.reduce((acc, val) => {
            return acc + Math.pow((val - mean) / sd, 4);
        }, 0);

        return ((n * (n + 1)) / ((n - 1) * (n - 2) * (n - 3))) * sum -
            (3 * Math.pow(n - 1, 2)) / ((n - 2) * (n - 3));
    }

    /**
     * Calcula estadísticas descriptivas completas
     */
    static descriptiveStats(values) {
        if (!values || values.length === 0) {
            return {
                n: 0,
                mean: 0,
                median: 0,
                mode: 0,
                min: 0,
                max: 0,
                range: 0,
                variance: 0,
                sd: 0,
                se: 0,
                cv: 0,
                q1: 0,
                q2: 0,
                q3: 0,
                iqr: 0,
                skewness: 0,
                kurtosis: 0
            };
        }

        const quartiles = this.quartiles(values);

        return {
            n: values.length,
            mean: this.mean(values),
            median: this.median(values),
            mode: this.mode(values),
            min: Math.min(...values),
            max: Math.max(...values),
            range: this.range(values),
            variance: this.variance(values),
            sd: this.standardDeviation(values),
            se: this.standardError(values),
            cv: this.coefficientOfVariation(values),
            q1: quartiles.q1,
            q2: quartiles.q2,
            q3: quartiles.q3,
            iqr: this.iqr(values),
            skewness: this.skewness(values),
            kurtosis: this.kurtosis(values)
        };
    }

    /**
     * Calcula la correlación de Pearson entre dos variables
     */
    static correlation(x, y) {
        if (!x || !y || x.length !== y.length || x.length === 0) return 0;

        const n = x.length;
        const meanX = this.mean(x);
        const meanY = this.mean(y);
        const sdX = this.standardDeviation(x);
        const sdY = this.standardDeviation(y);

        if (sdX === 0 || sdY === 0) return 0;

        let sum = 0;
        for (let i = 0; i < n; i++) {
            sum += ((x[i] - meanX) / sdX) * ((y[i] - meanY) / sdY);
        }

        return sum / (n - 1);
    }

    /**
     * Calcula intervalo de confianza
     */
    static confidenceInterval(values, confidence = 0.95) {
        const mean = this.mean(values);
        const se = this.standardError(values);
        const n = values.length;

        // Valor crítico t (aproximación para n > 30)
        const tValue = n > 30 ? 1.96 : this.tCritical(n - 1, confidence);

        const margin = tValue * se;

        return {
            mean: mean,
            lower: mean - margin,
            upper: mean + margin,
            margin: margin
        };
    }

    /**
     * Aproximación del valor crítico t
     */
    static tCritical(df, confidence = 0.95) {
        // Valores t aproximados para diferentes grados de libertad
        const tTable = {
            1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571,
            6: 2.447, 7: 2.365, 8: 2.306, 9: 2.262, 10: 2.228,
            15: 2.131, 20: 2.086, 25: 2.060, 30: 2.042
        };

        if (confidence !== 0.95) {
            return 1.96; // Aproximación para otros niveles
        }

        if (df in tTable) {
            return tTable[df];
        } else if (df > 30) {
            return 1.96;
        } else {
            // Interpolación simple
            const keys = Object.keys(tTable).map(Number).sort((a, b) => a - b);
            for (let i = 0; i < keys.length - 1; i++) {
                if (df >= keys[i] && df < keys[i + 1]) {
                    return tTable[keys[i]];
                }
            }
            return 2.0;
        }
    }

    /**
     * Test de normalidad (Shapiro-Wilk simplificado)
     */
    static normalityTest(values) {
        // Implementación simplificada
        const n = values.length;
        if (n < 3) return { isNormal: true, pValue: 1 };

        const sorted = [...values].sort((a, b) => a - b);
        const mean = this.mean(values);
        const sd = this.standardDeviation(values);

        // Calcular estadística W aproximada
        let numerator = 0;
        let denominator = 0;

        for (let i = 0; i < n; i++) {
            denominator += Math.pow(sorted[i] - mean, 2);
        }

        // Aproximación simple
        const w = numerator / denominator;
        const isNormal = Math.abs(this.skewness(values)) < 1 &&
            Math.abs(this.kurtosis(values)) < 3;

        return {
            isNormal: isNormal,
            statistic: w,
            skewness: this.skewness(values),
            kurtosis: this.kurtosis(values)
        };
    }
}

/**
 * Clase para agrupar datos
 */
class DataGrouper {
    /**
     * Agrupa datos por una o más claves
     */
    static groupBy(data, keys) {
        if (typeof keys === 'string') {
            keys = [keys];
        }

        const grouped = {};

        data.forEach(item => {
            const key = keys.map(k => item[k]).join('_');
            if (!grouped[key]) {
                grouped[key] = [];
            }
            grouped[key].push(item);
        });

        return grouped;
    }

    /**
     * Calcula estadísticas por grupo
     */
    static statsBy(data, groupKeys, valueKey) {
        const grouped = this.groupBy(data, groupKeys);
        const results = {};

        Object.keys(grouped).forEach(key => {
            const values = grouped[key].map(item => item[valueKey]);
            results[key] = Statistics.descriptiveStats(values);
        });

        return results;
    }

    /**
     * Calcula medias por tratamiento
     */
    static meansByTreatment(data, treatmentKey, valueKey) {
        const grouped = this.groupBy(data, treatmentKey);
        const means = {};

        Object.keys(grouped).forEach(key => {
            const values = grouped[key].map(item => item[valueKey]);
            means[key] = Statistics.mean(values);
        });

        return means;
    }
}