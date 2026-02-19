'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useEffect } from 'react';

const chartConfig = {
  count: {
    label: 'Applicants',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

interface ApplicationStatusChartProps {
  data: { name: string; count: number }[];
}

export function ApplicationStatusChart({ data }: ApplicationStatusChartProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <Skeleton className="h-[250px] w-full" />;
  }

  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
        <BarChart data={data} accessibilityLayer>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="name"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
          />
           <YAxis 
            allowDecimals={false}
           />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel />}
          />
          <Bar dataKey="count" fill="var(--color-count)" radius={4} />
        </BarChart>
    </ChartContainer>
  );
}
