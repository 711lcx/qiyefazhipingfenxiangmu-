<template>
  <div ref="chartRef" class="score-radar-chart" role="img" :aria-label="`${companyName}一级指标得分雷达图`"></div>
</template>

<script setup>
import * as echarts from 'echarts/core'
import { RadarChart } from 'echarts/charts'
import { TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([RadarChart, TooltipComponent, CanvasRenderer])

const props = defineProps({
  scores: {
    type: Array,
    default: () => []
  },
  companyName: {
    type: String,
    default: ''
  }
})

const chartRef = ref(null)
let chart
let resizeObserver

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]))
}

function renderChart() {
  if (!chartRef.value || !props.scores.length) return
  if (!chart) {
    chart = echarts.init(chartRef.value)
  }

  chart.setOption({
    animationDuration: 600,
    tooltip: {
      trigger: 'item',
      formatter: params => {
        const rows = props.scores.map(item => `${escapeHtml(item.name)}：<b>${Number(item.score).toFixed(2)}</b>`).join('<br/>')
        return `<b>${escapeHtml(props.companyName || '评价得分')}</b><br/>${rows}`
      }
    },
    radar: {
      center: ['50%', '53%'],
      radius: '62%',
      splitNumber: 5,
      indicator: props.scores.map(item => ({ name: item.name, max: 100 })),
      axisName: {
        color: '#2e3e47',
        fontSize: 12,
        fontWeight: 600,
        lineHeight: 18,
        align: 'center',
        formatter: name => `${name}\n{max|满分 100}`,
        rich: {
          max: {
            color: '#8a949b',
            fontSize: 10,
            fontWeight: 400,
            lineHeight: 16
          }
        }
      },
      splitArea: {
        areaStyle: {
          color: ['rgba(66, 111, 143, 0.02)', 'rgba(66, 111, 143, 0.045)']
        }
      },
      splitLine: {
        lineStyle: {
          color: '#dfe7eb'
        }
      },
      axisLine: {
        lineStyle: {
          color: '#dfe7eb'
        }
      }
    },
    series: [
      {
        name: '一级指标得分',
        type: 'radar',
        symbol: 'circle',
        symbolSize: 7,
        lineStyle: {
          width: 2,
          color: '#426f8f'
        },
        itemStyle: {
          color: '#426f8f'
        },
        areaStyle: {
          color: 'rgba(66, 111, 143, 0.14)'
        },
        label: {
          show: true,
          position: 'top',
          color: '#2e3e47',
          fontSize: 11,
          fontWeight: 600,
          formatter: params => Number(params.value).toFixed(1),
          textBorderColor: '#fffefa',
          textBorderWidth: 2
        },
        data: [
          {
            name: props.companyName || '评价得分',
            value: props.scores.map(item => Number(item.score).toFixed(2))
          }
        ]
      }
    ]
  }, true)
}

onMounted(() => {
  renderChart()
  resizeObserver = new ResizeObserver(() => chart?.resize())
  resizeObserver.observe(chartRef.value)
})

watch(
  () => props.scores,
  () => nextTick(renderChart),
  { deep: true }
)

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  chart?.dispose()
  chart = null
})
</script>

<style scoped>
.score-radar-chart {
  width: 100%;
  height: 420px;
}
</style>
