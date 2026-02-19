'use client';

import { Line, LineChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { useMemo, useState, useEffect } from 'react';
import { InternshipApplication } from '@/lib/types';
import { format, parseISO, startOfDay } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

const chartConfig = {
  applications: {
    label: 'Applications',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

interface ApplicationsOverTimeChartProps {
  applications: InternshipApplication[];
}

export function ApplicationsOverTimeChart({ applications }: ApplicationsOverTimeChartProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const data = useMemo(() => {
    if (!applications || applications.length === 0) return [];

    const countsByDay: { [key: string]: number } = {};

    applications.forEach(app => {
      try {
        const day = format(startOfDay(parseISO(app.applicationDate)), 'yyyy-MM-dd');
        countsByDay[day] = (countsByDay[day] || 0) + 1;
      } catch (e) {
        console.error("Invalid date format in application: ", app.applicationDate);
      }
    });

    const sortedDays = Object.keys(countsByDay).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    
    return sortedDays.map(day => ({
      date: format(new Date(day), 'MMM d'),
      applications: countsByDay[day],
    }));

  }, [applications]);

  if (!isClient) {
    return <Skeleton className="h-[250px] w-full" />;
  }

  if (data.length <= 1) {
    return (
        <div className="flex h-[250px] w-full items-center justify-center text-center text-muted-foreground">
            <div>
                <p className="font-semibold">Not enough data to show a trend.</p>
                <p className="text-sm">More application activity is needed to populate this chart.</p>
            </div>
        </div>
    )
  }

  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
      <LineChart data={data} accessibilityLayer margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="date"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          fontSize={12}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          allowDecimals={false}
        />
        <ChartTooltip
          cursor={true}
          content={<ChartTooltipContent />}
        />
        <Line
          type="monotone"
          dataKey="applications"
          stroke="var(--color-applications)"
          strokeWidth={2}
          dot={true}
        />
      </LineChart>
    </ChartContainer>
  );
}
