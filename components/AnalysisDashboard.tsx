
import React from 'react';
import { AnalysisResult } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

interface AnalysisDashboardProps {
  analysis: AnalysisResult;
}

const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
const SENTIMENT_COLORS = {
  positive: '#10b981',
  neutral: '#94a3b8',
  negative: '#ef4444'
};

const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ analysis }) => {
  // Data for Sentiment Pie Chart
  const sentimentData = [
    { name: '积极', value: analysis.sentimentScore.positive, color: SENTIMENT_COLORS.positive },
    { name: '中性', value: analysis.sentimentScore.neutral, color: SENTIMENT_COLORS.neutral },
    { name: '消极', value: analysis.sentimentScore.negative, color: SENTIMENT_COLORS.negative },
  ].filter(d => d.value > 0);

  // Enhanced Hot Topics Data with ROI metrics
  const topicsData = analysis.hotTopics.map(t => ({
    name: t.topic,
    heat: t.heat,
    businessValue: t.businessValue,
    trendPotential: t.trendPotential,
    roiScore: Math.round((t.businessValue + t.trendPotential) / 2)
  }));

  // Enhanced Influencers Data with multiple dimensions
  const influencersData = analysis.keyInfluencers.map(i => ({
    name: i.name,
    activity: i.activityScore,
    knowledge: i.knowledgeValue,
    network: i.networkWorth,
    totalValue: Math.round((i.activityScore + i.knowledgeValue + i.networkWorth) / 3)
  }));

  // ROI Radar Chart Data for top influencers
  const radarData = analysis.keyInfluencers.slice(0, 3).map(i => ({
    name: i.name,
    活跃度: i.activityScore,
    知识价值: i.knowledgeValue,
    人脉价值: i.networkWorth
  }));

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* ROI Insights Banner */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-8 rounded-3xl text-white shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-white/20 p-2 rounded-xl">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
            </svg>
          </div>
          <h2 className="text-2xl font-bold">ROI 价值洞察</h2>
        </div>
        <p className="text-emerald-50 leading-relaxed text-lg">
          {analysis.roiInsights}
        </p>
      </div>

      {/* Top Section: Summary & Sentiment */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Content Summary */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-50 p-2 rounded-xl text-blue-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800">价值摘要</h3>
            </div>
            <p className="text-gray-600 leading-relaxed text-lg mb-8">
              {analysis.summary}
            </p>
          </div>
          <div className="p-5 bg-blue-50/50 rounded-2xl flex items-center justify-between border border-blue-100/50">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">协作氛围</span>
              <span className="text-sm font-bold text-blue-700">{analysis.sentiment}</span>
            </div>
            <div className="text-xs text-blue-400 font-medium italic">知识共享效率评估</div>
          </div>
        </div>

        {/* Sentiment Chart */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
            情感分布
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sentimentData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Enhanced Topics Section with ROI Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hot Topics with Business Value */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            <span className="w-2 h-6 bg-orange-500 rounded-full"></span>
            热点话题价值分析
          </h3>
          <div className="space-y-4">
            {topicsData.map((topic, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-2xl">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-semibold text-gray-800">{topic.name}</h4>
                  <span className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded-full font-medium">
                    ROI: {topic.roiScore}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="text-center">
                    <div className="text-gray-500">热度</div>
                    <div className="font-bold text-orange-600">{topic.heat}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-gray-500">商业价值</div>
                    <div className="font-bold text-green-600">{topic.businessValue}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-gray-500">趋势潜力</div>
                    <div className="font-bold text-blue-600">{topic.trendPotential}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Key Influencers Radar Chart */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            <span className="w-2 h-6 bg-indigo-500 rounded-full"></span>
            核心人物价值雷达
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData[0] ? [radarData[0]] : []}>
                <PolarGrid />
                <PolarAngleAxis dataKey="name" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} />
                <Radar
                  name="价值维度"
                  dataKey="活跃度"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={0.1}
                />
                <Radar
                  name="知识价值"
                  dataKey="知识价值"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.1}
                />
                <Radar
                  name="人脉价值"
                  dataKey="人脉价值"
                  stroke="#f59e0b"
                  fill="#f59e0b"
                  fillOpacity={0.1}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          {radarData[0] && (
            <div className="text-center mt-4">
              <div className="text-sm font-semibold text-gray-700">{radarData[0].name}</div>
              <div className="text-xs text-gray-500">综合价值评分最高</div>
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Bottom Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Knowledge Points with Priority */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253"></path>
            </svg>
            硬核知识沉淀
          </h3>
          <div className="space-y-3">
            {analysis.knowledgePoints.slice(0, 5).map((point, i) => (
              <div key={i} className="p-3 bg-green-50 text-green-800 rounded-xl text-sm border border-green-100 relative">
                <div className="absolute top-2 right-2">
                  <span className="text-xs bg-green-200 text-green-700 px-1.5 py-0.5 rounded-full font-medium">
                    #{i + 1}
                  </span>
                </div>
                <div className="pr-8">{point}</div>
              </div>
            ))}
            {analysis.knowledgePoints.length > 5 && (
              <div className="text-xs text-gray-400 text-center py-2">
                还有 {analysis.knowledgePoints.length - 5} 个知识点...
              </div>
            )}
          </div>
        </div>

        {/* High-Value Action Items */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
            </svg>
            高价值行动项
          </h3>
          <div className="space-y-2">
            {analysis.actionItems.map((item, i) => (
              <div key={i} className="flex gap-3 text-sm text-gray-600 items-start p-2 hover:bg-red-50 rounded-lg transition-colors">
                <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center mt-0.5 shrink-0">
                  <span className="text-xs font-bold text-red-600">{i + 1}</span>
                </div>
                <div className="flex-1">{item}</div>
              </div>
            ))}
            {analysis.actionItems.length === 0 && (
              <p className="text-gray-400 text-sm italic text-center py-4">
                未识别到明确的高价值行动项
              </p>
            )}
          </div>
        </div>

        {/* Enhanced Group Dynamics */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
            </svg>
            协作效率分析
          </h3>
          <p className="text-sm text-gray-500 leading-relaxed italic mb-6">
            "{analysis.groupDynamics}"
          </p>
          <div className="space-y-3">
             <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">价值贡献排行</h4>
             {influencersData.slice(0, 3).map((infl, i) => (
               <div key={i} className="flex items-center gap-3 p-2 bg-purple-50 rounded-lg">
                 <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-xs font-bold text-purple-600">
                   {i + 1}
                 </div>
                 <div className="flex-1">
                   <div className="text-sm font-bold text-gray-700">{infl.name}</div>
                   <div className="text-xs text-gray-500">综合价值: {infl.totalValue}</div>
                 </div>
                 <div className="text-xs text-purple-600 font-medium">
                   {infl.totalValue >= 80 ? '🌟' : infl.totalValue >= 60 ? '⭐' : '✨'}
                 </div>
               </div>
             ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AnalysisDashboard;
