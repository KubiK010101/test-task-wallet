'use client';

import { useCallback, useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { motion } from 'framer-motion';
import type { ChartDataPoint } from '@/lib/types';

interface InteractiveChartProps {
  data: ChartDataPoint[];
  onHover?: (point: ChartDataPoint | null) => void;
  isLoading?: boolean;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: ChartDataPoint;
    value: number;
  }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) {
    return null;
  }

  const data = payload[0].payload;
  const date = new Date(data.timestamp);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E5E5E5',
        borderRadius: '8px',
        padding: '8px 12px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        fontFamily: "'Euclid Circular A', sans-serif",
      }}
    >
      <p
        style={{
          fontSize: '12px',
          color: '#868686',
          margin: '0 0 4px 0',
          letterSpacing: '-0.02em',
        }}
      >
        {date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })}{' '}
        {date.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        })}
      </p>
      <p
        style={{
          fontSize: '14px',
          fontWeight: 500,
          color: '#000000',
          margin: 0,
          letterSpacing: '-0.02em',
        }}
      >
        ${data.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </p>
    </motion.div>
  );
}

function ChartSkeleton() {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#F8F8F8',
        borderRadius: '4px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
        style={{
          color: '#868686',
          fontSize: '12px',
          fontFamily: "'Euclid Circular A', sans-serif",
        }}
      >
        Loading...
      </motion.div>
    </div>
  );
}

export function InteractiveChart({
  data,
  onHover,
  isLoading = false,
}: InteractiveChartProps) {
  const { minValue, maxValue } = useMemo(() => {
    if (!data.length) return { minValue: 0, maxValue: 100 };

    const values = data.map((d) => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const padding = (max - min) * 0.1;

    return {
      minValue: min - padding,
      maxValue: max + padding,
    };
  }, [data]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleMouseMove = useCallback(
    (state: any) => {
      if (state?.activePayload?.[0]?.payload) {
        onHover?.(state.activePayload[0].payload as ChartDataPoint);
      }
    },
    [onHover]
  );

  const handleMouseLeave = useCallback(() => {
    onHover?.(null);
  }, [onHover]);

  if (isLoading) {
    return <ChartSkeleton />;
  }

  if (!data.length) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#F8F8F8',
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <p style={{ color: '#868686', fontSize: '12px', fontFamily: "'Euclid Circular A', sans-serif" }}>
          No data available
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{
        width: '100%',
        height: '100%',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        MozUserSelect: 'none',
        msUserSelect: 'none',
      }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF5100" stopOpacity={1} />
              <stop offset="93%" stopColor="#FF5100" stopOpacity={0} />
            </linearGradient>
          </defs>

          <XAxis dataKey="timestamp" hide type="number" domain={['dataMin', 'dataMax']} />
          <YAxis domain={[minValue, maxValue]} hide />

          <Tooltip
            content={<CustomTooltip />}
            cursor={{
              stroke: '#FF5100',
              strokeWidth: 1,
              strokeDasharray: '4 4',
            }}
          />

          <Area
            type="monotone"
            dataKey="value"
            stroke="#FF5100"
            strokeWidth={2}
            fill="url(#chartGradient)"
            animationDuration={500}
            isAnimationActive={true}
            dot={false}
            activeDot={{
              r: 4,
              fill: '#FF5100',
              stroke: '#FFFFFF',
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

export default InteractiveChart;
