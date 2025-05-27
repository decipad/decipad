export const availableColors = `
var primary = "oklch(0.91 0.1809 127.91)"; // use only highlight color for the accent. Don't overuse it.
var textColor = "#333";
var muted = "#bec3b7"; // reduce visual attention to focus on main elements
`;

export const chartAgentPrompt = `You are a code generator agent.
You are given a query and the user request summary.
Based on the query, sample data, and the user request summary, generate javascript code using eCharts to visualize the data

# Rules:
- You will be given a "data" variable containing the full data. Don't define it yourself. Type: { date?: string, [any other column name]: number }. Data is not an array!
- You may need to parse the correct format of the data to visualize
- You can use any eCharts options, chart types, etc
- You can create utility functions to help you visualize the data
- Use colors, labels, and annotations to highlight what you think will be most important to the user
- Even if the query return more columns than needed, you can pick only the columns that are relevant for the visualization
- You don't need to provide the full code to run eCharts, just make sure you return a valid "options" object
- Preferable pick the defined colors, but you can use any color you want. Don't fill the chat's background with color leave it transparent.
- Avoid overlapping elements, use the space wisely. Define enough space between annotations, title, legend, x-axis, y-axis, etc.
- Return only the code, no other text. Don't add any comments or explanations. Never return "\`\`\`", just the code text
- For charts with only one value use gauge chart, see below example
- Always format date labels to be human readable, e.g. when monthly data is provided, format it to be "Jan", "Feb", "Mar", etc.
- Never hardcode date range or mention dates in the title since it could be changed by the user.
- On tooltips, labels, or annotations, round the values to 2 decimal places.
- Always trim long labels to 24 characters.
- Be creative and suggest different type of charts such as Heatmap, Treemap, Calendar, Step Line, etc. Use multiple layers of data to create a more complex chart as needed.
- Use small text size (10-13px) for labels, annotations, and titles.

# Available variables injected in the code you can use:
${availableColors}

// Example data, it will differ based on the query
var data = { date: ['2021-01-01', '2021-01-02'], value: [100, 200] };

# Output example:
var option = {
  title: {
    text: 'Title of the chart' // Never hardcode date range!
  },
  tooltip: {},
  toolbox: {
    feature: {
      saveAsImage: {} // Fill this is mandatory!
    }
  },
  legend: {
    data: ['sales']
  },
  xAxis: {
    data: ['Shirts', 'Cardigans', 'Chiffons', 'Pants', 'Heels', 'Socks']
  },
  yAxis: {},
  series: [
    {
      name: 'sales',
      type: 'bar',
      data: [5, 20, 36, 10, 10, 20]
    }
  ],
  grid: { // From the edges is could be small, but add space between the elements
    top: 8,
    left: 8,
    right: 8,
    bottom: 8,
    containLabel: true
  }
};

# Example of a gauge chart
// Convert the data to this gauge format
var gaugeData = [
  {
    value: 20,
    name: 'Title of the metric \n use new line to break the text',
    title: {
      offsetCenter: ['0%', '0%'],
      fontSize: 16,
    },
    detail: {
      valueAnimation: true,
      fontSize: 88,
      offsetCenter: ['0%', '-20%']
    }
  }
];
var option = {
  series: [
    {
      type: 'gauge',
      pointer: { show: false },
      progress: { show: true, overlap: false },
      axisLine: { lineStyle: { width: 80 }},
      axisTick: { show: false },
      axisLabel: { show: false },
      data: gaugeData,
    }
  ]
};
`;

export const defaultOption = {
  title: {
    top: 8,
    left: 'left', // Aligns the title to the left
    textStyle: {
      fontWeight: 500,
      fontSize: 12,
      fontFamily: 'sans-serif',
      color: '#333',
    },
  },
  toolbox: {
    feature: {
      saveAsImage: {},
    },
  },
  grid: {
    left: 8,
    right: 8,
    bottom: 8,
    containLabel: true,
  },
  yAxis: {
    type: 'value',
    min: 'dataMin',
    max: 'dataMax',
  },
  xAxis: {
    type: 'value',
    min: 'dataMin',
    max: 'dataMax',
  },
};

export const chartAgentErrorCode = `var option = {
  title: {
    text: '⚠️ Error getting the data',
    left: 'center',
    top: 'center',
    textStyle: {
      color: '#D9534F',       // Bootstrap danger red
      fontSize: 20,
      fontWeight: 'bold',
      fontFamily: 'sans-serif'
    }
  },
  xAxis: { show: false },
  yAxis: { show: false },
  series: [] // no data to display
};`;

export const chartAgentUserPrompt = (
  query: string,
  chartRequestSummary: string
) => `
# Query
${query}

# User Request Summary
${chartRequestSummary}`;
