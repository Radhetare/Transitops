import React from 'react';

interface FuelCostTrendChartProps {
  trendData: Array<{ date: string; cost: number }>;
}

export function FleetUtilizationChart({ trendData = [] }: FuelCostTrendChartProps) {
  // Safe parsing of trend data
  const values = trendData.map((d) => d.cost);
  const labels = trendData.map((d) => {
    // Convert YYYY-MM-DD to e.g. "Jul 12"
    try {
      const parts = d.date.split('-');
      if (parts.length === 3) {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthIndex = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        return `${monthNames[monthIndex]} ${day}`;
      }
    } catch {}
    return d.date;
  });

  const maxCost = values.length > 0 ? Math.max(...values, 1000) : 1000;
  // Round max to nearest 1000 for nice scale
  const yMax = Math.ceil(maxCost / 1000) * 1000;

  function makePath(series: number[], width: number, height: number, padding: number) {
    if (series.length <= 1) {
      return '';
    }
    return series.map((value, index) => {
      const x = padding + (index / (series.length - 1)) * (width - padding * 2);
      const y = padding + ((yMax - value) / yMax) * (height - padding * 2);
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');
  }

  const width = 720;
  const height = 245;
  const padding = 20;

  const path = makePath(values, width, height, padding);
  const areaPath = path 
    ? `${path} L${(width - padding).toFixed(1)} ${(height - padding).toFixed(1)} L${padding} ${(height - padding).toFixed(1)} Z` 
    : '';

  // Get last value to highlight
  const lastVal = values.length > 0 ? values[values.length - 1] : 0;
  const lastX = width - padding;
  const lastY = padding + ((yMax - lastVal) / yMax) * (height - padding * 2);

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6"
      aria-labelledby="utilization-heading">
      
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2
              id="utilization-heading"
              className="text-sm font-semibold text-slate-900">
              
              Fuel cost trend
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Daily total expenditure on vehicle refueling
          </p>
        </div>
      </div>

      <div className="mt-5 h-[245px] w-full">
        {values.length === 0 ? (
          <div className="grid h-full place-items-center text-xs text-slate-400">
            No fuel logs recorded yet to display trend.
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-full w-full overflow-visible"
            role="img"
            aria-label="Fuel cost trend line chart"
          >
            {/* Grid lines */}
            {[0.25, 0.5, 0.75, 1.0].map((ratio) => {
              const tickVal = Math.round(yMax * ratio);
              const y = padding + ((yMax - tickVal) / yMax) * (height - padding * 2);
              return (
                <g key={ratio}>
                  <line
                    x1={padding}
                    y1={y}
                    x2={width - padding}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray="3 4" />
                  
                  <text x="0" y={y + 4} fill="#94a3b8" fontSize="9">
                    ₹{tickVal}
                  </text>
                </g>
              );
            })}
            
            {path && (
              <>
                <path d={areaPath} fill="#eff6ff" />
                <path
                  d={path}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round" />
                
                <circle
                  cx={lastX}
                  cy={lastY}
                  r="4.5"
                  fill="#fff"
                  stroke="#2563eb"
                  strokeWidth="2.5" />
              </>
            )}
            
            {/* X Axis Labels */}
            {labels.map((label, index) => {
              if (labels.length <= 1) return null;
              const x = padding + (index / (labels.length - 1)) * (width - padding * 2);
              return (
                <text
                  key={label + index}
                  x={x}
                  y={height - 2}
                  textAnchor={
                    index === 0 ? 'start' : index === labels.length - 1 ? 'end' : 'middle'
                  }
                  fill="#94a3b8"
                  fontSize="9"
                >
                  {label}
                </text>
              );
            })}
          </svg>
        )}
      </div>
    </section>
  );
}