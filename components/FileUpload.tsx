
import React, { useRef, useState, useEffect } from 'react';
import { ChatMessage } from '../types';

interface FileUploadProps {
  onDataLoaded: (messages: ChatMessage[]) => void;
  isLoading: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  // Check if running in Electron
  const isElectron = typeof window !== 'undefined' && window.api !== undefined;

  // 添加 API 检测日志
  useEffect(() => {
    console.log('[Renderer] 组件挂载')
    console.log('[Renderer] window.api 存在?', typeof window.api !== 'undefined')
    console.log('[Renderer] window.api.openFile 存在?', typeof window.api?.openFile === 'function')
    console.log('[Renderer] process.platform:', (window as any).api?.platform)
  }, [])

  // 支持的格式列表
  const SUPPORTED_FORMATS = [
    'json', 'jsonl', 'txt', 'log', 'csv', 'xml'
  ];

  // 增强的消息字段识别
  const normalizeMessages = (raw: any[]): ChatMessage[] => {
    return raw.map((msg, index) => {
      // 发送者字段识别
      const sender = msg.sender || msg.from || msg.talker || msg.nickname || 
                    msg.NickName || msg.Sender || msg.name || msg.userName ||
                    msg.username || msg.User || msg.user || '未知用户';
      
      // 内容字段识别
      const content = msg.content || msg.msg || msg.message || msg.strContent || 
                     msg.StrContent || msg.Text || msg.body || msg.text || 
                     msg.Message || msg.Msg || msg.data || '';
      
      // 时间字段识别和格式化
      const time = msg.time || msg.timestamp || msg.datetime || msg.CreateTime || 
                  msg.create_time || msg.date || msg.Date || msg.Time || 
                  msg.createTime || msg.sendTime || '';
      
      // 尝试解析时间戳
      let timestamp: number | undefined;
      if (time) {
        if (typeof time === 'number') {
          timestamp = time;
        } else if (typeof time === 'string') {
          const date = new Date(time);
          if (!isNaN(date.getTime())) {
            timestamp = date.getTime();
          }
        }
      }
      
      // 消息类型识别
      let messageType: ChatMessage['messageType'] = 'text';
      if (content.includes('http') || content.includes('www.') || content.includes('.com')) {
        messageType = 'link';
      } else if (msg.type === 'image' || msg.msgType === 'image' || content.includes('[图片]')) {
        messageType = 'image';
      } else if (msg.type === 'file' || msg.msgType === 'file') {
        messageType = 'file';
      } else if (msg.type === 'voice' || msg.msgType === 'voice') {
        messageType = 'voice';
      }
      
      return {
        sender: String(sender).trim(),
        content: String(content).trim(),
        time: String(time),
        timestamp,
        messageType
      };
    }).filter(m => m.content && m.content.trim().length > 0);
  };

  // 增强的消息数组查找逻辑
  const findMessageArray = (obj: any): any[] | null => {
    if (Array.isArray(obj)) return obj;
    if (typeof obj !== 'object' || obj === null) return null;
    
    // 常见消息数组键名
    const messageKeys = ['messages', 'data', 'list', 'msgs', 'chat_history', 'record', 'records', 'chat', 'history', 'logs', 'items'];
    for (const key of messageKeys) {
      if (Array.isArray(obj[key])) return obj[key];
    }
    
    // 深度搜索数组类型的值
    for (const key in obj) {
      if (Array.isArray(obj[key])) {
        // 检查数组中的第一个元素是否包含消息字段
        const firstItem = obj[key][0];
        if (firstItem && typeof firstItem === 'object') {
          if (firstItem.sender || firstItem.content || firstItem.msg || firstItem.message) {
            return obj[key];
          }
        }
      }
    }
    
    return null;
  };

