import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { theme } from '../theme';

export const AnalyticsPage = ({ stats }) => {
  const categoryData = [
    { category: 'Luxury Soft Silk', sales: 48, revenue: 232000 },
    { category: 'Kanchipuram Silk', sales: 36, revenue: 182000 },
    { category: 'Floral & Organza', sales: 64, revenue: 96000 },
    { category: 'Handloom Cotton', sales: 58, revenue: 78000 },
    { category: 'Powerloom Sarees', sales: 65, revenue: 88000 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold font-display text-foreground">Store Analytics & Insights</h2>
        <div className={theme.dividers.goldLeft} />
        <p className={`${theme.typography.bodyMuted} mt-2`}>
          Deep dive into sales channels, best performing weaves, and revenue streams
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Revenue Bar Chart */}
        <div className={theme.cards.padded}>
          <h3 className={theme.typography.h3Card}>Sales by Category</h3>
          <p className={`${theme.typography.bodyMuted} mb-6`}>Revenue earned per saree weave collection (₹)</p>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <XAxis dataKey="category" stroke="#6E5D47" fontSize={11} tickLine={false} />
                <YAxis stroke="#6E5D47" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E6D5B8',
                    borderRadius: '6px',
                    color: '#12100D',
                    fontSize: '12px',
                    boxShadow: 'none',
                  }}
                  formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Revenue']}
                />
                <Bar dataKey="revenue" fill="#8B5E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Units Sold Comparison */}
        <div className={theme.cards.padded}>
          <h3 className={theme.typography.h3Card}>Units Sold by Saree Category</h3>
          <p className={`${theme.typography.bodyMuted} mb-6`}>Volume demand across bridal, temple festive, and daily wear collections</p>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <XAxis dataKey="category" stroke="#6E5D47" fontSize={11} tickLine={false} />
                <YAxis stroke="#6E5D47" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E6D5B8',
                    borderRadius: '6px',
                    color: '#12100D',
                    fontSize: '12px',
                    boxShadow: 'none',
                  }}
                />
                <Bar dataKey="sales" fill="#12100D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
