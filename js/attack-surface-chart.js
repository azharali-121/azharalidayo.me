'use strict';

// Illustrative radar chart showing a *conceptual* model of where attack
// surface tends to concentrate in a typical layered web app - the values
// below are illustrative weightings for the visualization, not a measured
// audit of this site (see the caption text next to the chart).
document.addEventListener('DOMContentLoaded', function () {
    const ctx = document.getElementById('attackSurfaceChart');
    if (!ctx || typeof Chart === 'undefined') return;

    new Chart(ctx, {
        type: 'radar',
        data: {
            labels: [
                'UI Surface',
                'Client Logic',
                'Backend APIs',
                'Security Layer',
                'Performance',
            ],
            datasets: [{
                label: 'Illustrative Relative Exposure',
                data: [85, 80, 70, 65, 75],
                backgroundColor: 'rgba(0, 255, 255, 0.15)',
                borderColor: '#0ff',
                borderWidth: 2,
                pointBackgroundColor: '#0ff',
                pointBorderColor: '#0a0f1f',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointHoverBackgroundColor: '#00ff41',
                pointHoverBorderColor: '#0ff',
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: '#0ff',
                        font: {
                            family: "'Courier New', 'Consolas', monospace",
                            size: 14,
                            weight: '600',
                        },
                        padding: 15,
                    },
                },
                tooltip: {
                    backgroundColor: 'rgba(10, 15, 31, 0.95)',
                    titleColor: '#0ff',
                    bodyColor: '#fff',
                    borderColor: '#0ff',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: true,
                    callbacks: {
                        label: function (context) {
                            return context.dataset.label + ': ' + context.parsed.r + '%';
                        },
                    },
                },
            },
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    min: 0,
                    ticks: {
                        stepSize: 20,
                        color: '#0ff',
                        backdropColor: 'transparent',
                        font: {
                            family: "'Courier New', 'Consolas', monospace",
                            size: 12,
                        },
                    },
                    grid: {
                        color: 'rgba(0, 255, 255, 0.2)',
                        circular: true,
                    },
                    pointLabels: {
                        color: '#0ff',
                        font: {
                            family: "'Courier New', 'Consolas', monospace",
                            size: 13,
                            weight: '700',
                        },
                        padding: 10,
                    },
                    angleLines: {
                        color: 'rgba(0, 255, 255, 0.3)',
                    },
                },
            },
            animation: {
                duration: 1500,
                easing: 'easeInOutQuart',
            },
        },
    });
});