  // 支持多种格式的解析器
  const parseFileContent = (text: string, fileName: string): any[] => {
    const ext = fileName.toLowerCase().split('.').pop();
    
    try {
      switch (ext) {
        case 'json':
          return JSON.parse(text);
        
        case 'jsonl':
          return text.split('\n')
            .filter(line => line.trim())
            .map((line, index) => {
              try {
                return JSON.parse(line);
              } catch (e) {
                console.warn(`跳过第 ${index + 1} 行无效的JSONL格式: ${line}`);
                return null;
              }
            })
            .filter(item => item !== null);
        
        case 'txt':
        case 'log':
          return text.split('\n')
            .filter(line => line.trim())
            .map((line, index) => ({
              sender: '系统',
              content: line,
              time: new Date().toISOString(),
              timestamp: Date.now()
            }));
        
        default:
          throw new Error(`不支持的文件格式: .${ext}`);
      }
    } catch (error) {
      throw new Error(`文件解析失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  };

  // Process file content (shared by both web and Electron file inputs)
  const processFileContent = (text: string, fileName: string) => {
    try {
      if (!text || text.trim().length === 0) {
        throw new Error('文件内容为空');
      }

      // Parse file content
      const rawData = parseFileContent(text, fileName);

      // Get file extension
      const ext = fileName.toLowerCase().split('.').pop();

      // For JSON format, need to find message array
      let extractedData = rawData;
      if (ext === 'json') {
        const extracted = findMessageArray(rawData);
        if (!extracted) {
          throw new Error('未在JSON中找到消息数组。请检查文件结构。');
        }
        extractedData = extracted;
      }

      // Normalize message data
      const normalized = normalizeMessages(extractedData);

      if (normalized.length === 0) {
        setError('未识别到有效消息。请确保文件包含正确的消息格式。');
        return;
      }

      // Statistics
      const uniqueUsers = new Set(normalized.map(m => m.sender)).size;
      const messageTypes = normalized.reduce((acc, m) => {
        acc[m.messageType || 'text'] = (acc[m.messageType || 'text'] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      console.log(`解析成功: ${normalized.length} 条消息, ${uniqueUsers} 个用户`);
      console.log('消息类型分布:', messageTypes);

      setError(null);
      onDataLoaded(normalized);
    } catch (err: any) {
      console.error('文件解析错误:', err);
      setError(err.message || '文件解析失败，请检查格式是否正确。');
    }
  };

  // Handle Electron native file dialog
  const handleElectronOpenFile = async () => {
    console.log('[Renderer] ====== 开始 Electron 文件打开流程 ======')

    if (!window.api) {
      console.error('[Renderer] ✗ window.api 不存在！')
      console.error('[Renderer]   这意味着 preload 脚本可能没有正确加载')
      setError('Electron API 不可用，请检查应用是否正确打包')
      return
    }

    console.log('[Renderer] ✓ window.api 可用')
    console.log('[Renderer] 正在调用 window.api.openFile()...')

    try {
      const result = await window.api.openFile()

      console.log('[Renderer] openFile 返回:', result)
      console.log('[Renderer]   - result 是否为 null:', result === null)
      console.log('[Renderer]   - result 类型:', typeof result)

      if (!result) {
        console.log('[Renderer] 用户取消或返回 null')
        return
      }

      console.log('[Renderer]   - fileName:', result.fileName)
      console.log('[Renderer]   - content 长度:', result.content?.length || 0)
      console.log('[Renderer]   - content 前100字符:', result.content?.substring(0, 100))

      if (!result.content || result.content.trim().length === 0) {
        console.error('[Renderer] ✗ 文件内容为空！')
        setError(`文件内容为空\n文件: ${result.filePath}`)
        return
      }

      console.log('[Renderer] ✓ 开始处理文件内容...')
      processFileContent(result.content, result.fileName)
    } catch (err: any) {
      console.error('[Renderer] ✗ Electron 文件打开异常:', err)
      console.error('[Renderer]   - 错误消息:', err.message)
      console.error('[Renderer]   - 错误堆栈:', err.stack)
      setError(err.message || '文件打开失败')
    }

    console.log('[Renderer] ====== Electron 文件打开流程结束 ======')
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 检查文件格式
    const ext = file.name.toLowerCase().split('.').pop();
    if (!ext || !SUPPORTED_FORMATS.includes(ext)) {
      setError(`不支持的文件格式: .${ext}。支持格式: ${SUPPORTED_FORMATS.join(', ')}`);
      return;
    }

    const MAX_SIZE = 100 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setError('文件过大（最大支持 100MB）。如果是超大日志，请尝试裁剪后上传。');
      return;
    }

    setError(null);
    const reader = new FileReader();

    reader.onload = async (e) => {
      const text = e.target?.result as string;
      processFileContent(text, file.name);
    };

    reader.onerror = () => {
      setError('文件读取失败，请重试或检查文件是否损坏。');
    };

    reader.readAsText(file, 'UTF-8');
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
        支持 {SUPPORTED_FORMATS.map(ext => `.${ext}`).join(', ')} 格式 (最大 100MB) <br/>
        系统将自动识别发送人、内容、时间及消息类型。
      </p>
      
      {isElectron ? (
        <button
          onClick={handleElectronOpenFile}
          disabled={isLoading}
          className={`px-10 py-3.5 bg-green-600 text-white font-bold rounded-2xl shadow-lg shadow-green-100 hover:bg-green-700 active:scale-95 transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isLoading ? '解析中...' : '打开文件'}
        </button>
      ) : (
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
          className={`px-10 py-3.5 bg-green-600 text-white font-bold rounded-2xl shadow-lg shadow-green-100 hover:bg-green-700 active:scale-95 transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isLoading ? '解析中...' : '选择文件'}
        </button>
      )}
      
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
