<template>
  <div class="advanced-chart-wrapper" :style="wrapperStyle">
    <div ref="chartContainer" class="chart-container" :style="containerStyle"></div>
  </div>
</template>

<script>
import * as echarts from 'echarts';
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';

export default {
  props: {
    uid: { type: String, required: true },
    content: { type: Object, required: true },
    /* wwEditor:start */
    wwEditorState: { type: Object, required: true },
    /* wwEditor:end */
  },
  emits: ['trigger-event'],
  setup(props, { emit }) {
    const chartContainer = ref(null);
    const chartInstance = ref(null);

    /* wwEditor:start */
    const isEditing = computed(() => props.wwEditorState?.isEditing);
    /* wwEditor:end */

    // Internal variables for component state
    const { value: hoveredValue, setValue: setHoveredValue } = wwLib.wwVariable.useComponentVariable({
      uid: props.uid,
      name: 'hoveredValue',
      type: 'any',
      defaultValue: null,
    });

    const { value: selectedValue, setValue: setSelectedValue } = wwLib.wwVariable.useComponentVariable({
      uid: props.uid,
      name: 'selectedValue',
      type: 'any',
      defaultValue: null,
    });

    const { value: totalValue, setValue: setTotalValue } = wwLib.wwVariable.useComponentVariable({
      uid: props.uid,
      name: 'totalValue',
      type: 'number',
      defaultValue: 0,
    });

    const { value: chartReady, setValue: setChartReady } = wwLib.wwVariable.useComponentVariable({
      uid: props.uid,
      name: 'chartReady',
      type: 'boolean',
      defaultValue: false,
    });

    // Process chart data with formula mapping
    const processedChartData = computed(() => {
      try {
        const rawData = props.content?.chartData;

        // Guard: Ensure rawData is a valid array
        if (!rawData || !Array.isArray(rawData) || rawData.length === 0) {
          return [];
        }

        const { resolveMappingFormula } = wwLib.wwFormula.useFormula();

        return rawData.map((item, index) => {
          // Safely resolve mapped values
          let name = item?.name ?? item?.label ?? `Item ${index + 1}`;
          let value = item?.value ?? 0;
          let color = item?.color ?? null; // Get individual color if provided

          // Try formula mapping if available
          try {
            if (props.content?.chartDataNameFormula) {
              const mappedName = resolveMappingFormula(props.content.chartDataNameFormula, item);
              if (mappedName !== undefined && mappedName !== null) {
                name = mappedName;
              }
            }
            if (props.content?.chartDataValueFormula) {
              const mappedValue = resolveMappingFormula(props.content.chartDataValueFormula, item);
              if (mappedValue !== undefined && mappedValue !== null) {
                value = mappedValue;
              }
            }
          } catch (formulaError) {
            console.warn('Advanced Chart: Formula mapping error', formulaError);
          }

          return {
            name: String(name),
            value: Number(value) || 0,
            color: color, // Include individual color
            originalItem: item,
          };
        });
      } catch (error) {
        console.error('Advanced Chart: Error processing chart data', error);
        return [];
      }
    });


    // Calculate total value
    watch(processedChartData, (newData) => {
      const total = newData.reduce((sum, item) => sum + (item?.value || 0), 0);
      setTotalValue(total);
    }, { immediate: true });

    // Color palette computed - use primary/secondary colors if set
    const colorPalette = computed(() => {
      const defaultColors = [
        '#667EEA', '#764BA2', '#F093FB', '#4FACFE',
        '#43E97B', '#FA709A', '#FEE140', '#30CFD0'
      ];

      try {
        // PRIORITY 1: Use primary/secondary colors if provided
        const primaryColor = props.content?.primaryColor;
        const secondaryColor = props.content?.secondaryColor;

        if (primaryColor || secondaryColor) {
          const customColors = [
            primaryColor || defaultColors[0],
            secondaryColor || defaultColors[1],
            ...defaultColors.slice(2)
          ];
          console.log('Advanced Chart: Using primary/secondary colors', { primary: primaryColor, secondary: secondaryColor });
          return customColors;
        }

        // PRIORITY 2: Check if custom palette is provided
        const palette = props.content?.colorPalette;
        if (Array.isArray(palette) && palette.length > 0) {
          const filtered = palette.filter(c => c && typeof c === 'string' && c.length > 0 && c.startsWith('#'));
          if (filtered.length > 0) {
            console.log('Advanced Chart: Using custom color palette', filtered);
            return filtered;
          }
        }

        // PRIORITY 3: Default gradient colors (Stripe/Figma style)
        console.log('Advanced Chart: Using default colors');
        return defaultColors;
      } catch (error) {
        console.error('Advanced Chart: Error computing color palette', error);
        return defaultColors;
      }
    });

    // Generate gradient color
    const generateGradient = (color1, color2) => {
      // Ensure colors are valid strings
      const c1 = typeof color1 === 'string' && color1.length > 0 ? color1 : '#667EEA';
      const c2 = typeof color2 === 'string' && color2.length > 0 ? color2 : '#764BA2';

      return {
        type: 'linear',
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: c1 },
          { offset: 1, color: c2 }
        ]
      };
    };

    // Theme configuration
    const themeConfig = computed(() => {
      const isDark = props.content?.darkMode;
      const bgColor = props.content?.backgroundColor || (isDark ? '#1F2937' : '#FFFFFF');
      const textColor = props.content?.textColor || (isDark ? '#F9FAFB' : '#374151');
      const gridColor = props.content?.gridColor || (isDark ? '#374151' : '#E5E7EB');

      return {
        backgroundColor: bgColor,
        textStyle: {
          color: textColor,
          fontFamily: props.content?.fontFamily || 'Inter, -apple-system, sans-serif',
          fontSize: props.content?.fontSize || 12,
        },
        gridColor,
        isDark,
      };
    });

    // Chart configuration builder
    const buildChartOption = () => {
      try {
        const chartType = props.content?.chartType || 'line';
        const data = processedChartData.value;
        const theme = themeConfig.value;

        // Guard: Don't build chart if no data
        if (!data || !Array.isArray(data) || data.length === 0) {
          console.warn('Advanced Chart: No data available for chart');
          return null;
        }

        // Guard: Validate theme config exists
        if (!theme || !theme.textStyle) {
          console.warn('Advanced Chart: Invalid theme config');
          return null;
        }

        // Base configuration
        const option = {
          backgroundColor: theme.backgroundColor || '#FFFFFF',
          textStyle: theme.textStyle,
          animation: props.content?.animationEnabled !== false,
          animationDuration: props.content?.animationDuration || 750,
          animationEasing: 'cubicOut',
        };

      // Title configuration
      if (props.content?.title) {
        option.title = {
          text: props.content.title,
          subtext: props.content?.subtitle || '',
          left: 'center',
          top: 20,
          padding: [10, 0, 10, 0],
          textStyle: {
            color: theme.textStyle.color,
            fontSize: Math.max(theme.textStyle.fontSize + 6, 18),
            fontWeight: '600',
            fontFamily: theme.textStyle.fontFamily,
          },
          subtextStyle: {
            color: theme.textStyle.color,
            fontSize: theme.textStyle.fontSize + 2,
            fontFamily: theme.textStyle.fontFamily,
          }
        };
      }

      // Tooltip configuration
      if (props.content?.showTooltip !== false) {
        option.tooltip = {
          trigger: chartType === 'pie' || chartType === 'donut' ? 'item' : 'axis',
          backgroundColor: theme.isDark ? 'rgba(31, 41, 55, 0.95)' : 'rgba(255, 255, 255, 0.95)',
          borderColor: theme.gridColor,
          borderWidth: 1,
          textStyle: {
            color: theme.textStyle.color,
            fontSize: theme.textStyle.fontSize,
            fontFamily: theme.textStyle.fontFamily,
          },
          padding: [8, 12],
          extraCssText: 'box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); border-radius: 6px;',
        };
      }

      // Legend configuration
      if (props.content?.showLegend !== false) {
        const legendPos = props.content?.legendPosition || 'top';

        // Only allow interactive legends for pie and donut charts
        const legendClickableCharts = ['pie', 'donut'];
        const legendClickable = legendClickableCharts.includes(chartType);

        option.legend = {
          show: true,
          [legendPos]: legendPos === 'top' || legendPos === 'bottom' ? 10 : 'center',
          left: legendPos === 'left' ? 10 : legendPos === 'right' ? 'auto' : 'center',
          right: legendPos === 'right' ? 10 : 'auto',
          orient: legendPos === 'left' || legendPos === 'right' ? 'vertical' : 'horizontal',
          textStyle: {
            color: theme.textStyle.color,
            fontSize: theme.textStyle.fontSize,
            fontFamily: theme.textStyle.fontFamily,
          },
          itemGap: 15,
          itemWidth: 14,
          itemHeight: 14,
          // CRITICAL: For pie/donut use 'multiple' to toggle slices, for others disable completely
          selectedMode: legendClickable ? 'multiple' : false,
        };
      }

      // Grid configuration (for cartesian charts)
      if (!['pie', 'donut', 'treemap', 'sunburst'].includes(chartType)) {
        const hasTitle = props.content?.title;
        const hasSubtitle = props.content?.subtitle;
        const titleHeight = hasTitle ? (hasSubtitle ? 100 : 70) : 30;

        option.grid = {
          left: '50px',
          right: '30px',
          bottom: '50px',
          top: titleHeight,
          containLabel: true,
        };

        // X-Axis
        option.xAxis = {
          type: 'category',
          data: data.map(item => item?.name),
          axisLine: {
            lineStyle: {
              color: theme.gridColor,
            }
          },
          axisLabel: {
            color: theme.textStyle.color,
            fontSize: theme.textStyle.fontSize,
            fontFamily: theme.textStyle.fontFamily,
            rotate: data.length > 10 ? 45 : 0,
          },
          axisTick: {
            show: false,
          },
        };

        // Y-Axis
        option.yAxis = {
          type: 'value',
          axisLine: {
            show: false,
          },
          axisTick: {
            show: false,
          },
          axisLabel: {
            color: theme.textStyle.color,
            fontSize: theme.textStyle.fontSize,
            fontFamily: theme.textStyle.fontFamily,
          },
          splitLine: {
            show: props.content?.showGrid !== false,
            lineStyle: {
              color: theme.gridColor,
              type: 'dashed',
            }
          },
        };

        // Data zoom slider
        if (props.content?.enableDataZoom) {
          option.dataZoom = [
            {
              type: 'slider',
              show: true,
              xAxisIndex: [0],
              start: 0,
              end: 100,
              height: 20,
              bottom: 10,
              handleSize: '80%',
              textStyle: {
                color: theme.textStyle.color,
              },
              borderColor: theme.gridColor,
              fillerColor: `${colorPalette.value[0]}30`,
              handleStyle: {
                color: colorPalette.value[0],
              },
            }
          ];
          option.grid.bottom = '80px';
        }

        // Zoom (toolbox)
        if (props.content?.enableZoom) {
          option.toolbox = {
            feature: {
              dataZoom: {
                yAxisIndex: 'none'
              },
              restore: {},
            },
            iconStyle: {
              borderColor: theme.textStyle.color,
            }
          };
        }
      }

      // Chart type specific configurations
      switch (chartType) {
        case 'line':
          const lineSeries = {
            type: 'line', // CRITICAL: type must be first for ECharts
            name: 'Data',
            data: data.map(item => Number(item?.value) || 0),
            smooth: props.content?.smooth !== false,
            symbolSize: 6,
            symbol: 'circle',
            lineStyle: {
              width: 3,
              color: colorPalette.value[0] || '#667EEA',
            },
            itemStyle: {
              color: colorPalette.value[0] || '#667EEA',
            },
            emphasis: {
              focus: 'series',
              itemStyle: {
                borderWidth: 3,
                borderColor: theme.backgroundColor || '#FFFFFF',
                shadowBlur: 10,
                shadowColor: colorPalette.value[0] || '#667EEA',
              }
            },
            label: {
              show: props.content?.showLabels === true,
              position: 'top',
              color: theme.textStyle?.color || '#374151',
              fontSize: (theme.textStyle?.fontSize || 12) - 1,
            }
          };

          // Only add areaStyle if showArea is true
          if (props.content?.showArea) {
            lineSeries.areaStyle = {
              color: generateGradient(
                `${colorPalette.value[0] || '#667EEA'}80`,
                `${colorPalette.value[1] || '#764BA2'}10`
              )
            };
          }

          option.series = [lineSeries];
          break;

        case 'bar':
          const barSeries = {
            type: 'bar', // CRITICAL: type must be first for ECharts
            name: 'Data',
            data: data.map(item => Number(item?.value) || 0),
            itemStyle: {
              color: generateGradient(
                colorPalette.value[0] || '#667EEA',
                colorPalette.value[1] || '#764BA2'
              ),
              borderRadius: [props.content?.borderRadius || 8, props.content?.borderRadius || 8, 0, 0],
            },
            emphasis: {
              focus: 'series',
              itemStyle: {
                shadowBlur: 10,
                shadowColor: colorPalette.value[0] || '#667EEA',
              }
            },
            label: {
              show: props.content?.showLabels === true,
              position: 'top',
              color: theme.textStyle?.color || '#374151',
              fontSize: (theme.textStyle?.fontSize || 12) - 1,
            },
            barMaxWidth: 60,
          };

          if (props.content?.stacked) {
            barSeries.stack = 'total';
          }

          option.series = [barSeries];
          break;

        case 'area':
          const areaSeries = {
            type: 'line', // CRITICAL: type must be first for ECharts
            name: 'Data',
            data: data.map(item => Number(item?.value) || 0),
            smooth: props.content?.smooth !== false,
            symbolSize: 6,
            symbol: 'circle',
            areaStyle: {
              color: generateGradient(
                `${colorPalette.value[0] || '#667EEA'}CC`,
                `${colorPalette.value[1] || '#764BA2'}33`
              )
            },
            lineStyle: {
              width: 2,
              color: colorPalette.value[0] || '#667EEA',
            },
            itemStyle: {
              color: colorPalette.value[0] || '#667EEA',
            },
            emphasis: {
              focus: 'series',
              itemStyle: {
                borderWidth: 3,
                borderColor: theme.backgroundColor || '#FFFFFF',
                shadowBlur: 10,
                shadowColor: colorPalette.value[0] || '#667EEA',
              }
            },
            label: {
              show: props.content?.showLabels === true,
              position: 'top',
              color: theme.textStyle?.color || '#374151',
              fontSize: (theme.textStyle?.fontSize || 12) - 1,
            }
          };

          if (props.content?.stacked) {
            areaSeries.stack = 'total';
          }

          option.series = [areaSeries];
          break;

        case 'pie':
        case 'donut':
          const isDonut = chartType === 'donut';
          const radius = isDonut
            ? [`${props.content?.innerRadius || 50}%`, '70%']
            : ['0%', '70%'];

          option.series = [{
            name: isDonut ? 'Donut' : 'Pie',
            type: 'pie',
            radius: radius,
            center: ['50%', '50%'],
            data: data.map((item, index) => ({
              name: item?.name || `Item ${index + 1}`,
              value: item?.value || 0,
              itemStyle: {
                // Use individual color if provided, otherwise use palette
                color: item?.color || colorPalette.value[index % colorPalette.value.length],
                borderRadius: 8,
                borderColor: theme.backgroundColor,
                borderWidth: 2,
              }
            })),
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.3)'
              }
            },
            label: {
              show: props.content?.showLabels === true,
              color: theme.textStyle.color,
              fontSize: theme.textStyle.fontSize,
              fontFamily: theme.textStyle.fontFamily,
              formatter: '{b}: {c} ({d}%)'
            },
            labelLine: {
              show: props.content?.showLabels === true,
              lineStyle: {
                color: theme.gridColor,
              }
            },
          }];

          // Center label for donut/pie
          if (props.content?.centerLabel) {
            option.graphic = [{
              type: 'text',
              left: 'center',
              top: 'center',
              style: {
                text: props.content.centerLabel,
                textAlign: 'center',
                fill: theme.textStyle.color,
                fontSize: Math.max(theme.textStyle.fontSize + 8, 20),
                fontWeight: '600',
                fontFamily: theme.textStyle.fontFamily,
              }
            }];
          }
          break;

        case 'candlestick':
          // For candlestick, expect data format: [open, close, low, high]
          const candlestickData = data.map(item => {
            const val = item?.value;
            if (Array.isArray(val) && val.length >= 4) {
              return val;
            }
            // Fallback: generate mock candlestick data
            const base = Number(val) || 100;
            return [
              base * 0.95,
              base * 1.05,
              base * 0.9,
              base * 1.1
            ];
          });

          option.series = [{
            name: 'Candlestick',
            type: 'candlestick',
            data: candlestickData,
            itemStyle: {
              color: colorPalette.value[0],
              color0: colorPalette.value[1],
              borderColor: colorPalette.value[0],
              borderColor0: colorPalette.value[1],
              borderWidth: 2,
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowColor: 'rgba(0, 0, 0, 0.3)'
              }
            }
          }];
          break;

        case 'treemap':
          option.series = [{
            name: 'Treemap',
            type: 'treemap',
            roam: false, // CRITICAL: Disable zoom/pan to prevent clearing
            nodeClick: false, // CRITICAL: Disable drill-down on click
            data: data.map((item, index) => ({
              name: item?.name || `Item ${index + 1}`,
              value: item?.value || 0,
              itemStyle: {
                // Use individual color if provided, otherwise use palette
                color: item?.color || colorPalette.value[index % colorPalette.value.length],
                borderRadius: 4,
                borderColor: theme.backgroundColor,
                borderWidth: 2,
                gapWidth: 2,
              }
            })),
            label: {
              show: props.content?.showLabels !== false,
              formatter: '{b}\n{c}',
              color: '#fff',
              fontSize: theme.textStyle.fontSize,
              fontFamily: theme.textStyle.fontFamily,
            },
            upperLabel: {
              show: false, // Hide upper level labels
            },
            breadcrumb: {
              show: false, // Hide breadcrumb navigation
            },
            levels: [
              {
                itemStyle: {
                  borderColor: theme.backgroundColor,
                  borderWidth: 2,
                  gapWidth: 2,
                }
              }
            ]
          }];
          break;

        case 'sunburst':
          // Transform flat data to hierarchical structure
          const sunburstData = {
            name: 'root',
            children: data.map((item, index) => ({
              name: item?.name || `Item ${index + 1}`,
              value: item?.value || 0,
              itemStyle: {
                // Use individual color if provided, otherwise use palette
                color: item?.color || colorPalette.value[index % colorPalette.value.length],
              }
            }))
          };

          option.series = [{
            name: 'Sunburst',
            type: 'sunburst',
            data: [sunburstData],
            radius: [0, '90%'],
            nodeClick: false, // CRITICAL: Disable drill-down on click
            label: {
              show: props.content?.showLabels !== false,
              color: '#fff',
              fontSize: theme.textStyle.fontSize,
              fontFamily: theme.textStyle.fontFamily,
            },
            itemStyle: {
              borderRadius: 4,
              borderWidth: 2,
              borderColor: theme.backgroundColor,
            },
            emphasis: {
              focus: 'ancestor'
            },
          }];
          break;

        default:
          // Default to line chart
          option.series = [{
            type: 'line', // CRITICAL: type must be first for ECharts
            name: 'Data',
            data: data.map(item => Number(item?.value) || 0),
            symbolSize: 6,
            symbol: 'circle',
            lineStyle: {
              width: 2,
              color: colorPalette.value[0] || '#667EEA',
            },
            itemStyle: {
              color: colorPalette.value[0] || '#667EEA',
            },
            emphasis: {
              focus: 'series',
              itemStyle: {
                borderWidth: 3,
                borderColor: theme.backgroundColor || '#FFFFFF',
                shadowBlur: 10,
                shadowColor: colorPalette.value[0] || '#667EEA',
              }
            },
          }];
      }

      // CRITICAL: Final validation before returning
      if (!option.series || !Array.isArray(option.series) || option.series.length === 0) {
        console.error('Advanced Chart: No series generated', { chartType, dataLength: data.length });
        return null;
      }

      // Validate all series have type
      const invalidSeries = option.series.filter(s => !s || !s.type);
      if (invalidSeries.length > 0) {
        console.error('Advanced Chart: Series missing type property', invalidSeries);
        return null;
      }

      return option;
    } catch (error) {
      console.error('Advanced Chart: Error building chart option', error);
      return null;
    }
    };

    // Initialize chart
    const initChart = () => {
      if (!chartContainer.value) {
        console.warn('Advanced Chart: Container ref not available');
        return;
      }

      try {
        // CRITICAL: Validate container has actual dimensions
        const rect = chartContainer.value.getBoundingClientRect();
        if (!rect || rect.width === 0 || rect.height === 0) {
          console.warn('Advanced Chart: Container has no dimensions', { width: rect?.width, height: rect?.height });
          // Retry after a short delay to allow layout to complete
          setTimeout(() => {
            if (chartContainer.value) {
              const retryRect = chartContainer.value.getBoundingClientRect();
              if (retryRect && retryRect.width > 0 && retryRect.height > 0) {
                initChart();
              } else {
                console.error('Advanced Chart: Container still has no dimensions after retry');
              }
            }
          }, 100);
          return;
        }

        // CRITICAL: Properly dispose existing instance before creating new one
        if (chartInstance.value) {
          try {
            chartInstance.value.dispose();
          } catch (disposeError) {
            console.warn('Advanced Chart: Error disposing previous instance', disposeError);
          }
          chartInstance.value = null;
        }

        // Build chart option
        const option = buildChartOption();

        // Guard: Don't initialize if no valid option (already validated in buildChartOption)
        if (!option) {
          console.warn('Advanced Chart: No valid chart option generated. Waiting for valid data...');
          setChartReady(false);
          // Retry after a delay in case data is still loading
          setTimeout(() => {
            if (chartContainer.value && !chartInstance.value) {
              console.log('Advanced Chart: Retrying initialization...');
              initChart();
            }
          }, 500);
          return;
        }

        // CRITICAL: Clear container before reinitializing
        chartContainer.value.innerHTML = '';

        // Create new instance with explicit dimensions
        chartInstance.value = echarts.init(chartContainer.value, null, {
          width: rect.width,
          height: rect.height,
          renderer: 'canvas' // Explicitly use canvas renderer
        });

        // Set option with notMerge=true to completely replace previous config
        chartInstance.value.setOption(option, {
          notMerge: true, // Don't merge with previous options
          replaceMerge: ['series', 'xAxis', 'yAxis'], // Replace these completely
          lazyUpdate: false // Update immediately
        });

        // CRITICAL: Remove all previous event listeners before adding new ones
        chartInstance.value.off('mouseover');
        chartInstance.value.off('click');
        chartInstance.value.off('mouseout');

        // Determine if this chart type supports click events safely
        const clickSafeCharts = ['pie', 'donut', 'treemap', 'sunburst'];
        const isClickSafe = clickSafeCharts.includes(chartType);

        // Event listeners - CRITICAL: Don't trigger reinitialization
        chartInstance.value.on('mouseover', (params) => {
          if (!params) return;

          try {
            const data = {
              value: params.value ?? params.data?.value ?? null,
              name: params.name ?? params.data?.name ?? null,
              seriesName: params.seriesName ?? null,
              dataIndex: params.dataIndex ?? null,
              seriesIndex: params.seriesIndex ?? null,
              componentType: params.componentType ?? null,
            };
            setHoveredValue(data);

            if (props.content?.showTooltip !== false) {
              emit('trigger-event', {
                name: 'data-hover',
                event: data,
              });
            }
          } catch (error) {
            console.warn('Advanced Chart: Error in mouseover handler', error);
          }
        });

        // Only add click handler for safe chart types
        if (isClickSafe) {
          chartInstance.value.on('click', (params) => {
            if (!params) return;

            try {
              const data = {
                value: params.value ?? params.data?.value ?? null,
                name: params.name ?? params.data?.name ?? null,
                seriesName: params.seriesName ?? null,
                dataIndex: params.dataIndex ?? null,
                seriesIndex: params.seriesIndex ?? null,
                componentType: params.componentType ?? null,
              };
              setSelectedValue(data);

              emit('trigger-event', {
                name: 'data-click',
                event: data,
              });
            } catch (error) {
              console.warn('Advanced Chart: Error in click handler', error);
            }
          });
        }

        // Add mouseout handler to clear hover state safely
        chartInstance.value.on('mouseout', () => {
          setHoveredValue(null);
        });

        // Mark chart as ready
        setChartReady(true);
        emit('trigger-event', {
          name: 'chart-load',
          event: { success: true },
        });
      } catch (error) {
        console.error('Advanced Chart: Error initializing chart', error);
        setChartReady(false);
        emit('trigger-event', {
          name: 'chart-load',
          event: { success: false, error: error?.message || String(error) },
        });
      }
    };

    // Resize handler
    const handleResize = () => {
      if (chartInstance.value) {
        chartInstance.value.resize();
      }
    };

    // Debounce function to prevent excessive reinitializations
    let reinitTimeout = null;
    const debouncedReinit = () => {
      if (reinitTimeout) {
        clearTimeout(reinitTimeout);
      }
      reinitTimeout = setTimeout(() => {
        if (chartContainer.value && chartInstance.value) {
          initChart();
        }
      }, 150);
    };

    // Watch ONLY properties that require full reinitialization
    watch(() => [
      props.content?.chartType,
      processedChartData.value,
    ], () => {
      debouncedReinit();
    }, { deep: true });

    // Watch style properties and update - CRITICAL: Always use notMerge: true
    watch(() => [
      props.content?.darkMode,
      props.content?.primaryColor,
      props.content?.secondaryColor,
      props.content?.backgroundColor,
      props.content?.textColor,
      props.content?.gridColor,
      props.content?.colorPalette,
      props.content?.title,
      props.content?.subtitle,
      props.content?.centerLabel,
      props.content?.showGrid,
      props.content?.showLabels,
      props.content?.showTooltip,
      props.content?.showLegend,
      props.content?.legendPosition,
      props.content?.animationEnabled,
      props.content?.animationDuration,
      props.content?.fontFamily,
      props.content?.fontSize,
      props.content?.borderRadius,
      props.content?.smooth,
      props.content?.showArea,
      props.content?.stacked,
      props.content?.innerRadius,
      props.content?.enableZoom,
      props.content?.enableDataZoom,
    ], () => {
      // CRITICAL: Use notMerge: true to prevent incomplete series issues
      if (chartInstance.value) {
        const option = buildChartOption();
        if (option && option.series && option.series.length > 0) {
          try {
            chartInstance.value.setOption(option, {
              notMerge: true, // CRITICAL: Always replace completely
              replaceMerge: ['series', 'xAxis', 'yAxis'],
              lazyUpdate: false
            });
          } catch (error) {
            console.error('Advanced Chart: Error updating chart options', error);
            // If update fails, try full reinit
            debouncedReinit();
          }
        }
      }
    }, { deep: true });

    // Watch height changes separately and trigger resize
    watch(() => props.content?.height, (newHeight, oldHeight) => {
      if (newHeight !== oldHeight && chartInstance.value && chartContainer.value) {
        // Small delay to allow CSS to apply
        setTimeout(() => {
          if (chartInstance.value && chartContainer.value) {
            // Get new dimensions and resize
            const rect = chartContainer.value.getBoundingClientRect();
            console.log('Advanced Chart: Height changed, resizing', { width: rect.width, height: rect.height });
            chartInstance.value.resize({
              width: rect.width,
              height: rect.height
            });
          }
        }, 150);
      }
    });

    // Computed styles - watch for height changes
    const wrapperStyle = computed(() => {
      const height = props.content?.height || '400px';
      return {
        width: '600px', // Default width for better initial display
        maxWidth: '100%', // Respect parent container width
        height: height,
        minHeight: '200px', // Ensure minimum height
        backgroundColor: themeConfig.value.backgroundColor,
        borderRadius: '12px',
        padding: '16px',
        boxShadow: themeConfig.value.isDark
          ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)'
          : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        transition: 'all 0.3s ease',
      };
    });

    const containerStyle = computed(() => ({
      width: '100%',
      height: '100%',
      minHeight: '200px',
    }));

    // Lifecycle
    onMounted(() => {
      // Add resize listener first
      let hasInitialized = false;
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;

          // Initialize chart once we have valid dimensions
          if (!hasInitialized && width > 0 && height > 0) {
            console.log('Advanced Chart: First valid dimensions detected', { width, height });
            hasInitialized = true;
            // Small delay to ensure stable dimensions
            setTimeout(() => {
              initChart();
            }, 50);
          } else if (hasInitialized && chartInstance.value) {
            // Just resize on subsequent dimension changes
            handleResize();
          }
        }
      });

      if (chartContainer.value) {
        resizeObserver.observe(chartContainer.value);
      }

      // Fallback: Initialize after timeout if ResizeObserver doesn't fire
      const fallbackTimeout = setTimeout(() => {
        if (!hasInitialized && chartContainer.value) {
          const rect = chartContainer.value.getBoundingClientRect();
          console.log('Advanced Chart: Fallback initialization', { width: rect.width, height: rect.height });
          if (rect.width > 0 && rect.height > 0) {
            hasInitialized = true;
            initChart();
          }
        }
      }, 200);

      // Cleanup
      return () => {
        clearTimeout(fallbackTimeout);
        resizeObserver.disconnect();
      };
    });

    onUnmounted(() => {
      if (chartInstance.value) {
        chartInstance.value.dispose();
        chartInstance.value = null;
      }
    });

    return {
      chartContainer,
      wrapperStyle,
      containerStyle,
      /* wwEditor:start */
      isEditing,
      /* wwEditor:end */
    };
  },
};
</script>

<style lang="scss" scoped>
.advanced-chart-wrapper {
  position: relative;
  overflow: hidden;

  .chart-container {
    position: relative;
  }
}

// Smooth transitions for theme changes
* {
  transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}
</style>
