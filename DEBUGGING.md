# Advanced Chart Component - Debugging Guide

## Recent Fixes Applied

### Issue: "Cannot read properties of undefined (reading 'type')"

This error was caused by ECharts receiving incomplete or undefined values in the series configuration. The following fixes were applied:

### ✅ Fixes Implemented (Latest Update)

1. **Comprehensive Data Validation**
   - Chart won't initialize if data array is empty or undefined
   - Returns `null` from `buildChartOption()` if no valid data
   - `initChart()` checks for null option before creating instance
   - **All chart types now use `.map(item => item?.value || 0)` for data fallback**
   - **All chart types now provide fallback names: `item?.name || \`Item ${index + 1}\``**

2. **Complete Series Configuration**
   - All series now have explicit `name` property
   - Removed conditional `undefined` values (e.g., `areaStyle: undefined`)
   - Changed `showLabels` checks to explicit `=== true`
   - **Added `symbolSize: 6` to all line-based charts (line, area, mixed)**
   - **Added `emphasis.focus: 'series'` to all applicable chart types**
   - **Added complete `emphasis.itemStyle` with proper styling for all chart types**

3. **Improved Color Usage**
   - Line charts use solid colors for `lineStyle.color`
   - Gradients used for `areaStyle` to create visual depth
   - Bar charts use gradient fills properly
   - All charts have consistent color palette usage

4. **Better Error Handling**
   - Try-catch blocks around chart initialization
   - Console warnings for debugging
   - Graceful fallbacks for formula mapping errors
   - Proper null checks throughout data processing

## Testing Steps

### 1. Clear Browser Cache
```
1. Open WeWeb editor
2. Press Ctrl+Shift+Delete (Chrome) or Cmd+Shift+Delete (Mac)
3. Clear "Cached images and files"
4. Close and reopen browser
```

### 2. Verify Component Loads
```
1. Open WeWeb editor
2. Navigate to your page with the Advanced Chart component
3. Open browser console (F12)
4. Look for any errors
```

### 3. Expected Console Output
**No errors** ✅

**Possible warnings (safe to ignore):**
- "Advanced Chart: No valid chart option generated" - means no data provided yet
- "Advanced Chart: Formula mapping error" - formula syntax issue, using fallbacks

### 4. Test Basic Functionality

#### Test 1: Default Chart
```javascript
// Leave chartData at default
// Expected: Line chart with 6 data points (Jan-Jun)
```

#### Test 2: Change Chart Type
```javascript
chartType: 'bar'
// Expected: Bar chart with gradient fills
```

#### Test 3: Toggle Dark Mode
```javascript
darkMode: true
// Expected: Smooth transition to dark theme
```

#### Test 4: Custom Data
```javascript
chartData: [
  { name: 'Product A', value: 150 },
  { name: 'Product B', value: 200 },
  { name: 'Product C', value: 175 }
]
// Expected: Chart updates with new data
```

## Common Issues & Solutions

### Issue: Chart Not Displaying

**Symptom:** Empty white/colored box, no chart visible

**Checklist:**
- [ ] Check `chartData` has at least one item
- [ ] Verify `height` property (default: 400px, minimum: 200px)
- [ ] Open console and check for errors
- [ ] Verify container has non-zero width

**Solution:**
```javascript
// Minimum valid configuration
chartData: [{ name: 'Test', value: 100 }]
height: '400px'
```

### Issue: Data Not Updating

**Symptom:** Chart doesn't reflect changes when you update data

**Cause:** WeWeb binding issue or data format mismatch

**Solution:**
1. Check data format: `[{ name: 'X', value: 123 }]`
2. If binding to API, use Formula mapping:
   - Set `chartDataNameFormula` to map name field
   - Set `chartDataValueFormula` to map value field
3. Verify reactive binding in WeWeb

### Issue: Colors Not Working

**Symptom:** Chart shows but colors are wrong or not changing

**Solutions:**

**For single color issues:**
```javascript
// Ensure valid hex colors
primaryColor: '#667EEA'  // ✅ Good
primaryColor: '667EEA'   // ❌ Missing #
primaryColor: 'blue'     // ❌ Use hex codes
```

**For palette issues:**
```javascript
// Ensure array of hex strings
colorPalette: ['#667EEA', '#764BA2', '#F093FB']  // ✅ Good
colorPalette: ['667EEA', '764BA2']                // ❌ Missing #
colorPalette: 'purple'                            // ❌ Not an array
```

### Issue: Labels Not Showing

**Symptom:** Data labels are hidden even when enabled

**Solution:**
```javascript
// Explicitly enable labels
showLabels: true

// Note: Some chart types have default label behaviors
// Pie/Donut: Labels shown outside with lines
// Line/Bar/Area: Labels above data points
```

### Issue: Chart Cropped or Clipped

**Symptom:** Chart edges are cut off

**Solution:**
```javascript
// Increase height
height: '500px'

// Or adjust grid margins in component (future enhancement)
```

### Issue: Animation Not Working

