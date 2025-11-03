# Advanced Chart Component - Usage Guide

A professional WeWeb custom component for creating stunning, Stripe/Figma-inspired charts with Apache ECharts.

## Features

### 🎨 Chart Types Supported
- **Line Chart** - Smooth curves with gradient fills
- **Bar Chart** - Rounded corners with vertical bars
- **Area Chart** - Filled area charts with gradients
- **Pie Chart** - Classic circular charts
- **Donut Chart** - Circular charts with center labels
- **Candlestick Chart** - Financial/stock market charts
- **Treemap Chart** - Hierarchical rectangular visualizations
- **Sunburst Chart** - Hierarchical radial visualizations
- **Mixed Chart** - Combine two datasets (e.g., line + bar)

### ✨ Key Features
- **Light & Dark Mode** - Seamless theme transitions
- **Fully Customizable Colors** - Primary, secondary, background, text, grid colors
- **Custom Color Palettes** - Define your own gradient sets
- **Responsive Design** - Scales smoothly across all devices
- **Smooth Animations** - Configurable duration and easing
- **Interactive Events** - Data hover, click, and load triggers
- **Dynamic Data Binding** - Formula mapping for external APIs
- **Internal Variables** - Track hovered/selected values, totals
- **Advanced Features** - Zoom, data zoom slider, tooltips, legends

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run serve --port=8080
```

3. Add to WeWeb editor via developer popup

## Quick Start

### Basic Line Chart

```javascript
// Chart Data (in WeWeb)
[
  { name: 'Jan', value: 120 },
  { name: 'Feb', value: 200 },
  { name: 'Mar', value: 150 },
  { name: 'Apr', value: 300 }
]
```

Set `chartType` to `line` and the component will render a beautiful gradient line chart.

### Donut Chart with Center Label

```javascript
// Settings
chartType: 'donut'
centerLabel: 'Total Sales'
innerRadius: 60
```

### Dark Mode Analytics Dashboard

```javascript
// Style Settings
darkMode: true
backgroundColor: '#1F2937'
textColor: '#F9FAFB'
primaryColor: '#667EEA'
secondaryColor: '#764BA2'
```

## Configuration Reference

### Chart Type Selection

**Property:** `chartType`
**Type:** TextSelect
**Options:** line | bar | area | pie | donut | candlestick | treemap | sunburst | mixed
**Default:** 'line'

### Data Configuration

**Property:** `chartData`
**Type:** Array of Objects
**Format:**
```javascript
[
  { name: 'Label', value: 100 },
  { name: 'Label 2', value: 250 }
]
```

**Dynamic Mapping:** When binding external data, use the formula properties:
- `chartDataNameFormula` - Maps to label field
- `chartDataValueFormula` - Maps to value field

### Visual Customization

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `title` | Text | '' | Chart title |
| `subtitle` | Text | '' | Chart subtitle |
| `centerLabel` | Text | '' | Center text (pie/donut) |
| `darkMode` | Boolean | false | Enable dark theme |
| `primaryColor` | Color | #667EEA | Primary gradient color |
| `secondaryColor` | Color | #764BA2 | Secondary gradient color |
| `backgroundColor` | Color | #FFFFFF | Chart background |
| `textColor` | Color | #374151 | Text color |
| `gridColor` | Color | #E5E7EB | Grid line color |
| `colorPalette` | Array | [8 colors] | Custom color set |

### Layout Options

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `showGrid` | Boolean | true | Show grid lines |
| `showLabels` | Boolean | true | Show data labels |
| `showTooltip` | Boolean | true | Show hover tooltips |
| `showLegend` | Boolean | true | Show legend |
| `legendPosition` | Select | 'top' | top \| bottom \| left \| right |
| `height` | Length | '400px' | Chart height |

### Animation Settings

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `animationEnabled` | Boolean | true | Enable animations |
| `animationDuration` | Number | 750 | Animation duration (ms) |

### Typography

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `fontFamily` | Text | 'Inter, sans-serif' | Font family |
| `fontSize` | Number | 12 | Base font size |

### Chart-Specific Options

**Line & Area Charts:**
- `smooth` - Smooth curves (default: true)
- `showArea` - Fill area under line (area chart)
- `stacked` - Stack multiple series

**Bar Charts:**
- `borderRadius` - Corner roundness (0-50)
- `stacked` - Stack bars

**Donut Charts:**
- `innerRadius` - Inner hole size % (0-80)

**All Charts (except pie/donut/treemap/sunburst):**
- `enableZoom` - Enable zoom controls
- `enableDataZoom` - Enable data zoom slider

### Mixed Charts

For mixed charts, set `chartType` to `mixed` and provide:
- `chartData` - Primary dataset
- `secondaryData` - Secondary dataset
- `secondaryChartType` - Type for secondary (line | bar | area)

## Events & Triggers

### Available Events

**1. On Data Hover** (`data-hover`)
```javascript
// Event payload:
{
  value: 100,
  name: 'Jan',
  seriesName: 'Primary',
  dataIndex: 0
}
```

**2. On Data Click** (`data-click`)
```javascript
// Event payload:
{
  value: 100,
  name: 'Jan',
  seriesName: 'Primary',
  dataIndex: 0
}
```

**3. On Chart Load** (`chart-load`)
```javascript
// Event payload:
{
  success: true
}
```

### Internal Variables

Access these via component variables in WeWeb:

| Variable | Type | Description |
|----------|------|-------------|
| `hoveredValue` | Object | Currently hovered data point |
| `selectedValue` | Object | Last clicked data point |
| `totalValue` | Number | Sum of all values in chartData |
| `chartReady` | Boolean | Chart initialization complete |

**Example Usage:**
```
Show message when total > 1000:
Condition: {{ component.totalValue > 1000 }}

