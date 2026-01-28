
import React, { useRef, useState } from 'react';
import { ChatMessage } from '../types';

interface FileUploadProps {
  onDataLoaded: (messages: ChatMessage[]) => void;
  isLoading: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const normalizeMessages = (raw: any[]): ChatMessage[] => {
    return raw.map(msg => {
      const sender = msg.sender || msg.from || msg.talker || msg.nickname || msg.NickName || msg.Sender || msg.name || '系统消息/未知';
      const content = msg.content || msg.msg || msg.message || msg.strContent || msg.StrContent || msg.Text || msg.body || '';
      const time = msg.time || msg.timestamp || msg.datetime || msg.CreateTime || msg.create_time || '';
      
      return {
        sender: String(sender),
        content: String(content),
        time: String(time)
      };
    }).filter(m => m.content && m.content.trim().length > 0);
  };

  const findMessageArray = (obj: any): any[] | null => {
    if (Array.isArray(obj)) return obj;
    if (typeof obj !== 'object' || obj === null) return null;
    
    const commonKeys = ['messages', 'data', 'list', 'msgs', 'chat_history', 'record', 'records'];
    for (const key of commonKeys) {
      if (Array.isArray(obj[key])) return obj[key];
    }
    
    for (const key in obj) {
      if (Array.isArray(obj[key])) return obj[key];
    }
    
    return null;
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const MAX_SIZE = 100 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setError('文件过大（最大支持 100MB）。如果是超大日志，请尝试裁剪后上传。');
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string;
        let rawData: any[] = [];

        if (file.name.toLowerCase().endsWith('.jsonl')) {
          rawData = text.split('\n')
            .filter(line => line.trim())
            .map((line, index) => {
              try {
                return JSON.parse(line);
              } catch (e) {
                return null;
              }
            })
            .filter(item => item !== null);
        } else {
          const json = JSON.parse(text);
          const extracted = findMessageArray(json);
          if (!extracted) {
            throw new Error('未在 JSON 中找到消息数组。请检查导出的文件结构。');
          }
          rawData = extracted;
        }

        const normalized = normalizeMessages(rawData);
        
        if (normalized.length > 0) {
          onDataLoaded(normalized);
        } else {
          setError('未识别到有效消息。请确保 JSON 包含发送者和内容字段。');
        }
      } catch (err: any) {
        setError(err.message || '文件解析失败，请检查格式是否正确。');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="flex flex-col items-center justify-center p-12 bg-white border-2 border-dashed border-gray-300 rounded-3xl transition-all hover:border-green-400 hover:bg-green-50/30 group">
      <div className="bg-green-50 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      </div>
      <h3 className="text-xl font-bold text-gray-800 mb-2">上传聊天历史</h3>
      <p className="text-sm text-gray-400 mb-6 text-center max-w-sm">
        支持 JSON 或 JSONL 格式 (最大 100MB) <br/>
        系统将自动识别发送人、内容及时间字段。
      </p>
      
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={isLoading}
        className={`px-10 py-3.5 bg-green-600 text-white font-bold rounded-2xl shadow-lg shadow-green-100 hover:bg-green-700 active:scale-95 transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {isLoading ? '解析中...' : '选择文件'}
      </button>
      
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept=".json,.jsonl"
      />

      {error && (
        <div className="mt-4 p-4 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 max-w-md text-center">
          {error}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