**Symptom:** Chart appears instantly without animation

**Cause:** Animations disabled or duration set to 0

**Solution:**
```javascript
animationEnabled: true
animationDuration: 750  // milliseconds
```

### Issue: Tooltip Not Appearing

**Symptom:** No tooltip on hover

**Solution:**
```javascript
showTooltip: true

// Check browser console for JavaScript errors
// Tooltips won't work if chart initialization failed
```

## Advanced Debugging

### Enable Detailed Logging

Open browser console (F12) and check for:

1. **Warning messages:**
   - Start with "Advanced Chart:" prefix
   - Indicate configuration issues
   - Component continues with fallbacks

2. **Error messages:**
   - Indicate initialization failure
   - Component stops rendering
   - Check data format and configuration

### Check Component State

In WeWeb editor, inspect component variables:

```javascript
// These should be accessible in WeWeb
component.chartReady      // Should be true when loaded
component.totalValue      // Sum of all data values
component.hoveredValue    // Current hovered data point (or null)
component.selectedValue   // Last clicked data point (or null)
```

### Verify Data Processing

Add temporary console logging:

```javascript
// In WeWeb workflow, log chartData before passing to component
console.log('Chart Data:', chartData)

// Expected format:
// [{ name: 'X', value: 123 }, { name: 'Y', value: 456 }]
```

## Performance Optimization

### For Large Datasets (>100 points)

```javascript
// Enable data zoom slider
enableDataZoom: true

// Disable animations for real-time updates
animationEnabled: false

// Consider sampling data on backend
```

### For Real-Time Updates (<1 second)

```javascript
// Disable animations
animationEnabled: false

// Use simpler chart types
chartType: 'line'  // Faster than pie/donut

// Limit data points to last N values
// (Do this in your API/workflow)
```

## Component Rebuild

If you make changes to the component code:

```bash
# Rebuild component
npm run build -- name=advanced-chart type=section

# Restart dev server if running
npm run serve --port=8080
```

## Getting Help

### Information to Provide

When reporting issues, include:

1. **Browser Console Output** (F12 → Console tab)
2. **Component Configuration** (screenshot or JSON)
3. **Chart Data Format** (first 2-3 items)
4. **Expected vs Actual Behavior**
5. **Browser & Version** (Chrome 120, Firefox 121, etc.)

### Check These First

- [ ] Browser console shows no errors
- [ ] chartData is valid array with objects
- [ ] height property is set and > 200px
- [ ] WeWeb editor is up to date
- [ ] Component rebuilt after code changes

## Known Limitations

1. **Candlestick Chart:**
   - Requires specific data format: `value: [open, close, low, high]`
   - Falls back to mock data if format is incorrect

2. **Treemap & Sunburst:**
   - Work best with 5-20 data points
   - Too many points make labels unreadable

3. **Mixed Charts:**
   - Requires both `chartData` and `secondaryData`
   - Both datasets should have same length for best results

4. **Formula Mapping:**
   - Only works when chartData is bound to collection
   - Shows up in WeWeb editor only when binding is active

## Success Checklist

Your component is working correctly if:

- [ ] No console errors
- [ ] Chart displays with default data
- [ ] Chart type switching works (line → bar → pie)
- [ ] Dark mode toggle works
- [ ] Colors are customizable
- [ ] Hover tooltip appears
- [ ] Click event fires (check in workflows)
- [ ] Internal variables update (`totalValue`, etc.)

## Quick Reset

If component is completely broken:

1. Delete component from page
2. Clear browser cache
3. Re-add component
4. Test with default configuration
5. If still broken, rebuild: `npm run build -- name=advanced-chart type=section`

---

## Summary of Latest Fixes

The intermittent "Cannot read properties of undefined (reading 'type')" error has been comprehensively addressed by:

1. **Data Fallbacks:** Every chart type now ensures data values default to 0 and names have fallback strings
2. **Symbol Properties:** Added explicit `symbolSize: 6` to all line-based charts
3. **Emphasis Configuration:** All series now have complete emphasis configurations with proper styling
4. **Consistent Naming:** Simplified series names for better debugging (e.g., "Data" instead of "Line")

**What Changed in Each Chart Type:**
- **Line:** Added symbolSize, complete emphasis styling, data fallback to 0
- **Bar:** Added focus emphasis, data fallback to 0
- **Area:** Added symbolSize, enhanced emphasis styling, data fallback to 0
- **Pie/Donut:** Added name and value fallbacks
- **Candlestick:** Already had fallback logic (unchanged)
- **Treemap:** Added name and value fallbacks
- **Sunburst:** Added name and value fallbacks
- **Mixed:** Added symbolSize to primary series, complete emphasis for both series, data fallbacks
- **Default (fallback):** Added symbolSize, complete emphasis styling, data fallback to 0

These changes ensure ECharts receives complete, valid series configurations without any undefined or missing required properties.

---

**Last Updated:** After comprehensive series configuration fixes
**Build Version:** advanced-chart (section type)
