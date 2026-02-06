import React from 'react';
import { TimeSeriesData } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface TimeSeriesChartProps {
  data: TimeSeriesData[];
  title?: string;
  height?: number;
}

const TimeSeriesChart: React.FC<TimeSeriesChartProps> = ({ data, title = "时间序列分析", height = 300 }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">{title}</h3>
        <div className="h-64 flex items-center justify-center text-gray-400">
          暂无时间序列数据
        </div>
      </div>
    );
  }

  // 格式化数据用于图表显示
  const chartData = data.map(item => ({
    date: item.date,
    消息数量: item.messageCount,
    活跃用户: item.activeUsers,
    情绪指数: Math.round(item.avgSentiment)
  }));

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="w-2 h-6 bg-blue-500 rounded-full"></span>
        {title}
      </h3>
      
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => {
                const date = new Date(value);
                return isNaN(date.getTime()) ? value : `${date.getMonth() + 1}/${date.getDate()}`;
              }}
            />
            <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} domain={[-100, 100]} />
            <Tooltip 
              formatter={(value: any, name: string) => {
                if (name === '情绪指数') return [value, '情绪指数'];
                return [value, name];
              }}
              labelFormatter={(label) => `日期: ${label}`}
            />
            <Legend />
            <Line 
              yAxisId="left"
              type="monotone" 
              dataKey="消息数量" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={{ fill: '#10b981', strokeWidth: 2, r: 3 }}
              activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2 }}
            />
            <Line 
              yAxisId="left"
              type="monotone" 
              dataKey="活跃用户" 
              stroke="#6366f1" 
              strokeWidth={2}
              dot={{ fill: '#6366f1', strokeWidth: 2, r: 3 }}
              activeDot={{ r: 6, stroke: '#6366f1', strokeWidth: 2 }}
            />
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="情绪指数" 
              stroke="#f59e0b" 
              strokeWidth={2}
              strokeDasharray="3 3"
              dot={{ fill: '#f59e0b', strokeWidth: 2, r: 3 }}
              activeDot={{ r: 6, stroke: '#f59e0b', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      {/* 统计数据概览 */}
      <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-100">
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{data.length}</div>
          <div className="text-sm text-gray-500">分析天数</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-indigo-600">
            {Math.round(data.reduce((sum, item) => sum + item.messageCount, 0) / data.length)}
          </div>
          <div className="text-sm text-gray-500">日均消息</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-orange-600">
            {Math.round(data.reduce((sum, item) => sum + item.avgSentiment, 0) / data.length)}
          </div>
          <div className="text-sm text-gray-500">平均情绪</div>
        </div>
      </div>
    </div>
  );
};

export default TimeSeriesChart;