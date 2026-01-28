import React from 'react';
import { AnalysisResult } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, Cell
} from 'recharts';

interface ROIAnalyzerProps {
  analysis: AnalysisResult;
}

const ROIAnalyzer: React.FC<ROIAnalyzerProps> = ({ analysis }) => {
  // Calculate ROI metrics
  const calculateROIMetrics = () => {
    const totalKnowledgePoints = analysis.knowledgePoints.length;
    const totalActionItems = analysis.actionItems.length;
    const avgTopicValue = analysis.hotTopics.reduce((sum, topic) => 
      sum + (topic.businessValue + topic.trendPotential) / 2, 0) / analysis.hotTopics.length || 0;
    const avgInfluencerValue = analysis.keyInfluencers.reduce((sum, inf) => 
      sum + (inf.knowledgeValue + inf.networkWorth) / 2, 0) / analysis.keyInfluencers.length || 0;

    return {
      knowledgeDensity: Math.round(totalKnowledgePoints * 10), // 知识密度
      actionPotential: Math.round(totalActionItems * 15), // 行动潜力
      topicValue: Math.round(avgTopicValue), // 话题价值
      networkValue: Math.round(avgInfluencerValue), // 人脉价值
      overallROI: Math.round((avgTopicValue + avgInfluencerValue + totalKnowledgePoints * 2) / 3)
    };
  };

  const roiMetrics = calculateROIMetrics();

  // ROI Score visualization data
  const roiData = [
    { name: '知识密度', value: roiMetrics.knowledgeDensity, color: '#10b981' },
    { name: '行动潜力', value: roiMetrics.actionPotential, color: '#f59e0b' },
    { name: '话题价值', value: roiMetrics.topicValue, color: '#6366f1' },
    { name: '人脉价值', value: roiMetrics.networkValue, color: '#ec4899' }
  ];

  // Value vs Effort scatter plot data
  const valueEffortData = analysis.hotTopics.map((topic, index) => ({
    name: topic.topic,
    value: topic.businessValue,
    effort: 100 - topic.heat, // 假设热度越高，获取成本越低
    size: topic.trendPotential
  }));

  const getROILevel = (score: number) => {
    if (score >= 80) return { level: '极高', color: 'text-green-600', bg: 'bg-green-50' };
    if (score >= 60) return { level: '高', color: 'text-blue-600', bg: 'bg-blue-50' };
    if (score >= 40) return { level: '中等', color: 'text-yellow-600', bg: 'bg-yellow-50' };
    return { level: '待提升', color: 'text-red-600', bg: 'bg-red-50' };
  };

  const roiLevel = getROILevel(roiMetrics.overallROI);

  return (
    <div className="space-y-6">
      {/* ROI Overview Card */}
      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-8 rounded-3xl text-white">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold mb-2">群聊 ROI 综合评分</h2>
            <p className="text-indigo-100">基于知识价值、人脉资源、商业机会的综合分析</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold mb-1">{roiMetrics.overallROI}</div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${roiLevel.bg} ${roiLevel.color}`}>
              {roiLevel.level}
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {roiData.map((metric, index) => (
            <div key={index} className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
              <div className="text-2xl font-bold mb-1">{metric.value}</div>
              <div className="text-sm text-indigo-100">{metric.name}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ROI Breakdown Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ROI Components Bar Chart */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">ROI 构成分析</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roiData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {roiData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Value vs Effort Matrix */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">价值-成本矩阵</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart data={valueEffortData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="effort" 
                  name="获取成本" 
                  tick={{ fontSize: 12 }}
                  label={{ value: '获取成本 →', position: 'insideBottom', offset: -10 }}
                />
                <YAxis 
                  dataKey="value" 
                  name="商业价值"
                  tick={{ fontSize: 12 }}
                  label={{ value: '商业价值 ↑', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip 
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 border rounded-lg shadow-lg">
                          <p className="font-semibold">{data.name}</p>
                          <p className="text-sm text-gray-600">商业价值: {data.value}</p>
                          <p className="text-sm text-gray-600">获取成本: {data.effort}</p>
                          <p className="text-sm text-gray-600">趋势潜力: {data.size}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Scatter dataKey="value" fill="#6366f1" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 text-xs text-gray-500 text-center">
            右上角为高价值低成本的优质机会
          </div>
        </div>
      </div>

      {/* ROI Optimization Recommendations */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
          </svg>
          ROI 优化建议
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* High Priority Actions */}
          <div className="p-4 bg-green-50 rounded-2xl border border-green-100">
            <h4 className="font-semibold text-green-800 mb-3">🎯 高优先级行动</h4>
            <ul className="space-y-2 text-sm text-green-700">
              {analysis.hotTopics
                .filter(topic => topic.businessValue > 70)
                .slice(0, 3)
                .map((topic, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-green-500 mt-0.5">•</span>
                    深入关注"{topic.topic}"相关讨论
                  </li>
                ))}
              {analysis.keyInfluencers
                .filter(inf => inf.networkWorth > 70)
                .slice(0, 2)
                .map((inf, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-green-500 mt-0.5">•</span>
                    与 {inf.name} 建立更深入的专业联系
                  </li>
                ))}
            </ul>
          </div>

          {/* Knowledge Gaps */}
          <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
            <h4 className="font-semibold text-blue-800 mb-3">📚 知识补强机会</h4>
            <ul className="space-y-2 text-sm text-blue-700">
              {analysis.hotTopics
                .filter(topic => topic.trendPotential > 60 && topic.businessValue < 50)
                .slice(0, 3)
                .map((topic, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    提前布局"{topic.topic}"相关知识
                  </li>
                ))}
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                主动分享专业见解提升影响力
              </li>
            </ul>
          </div>
        </div>

        {/* ROI Insights */}
        <div className="mt-6 p-4 bg-gray-50 rounded-2xl">
          <h4 className="font-semibold text-gray-800 mb-2">💡 深度洞察</h4>
          <p className="text-sm text-gray-600 leading-relaxed">
            {analysis.roiInsights}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ROIAnalyzer;