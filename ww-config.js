export default {
  editor: {
    label: {
      en: "Advanced Chart",
    },
    icon: "chart-line",
  },
  triggerEvents: [
    {
      name: 'data-hover',
      label: { en: 'On data hover' },
      event: {
        value: null,
        seriesName: '',
        dataIndex: 0
      },
      default: true
    },
    {
      name: 'data-click',
      label: { en: 'On data click' },
      event: {
        value: null,
        seriesName: '',
        dataIndex: 0
      }
    },
    {
      name: 'chart-load',
      label: { en: 'On chart load' },
      event: {
        success: true
      }
    },
  ],
  properties: {
    // Chart Type Selection
    chartType: {
      label: { en: 'Chart Type' },
      type: 'TextSelect',
      section: 'settings',
      options: {
        options: [
          { value: 'line', label: 'Line Chart' },
          { value: 'bar', label: 'Bar Chart' },
          { value: 'area', label: 'Area Chart' },
          { value: 'pie', label: 'Pie Chart' },
          { value: 'donut', label: 'Donut Chart' },
          { value: 'candlestick', label: 'Candlestick Chart' },
          { value: 'treemap', label: 'Treemap Chart' },
          { value: 'sunburst', label: 'Sunburst Chart' }
        ]
      },
      defaultValue: 'line',
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Valid values: line | bar | area | pie | donut | candlestick | treemap | sunburst'
      },
      /* wwEditor:end */
    },

    // Data Configuration
    chartData: {
      label: { en: 'Chart Data' },
      type: 'Array',
      section: 'settings',
      bindable: true,
      defaultValue: [
        { name: 'Jan', value: 120 },
        { name: 'Feb', value: 200 },
        { name: 'Mar', value: 150 },
        { name: 'Apr', value: 300 },
        { name: 'May', value: 250 },
        { name: 'Jun', value: 400 }
      ],
      options: {
        expandable: true,
        getItemLabel(item) {
          return item?.name || item?.label || `Data ${item?.value || 'Unknown'}`;
        },
        item: {
          type: 'Object',
          defaultValue: { name: 'Item', value: 100 },
          options: {
            item: {
              name: {
                label: { en: 'Label' },
                type: 'Text',
                bindable: true
              },
              value: {
                label: { en: 'Value' },
                type: 'Number',
                bindable: true
              },
              color: {
                label: { en: 'Color (Optional)' },
                type: 'Color',
                bindable: true
              }
            }
          }
        }
      },
      /* wwEditor:start */
      bindingValidation: {
        type: 'array',
        tooltip: 'Array of objects with name and value properties'
      },
      /* wwEditor:end */
    },

    // Formula properties for dynamic field mapping
    chartDataNameFormula: {
      label: { en: 'Label Field' },
      type: 'Formula',
      section: 'settings',
      options: content => ({
        template: Array.isArray(content?.chartData) && content.chartData.length > 0 ? content.chartData[0] : null,
      }),
      defaultValue: {
        type: 'f',
        code: "context.mapping?.['name']",
      },
      hidden: (content, sidepanelContent, boundProps) =>
        !Array.isArray(content?.chartData) || !content.chartData?.length || !boundProps?.chartData,
    },

    chartDataValueFormula: {
      label: { en: 'Value Field' },
      type: 'Formula',
      section: 'settings',
      options: content => ({
        template: Array.isArray(content?.chartData) && content.chartData.length > 0 ? content.chartData[0] : null,
      }),
      defaultValue: {
        type: 'f',
        code: "context.mapping?.['value']",
      },
      hidden: (content, sidepanelContent, boundProps) =>
        !Array.isArray(content?.chartData) || !content.chartData?.length || !boundProps?.chartData,
    },

    // Visual Customization
    title: {
      label: { en: 'Chart Title' },
      type: 'Text',
      section: 'settings',
      bindable: true,
      defaultValue: '',
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Chart title text'
      },
      /* wwEditor:end */
    },

    subtitle: {
      label: { en: 'Subtitle' },
      type: 'Text',
      section: 'settings',
      bindable: true,
      defaultValue: '',
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Chart subtitle text'
      },
      /* wwEditor:end */
    },

    centerLabel: {
      label: { en: 'Center Label' },
      type: 'Text',
      section: 'settings',
      bindable: true,
      defaultValue: '',
      hidden: content => !['pie', 'donut'].includes(content?.chartType),
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Center label for pie/donut charts'
      },
      propertyHelp: 'Text displayed in the center of pie or donut charts'
      /* wwEditor:end */
    },

    // Theme & Colors
    darkMode: {
      label: { en: 'Dark Mode' },
      type: 'OnOff',
      section: 'style',
      defaultValue: false,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'boolean',
        tooltip: 'Enable dark mode theme'
      },
      /* wwEditor:end */
    },

    primaryColor: {
      label: { en: 'Primary Color' },
      type: 'Color',
      section: 'style',
      defaultValue: '#667EEA',
      bindable: true,
    },

    secondaryColor: {
      label: { en: 'Secondary Color' },
      type: 'Color',
      section: 'style',
      defaultValue: '#764BA2',
      bindable: true,
    },

    backgroundColor: {
      label: { en: 'Background Color' },
      type: 'Color',
      section: 'style',
      defaultValue: '#FFFFFF',
      bindable: true,
    },

    textColor: {
      label: { en: 'Text Color' },
      type: 'Color',
      section: 'style',
      defaultValue: '#374151',
      bindable: true,
    },

    gridColor: {
      label: { en: 'Grid Color' },
      type: 'Color',
      section: 'style',
      defaultValue: '#E5E7EB',
      bindable: true,
    },

    colorPalette: {
      label: { en: 'Color Palette' },
      type: 'Array',
      section: 'style',
      bindable: true,
      defaultValue: [
        '#667EEA', '#764BA2', '#F093FB', '#4FACFE',
        '#43E97B', '#FA709A', '#FEE140', '#30CFD0'
      ],
      /* wwEditor:start */
      bindingValidation: {
        type: 'array',
        tooltip: 'Array of color hex codes for chart series'
      },
      propertyHelp: 'Custom color palette for multi-series charts'
      /* wwEditor:end */
    },

    // Layout & Display Options
    showGrid: {
      label: { en: 'Show Grid' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: true,
      bindable: true,
      hidden: content => ['pie', 'donut', 'treemap', 'sunburst'].includes(content?.chartType),
    },

    showLabels: {
      label: { en: 'Show Labels' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: true,
      bindable: true,
    },

    showTooltip: {
      label: { en: 'Show Tooltip' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: true,
      bindable: true,
    },

    showLegend: {
      label: { en: 'Show Legend' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: true,
      bindable: true,
    },

    legendPosition: {
      label: { en: 'Legend Position' },
      type: 'TextSelect',
      section: 'settings',
      options: {
        options: [
          { value: 'top', label: 'Top' },
          { value: 'bottom', label: 'Bottom' },
          { value: 'left', label: 'Left' },
          { value: 'right', label: 'Right' }
        ]
      },
      defaultValue: 'top',
      bindable: true,
      hidden: content => !content?.showLegend,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Valid values: top | bottom | left | right'
      },
      /* wwEditor:end */
    },

    // Animation Settings
    animationEnabled: {
      label: { en: 'Enable Animations' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: true,
      bindable: true,
    },

    animationDuration: {
      label: { en: 'Animation Duration (ms)' },
      type: 'Number',
      section: 'settings',
      min: 0,
      max: 5000,
      step: 100,
      defaultValue: 750,
      bindable: true,
      hidden: content => !content?.animationEnabled,
    },

    // Typography
    fontFamily: {
      label: { en: 'Font Family' },
      type: 'Text',
      section: 'style',
      defaultValue: 'Inter, -apple-system, sans-serif',
      bindable: true,
    },

    fontSize: {
      label: { en: 'Font Size' },
      type: 'Number',
      section: 'style',
      min: 8,
      max: 32,
      step: 1,
      defaultValue: 12,
      bindable: true,
    },

    // Chart-specific options
    borderRadius: {
      label: { en: 'Border Radius' },
      type: 'Number',
      section: 'style',
      min: 0,
      max: 50,
      step: 1,
      defaultValue: 8,
      bindable: true,
      hidden: content => !['bar'].includes(content?.chartType),
    },

    smooth: {
      label: { en: 'Smooth Curves' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: true,
      bindable: true,
      hidden: content => !['line', 'area'].includes(content?.chartType),
    },

    showArea: {
      label: { en: 'Show Area Fill' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: true,
      bindable: true,
      hidden: content => content?.chartType !== 'area',
    },

    stacked: {
      label: { en: 'Stacked' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: false,
      bindable: true,
      hidden: content => !['bar', 'area'].includes(content?.chartType),
    },

    innerRadius: {
      label: { en: 'Inner Radius %' },
      type: 'Number',
      section: 'settings',
      min: 0,
      max: 80,
      step: 5,
      defaultValue: 50,
      bindable: true,
      hidden: content => content?.chartType !== 'donut',
    },

    // Advanced Settings
    height: {
      label: { en: 'Chart Height' },
      type: 'Length',
      section: 'style',
      defaultValue: '400px',
      bindable: true,
    },

    enableZoom: {
      label: { en: 'Enable Zoom' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: false,
      bindable: true,
      hidden: content => ['pie', 'donut', 'treemap', 'sunburst'].includes(content?.chartType),
    },

    enableDataZoom: {
      label: { en: 'Enable Data Zoom Slider' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: false,
      bindable: true,
      hidden: content => ['pie', 'donut', 'treemap', 'sunburst'].includes(content?.chartType),
    },
  },
};
