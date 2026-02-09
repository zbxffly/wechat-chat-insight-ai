import React, { useState, useMemo } from 'react';
import { ChatMessage } from '../../types';

interface MessageSamplingVisualizerProps {
  chatData: ChatMessage[];
}

const MessageSamplingVisualizer: React.FC<MessageSamplingVisualizerProps> = ({ chatData }) => {
  const [recentPercent, setRecentPercent] = useState(50);
  const [middlePercent, setMiddlePercent] = useState(30);
  const [earlyPercent, setEarlyPercent] = useState(20);
  const [targetCount, setTargetCount] = useState(1200);

  // 计算采样结果
  const samplingResult = useMemo(() => {
    if (chatData.length <= targetCount) {
      return {
        sampled: chatData,
        recent: chatData,
        middle: [],
        early: [],
      };
    }

    const total = recentPercent + middlePercent + earlyPercent;
    const recentCount = Math.floor((recentPercent / total) * targetCount);
    const middleCount = Math.floor((middlePercent / total) * targetCount);
    const earlyCount = targetCount - recentCount - middleCount;

    const recent = chatData.slice(-recentCount);
    const middleStart = Math.floor(chatData.length * 0.3);
    const middleEnd = Math.floor(chatData.length * 0.7);
    const middle = chatData.slice(middleStart, middleStart + middleCount);
    const early = chatData.slice(0, earlyCount);

    return {
      sampled: [...early, ...middle, ...recent],
      recent,
      middle,
      early,
    };
  }, [chatData, recentPercent, middlePercent, earlyPercent, targetCount]);

  // 计算覆盖率
  const coverage = useMemo(() => {
    const uniqueUsers = new Set(chatData.map(m => m.sender)).size;
    const sampledUsers = new Set(samplingResult.sampled.map(m => m.sender)).size;

    return {
      userCoverage: (sampledUsers / uniqueUsers) * 100,
      messageCoverage: (samplingResult.sampled.length / chatData.length) * 100,
    };
  }, [chatData, samplingResult]);

  return (
    <div className="space-y-6">
      {/* 配置面板 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">📊 消息采样策略</h3>

        <div className="space-y-6">
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-700">总消息数</span>
              <span className="text-lg font-bold text-gray-900">{chatData.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-700">采样目标</span>
              <input
                type="number"
                value={targetCount}
                onChange={(e) => setTargetCount(parseInt(e.target.value) || 1200)}
                className="w-24 px-2 py-1 border border-gray-300 rounded text-right"
              />
            </div>
          </div>

          {/* 采样比例配置 */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">
                  近期消息
                </label>
                <span className="text-sm font-semibold text-green-600">
                  {recentPercent}% ({Math.floor((recentPercent / 100) * targetCount)} 条)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={recentPercent}
                onChange={(e) => setRecentPercent(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">
                  中期消息
                </label>
                <span className="text-sm font-semibold text-blue-600">
                  {middlePercent}% ({Math.floor((middlePercent / 100) * targetCount)} 条)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={middlePercent}
                onChange={(e) => setMiddlePercent(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">
                  早期消息
                </label>
                <span className="text-sm font-semibold text-purple-600">
                  {earlyPercent}% ({Math.floor((earlyPercent / 100) * targetCount)} 条)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={earlyPercent}
                onChange={(e) => setEarlyPercent(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                setRecentPercent(50);
                setMiddlePercent(30);
                setEarlyPercent(20);
              }}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-semibold text-gray-700"
            >
              重置为默认
            </button>
          </div>
        </div>
      </div>

      {/* 采样质量评估 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">📈 采样质量评估</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-green-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-green-900">
              {coverage.userCoverage.toFixed(1)}%
            </div>
            <div className="text-sm text-green-700">用户覆盖度</div>
            <div className="text-xs text-green-600 mt-1">
              {new Set(samplingResult.sampled.map(m => m.sender)).size} / {new Set(chatData.map(m => m.sender)).size} 用户
            </div>
          </div>

          <div className="bg-blue-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-blue-900">
              {coverage.messageCoverage.toFixed(1)}%
            </div>
            <div className="text-sm text-blue-700">消息覆盖度</div>
            <div className="text-xs text-blue-600 mt-1">
              {samplingResult.sampled.length} / {chatData.length} 消息
            </div>
          </div>

          <div className="bg-purple-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-purple-900">
              {((recentPercent + middlePercent + earlyPercent) / 3).toFixed(1)}%
            </div>
            <div className="text-sm text-purple-700">分布均匀度</div>
            <div className="text-xs text-purple-600 mt-1">
              三段平均值
            </div>
          </div>
        </div>
      </div>

      {/* 时间轴可视化 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">📅 时间轴分布</h3>

        <div className="space-y-2">
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 w-20">早期</span>
            <div className="flex-1 h-8 bg-gray-100 rounded-lg overflow-hidden flex">
              <div
                className="bg-purple-500 flex items-center justify-center text-white text-xs font-semibold"
                style={{ width: `${(samplingResult.early.length / chatData.length) * 100}%` }}
              >
                {samplingResult.early.length > 0 && `${samplingResult.early.length}`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 w-20">中期</span>
            <div className="flex-1 h-8 bg-gray-100 rounded-lg overflow-hidden flex">
              <div
                className="bg-blue-500 flex items-center justify-center text-white text-xs font-semibold"
                style={{ width: `${(samplingResult.middle.length / chatData.length) * 100}%` }}
              >
                {samplingResult.middle.length > 0 && `${samplingResult.middle.length}`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 w-20">近期</span>
            <div className="flex-1 h-8 bg-gray-100 rounded-lg overflow-hidden flex">
              <div
                className="bg-green-500 flex items-center justify-center text-white text-xs font-semibold"
                style={{ width: `${(samplingResult.recent.length / chatData.length) * 100}%` }}
              >
                {samplingResult.recent.length > 0 && `${samplingResult.recent.length}`}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageSamplingVisualizer;