Display clicked item:
Text: "You selected {{ component.selectedValue.name }}"
```

## Advanced Use Cases

### 1. API-Bound Dashboard

Bind `chartData` to a WeWeb collection from your API:

```javascript
// API Response
{
  "sales": [
    { "month": "January", "amount": 5420 },
    { "month": "February", "amount": 6789 }
  ]
}
```

In WeWeb:
1. Bind `chartData` to `sales` collection
2. Set `chartDataNameFormula` to map `month`
3. Set `chartDataValueFormula` to map `amount`

### 2. Real-Time Updates

Create a workflow on `chart-load` trigger:
1. On chart load → Fetch latest data
2. Update bound collection
3. Chart automatically re-renders

### 3. Interactive Filtering

On `data-click` event:
1. Store `selectedValue.name` to variable
2. Filter other components based on selection
3. Create drill-down experiences

### 4. Theme Switching

Create a workflow:
1. Add a toggle button
2. On toggle → Set `darkMode` property
3. All colors automatically adapt

### 5. Export Chart (Future Enhancement)

The component is built with ECharts, which supports:
- PNG export via `chartInstance.getDataURL()`
- SVG export via renderer option
- PDF export with additional libraries

## Styling Tips

### Stripe-Style Analytics
```javascript
chartType: 'line'
smooth: true
showArea: true (for line charts)
primaryColor: '#635BFF' (Stripe purple)
backgroundColor: '#FFFFFF'
borderRadius: 12
fontFamily: '-apple-system, sans-serif'
```

### Figma Dashboard Style
```javascript
chartType: 'bar'
colorPalette: ['#0ACF83', '#A259FF', '#F24E1E', '#FF7262', '#1ABCFE']
backgroundColor: '#FFFFFF'
borderRadius: 8
showGrid: true
gridColor: '#F0F0F0'
```

### Dark Mode Finance
```javascript
chartType: 'candlestick'
darkMode: true
backgroundColor: '#0F172A'
textColor: '#CBD5E1'
gridColor: '#1E293B'
primaryColor: '#10B981' (green)
secondaryColor: '#EF4444' (red)
```

## Performance Tips

1. **Large Datasets:** Enable `enableDataZoom` for datasets > 50 points
2. **Animations:** Disable for real-time updating charts (< 1s updates)
3. **Responsive:** Component automatically resizes with ResizeObserver
4. **Memory:** Chart instances are properly disposed on unmount

## Troubleshooting

### Chart Not Showing
- Ensure `chartData` has valid array with objects
- Check `height` property is set (minimum 200px)
- Verify container has non-zero dimensions

### Colors Not Updating
- All color changes are reactive
- Dark mode automatically adjusts default colors
- Custom colors override dark mode defaults

### Data Not Mapping
- For bound data, ensure formula properties are configured
- Check original data structure matches expected format
- Use formula mapping for non-standard field names

### Animation Issues
- Set `animationDuration` to 0 to disable
- Increase duration for smoother transitions
- Check browser performance for very complex charts

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- IE11 not supported (uses Vue 3 + ES6)
- Mobile browsers fully supported
- Touch interactions enabled

## Dependencies

- **echarts**: 5.5.0 - Apache ECharts rendering engine
- **@weweb/cli**: latest - WeWeb component tooling

## Building for Production

```bash
npm run build -- name=advanced-chart type=section
```

Output: `dist/manager.js`

## License

This component uses Apache ECharts (Apache License 2.0).

## Support

For WeWeb-specific questions:
- WeWeb Documentation: https://docs.weweb.io
- WeWeb Community: https://community.weweb.io

For ECharts configuration:
- ECharts Documentation: https://echarts.apache.org/en/index.html
- ECharts Examples: https://echarts.apache.org/examples/en/index.html

---

**Built with ❤️ for WeWeb using Apache ECharts**
