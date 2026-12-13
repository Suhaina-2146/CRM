import { Component, computed, inject, input } from '@angular/core';
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  ChartConfiguration,
  ChartType,
  DoughnutController,
  Filler,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PieController,
  PointElement,
  Tooltip,
} from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { ThemeService } from '../../../core/services/theme.service';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  BarController,
  BarElement,
  DoughnutController,
  PieController,
  ArcElement,
  CategoryScale,
  LinearScale,
  Filler,
  Tooltip,
  Legend,
);

@Component({
  selector: 'cf-chart-wrapper',
  imports: [BaseChartDirective],
  template: `
    <div class="cf-chart" [style.height]="height()">
      <canvas
        baseChart
        [type]="type()"
        [data]="data()"
        [options]="mergedOptions()"
      ></canvas>
    </div>
  `,
  styles: `
    .cf-chart {
      position: relative;
      width: 100%;
    }
  `,
})
export class CfChartWrapperComponent {
  private readonly theme = inject(ThemeService);

  readonly type = input<ChartType>('line');
  readonly data = input.required<ChartConfiguration['data']>();
  readonly options = input<ChartConfiguration['options']>({});
  readonly height = input<string>('260px');

  protected readonly mergedOptions = computed<ChartConfiguration['options']>(() => {
    const isDark = this.theme.isDark();
    const tickColor = isDark ? '#94A3B8' : '#475569';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(15, 23, 42, 0.07)';
    const tooltipBg = isDark ? '#121A33' : '#FFFFFF';
    const tooltipText = isDark ? '#F1F5F9' : '#0F172A';
    const tooltipBorder = isDark ? 'rgba(148, 163, 184, 0.2)' : 'rgba(15, 23, 42, 0.1)';
    const isCircular = this.type() === 'doughnut' || this.type() === 'pie';

    const custom = this.options() ?? {};
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: tickColor,
            boxWidth: 10,
            usePointStyle: true,
            font: { family: 'Inter, sans-serif', size: 12 },
          },
        },
        tooltip: {
          backgroundColor: tooltipBg,
          titleColor: tooltipText,
          bodyColor: tickColor,
          borderColor: tooltipBorder,
          borderWidth: 1,
          padding: 10,
          cornerRadius: 8,
        },
        ...(custom.plugins ?? {}),
      },
      ...(isCircular
        ? {}
        : {
            scales: {
              x: {
                grid: { color: 'transparent' },
                ticks: { color: tickColor, font: { family: 'Inter, sans-serif', size: 11 } },
              },
              y: {
                grid: { color: gridColor },
                ticks: { color: tickColor, font: { family: 'JetBrains Mono, monospace', size: 11 } },
              },
            },
          }),
      ...custom,
    };
  });
}
