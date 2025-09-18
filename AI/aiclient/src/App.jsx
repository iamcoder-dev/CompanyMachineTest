import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { 
  FiSend, FiMenu, FiX, FiCode, FiMessageSquare, 
  FiImage, FiVideo, FiMic, FiFileText, FiSearch, 
  FiUpload, FiCopy 
} from "react-icons/fi";
import { FaRobot } from "react-icons/fa";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from 'prism-react-renderer';

function App() {
  const [input, setInput] = useState("");
  const [type, setType] = useState("chat");
  const [messages, setMessages] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [voice, setVoice] = useState("alloy");
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // AI Services configuration
  const aiServices = {
    chat: { name: "Chat Assistant", icon: <FiMessageSquare />, color: "bg-blue-500" },
    image: { name: "Image Generator", icon: <FiImage />, color: "bg-purple-500" },
    video: { name: "Video Generator", icon: <FiVideo />, color: "bg-red-500" },
    voice: { name: "Voice Assistant", icon: <FiMic />, color: "bg-green-500" },
    code: { name: "Code Assistant", icon: <FiCode />, color: "bg-yellow-500" },
    document: { name: "Document Analyzer", icon: <FiFileText />, color: "bg-indigo-500" },
    search: { name: "Web Search", icon: <FiSearch />, color: "bg-teal-500" }
  };

  const voiceOptions = [
    { value: "alloy", label: "Alloy" },
    { value: "echo", label: "Echo" },
    { value: "fable", label: "Fable" },
    { value: "onyx", label: "Onyx" },
    { value: "nova", label: "Nova" },
    { value: "shimmer", label: "Shimmer" }
  ];

  const sendRequest = async () => {
    if ((type !== "document" && !input.trim()) || (type === "document" && !file)) {
      setError(type === "document" ? "Please upload a file" : "Please enter a prompt");
      return;
    }
    
    setLoading(true);
    setError(null);
    
    // Add user message to chat
    const userMessage = {
      id: Date.now(),
      type: "user",
      content: type === "document" ? (input || `Analyze this document: ${file.name}`) : input,
      aiType: type
    };
    
    setMessages(prev => [...prev, userMessage]);

    try {
      if (type === "chat") {
        // Clear input for chat type
        setInput("");
        
        const eventSource = new EventSource(`http://localhost:5000/api/ai/stream?input=${encodeURIComponent(input)}`);
        let aiMessageId = Date.now() + 1;
        let aiContent = "";

        setMessages(prev => [...prev, {
          id: aiMessageId,
          type: "ai",
          content: "",
          aiType: type,
          responseType: "text"
        }]);

        eventSource.onmessage = (event) => {
          if (event.data === "[DONE]") {
            eventSource.close();
            setLoading(false);
            return;
          }

          try {
            const data = JSON.parse(event.data);
            aiContent += data.content;
            
            setMessages(prev => prev.map(msg => 
              msg.id === aiMessageId ? { ...msg, content: aiContent } : msg
            ));
          } catch (e) {
            console.error("Error parsing SSE data:", e);
            setError("Error receiving stream data");
            eventSource.close();
            setLoading(false);
          }
        };

        eventSource.onerror = () => {
          console.error("EventSource error");
          setError("Connection error with AI service");
          eventSource.close();
          setLoading(false);
        };
      } else {
        const formData = new FormData();
        formData.append("type", type);
        if (input) formData.append("input", input);
        if (file) formData.append("file", file);
        if (type === "voice") formData.append("voice", voice);

        const res = await axios.post("http://localhost:5000/api/ai", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        let processedData = res.data;
        if (res.data.type === "audio") {
          processedData = {
            ...res.data,
            data: `data:audio/mpeg;base64,${res.data.data}`
          };
        }

        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          type: "ai",
          content: processedData.data,
          responseType: processedData.type,
          aiType: type
        }]);
        
        // Clear input and file after successful request
        setInput("");
        setFile(null);
        setLoading(false);
      }
    } catch (err) {
      console.error("API Error:", err);
      setError(err.response?.data?.error || err.message || "An error occurred");
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file size (10MB max)
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError("File size must be less than 10MB");
        return;
      }
      setFile(selectedFile);
      setError(null);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`bg-gray-800 text-white transition-all duration-300 flex flex-col ${sidebarOpen ? "w-64" : "w-0"} overflow-hidden`}>
        <div className="p-4 border-b border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-semibold">WakeUp AI</h2>
          <button onClick={() => setSidebarOpen(false)} className="text-white hover:text-gray-300">
            <FiX size={20} />
          </button>
        </div>
        
        <div className="p-4 flex-1 overflow-y-auto">
          <h3 className="text-gray-400 text-xs uppercase mb-4">AI Services</h3>
          <ul className="space-y-1">
            {Object.entries(aiServices).map(([key, service]) => (
              <li key={key}>
                <button
                  onClick={() => setType(key)}
                  className={`w-full text-left p-2 rounded flex items-center gap-2 transition-colors ${
                    type === key ? "bg-gray-700" : "hover:bg-gray-700"
                  }`}
                >
                  <span className={`${service.color} p-1 rounded-full text-white`}>{service.icon}</span>
                  {service.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="p-4 border-t border-gray-700 text-gray-400 text-sm">
          <p>AI Toolkit v1.0</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm p-4 flex items-center gap-4">
          {!sidebarOpen && (
            <button onClick={() => setSidebarOpen(true)} className="text-gray-700">
              <FiMenu size={20} />
            </button>
          )}
          <h1 className="text-xl font-semibold text-gray-800">
            {aiServices[type]?.name || "AI Toolkit"}
          </h1>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 bg-white">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500">
              <FaRobot size={48} className="mb-4" />
              <p className="text-lg">How can I help you today?</p>
              <p className="text-sm mt-2">Select an AI service from the sidebar</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-3xl rounded-lg p-4 ${message.type === "user" ? "bg-blue-100" : "bg-gray-100"}`}>
                    {message.type === "ai" && message.responseType === "text" && (
                      <Markdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          code({node, inline, className, children, ...props}) {
                            const match = /language-(\w+)/.exec(className || '');
                            return !inline && match ? (
                              <div className="relative">
                                <button
                                  onClick={() => navigator.clipboard.writeText(String(children))}
                                  className="absolute right-2 top-2 bg-gray-200 hover:bg-gray-300 p-1 rounded text-xs"
                                  title="Copy code"
                                >
                                  <FiCopy size={14} />
                                </button>
                                <SyntaxHighlighter
                                  language={match[1]}
                                  style={undefined}
                                  customStyle={{ margin: 0, borderRadius: '0.375rem' }}
                                  {...props}
                                >
                                  {String(children).replace(/\n$/, '')}
                                </SyntaxHighlighter>
                              </div>
                            ) : (
                              <code className={className} {...props}>
                                {children}
                              </code>
                            );
                          }
                        }}
                      >
                        {message.content}
                      </Markdown>
                    )}
                    
                    {message.type === "ai" && message.responseType === "image" && (
                      <img 
                        src={message.content} 
                        alt="AI Generated" 
                        className="rounded-lg shadow-md max-w-full h-auto"
                        onError={() => setError("Failed to load image")}
                      />
                    )}
                    
                    {message.type === "ai" && message.responseType === "video" && (
                      <video 
                        src={message.content} 
                        controls 
                        className="rounded-lg shadow-md max-w-full"
                        onError={() => setError("Failed to load video")}
                      />
                    )}
                    
                    {message.type === "ai" && message.responseType === "audio" && (
                      <audio 
                        src={message.content} 
                        controls 
                        className="w-full"
                        onError={() => setError("Failed to load audio")}
                      />
                    )}
                    
                    {message.type === "ai" && message.responseType === "code" && (
                      <pre className="bg-gray-800 text-gray-100 p-4 rounded-lg overflow-x-auto">
                        <code>{message.content}</code>
                      </pre>
                    )}
                    
                    {message.type === "ai" && message.responseType === "search" && (
                      <div>
                        <h3 className="font-semibold mb-2">Search Results:</h3>
                        <ul className="space-y-2">
                          {Array.isArray(message.content) && message.content.map((result, index) => (
                            <li key={index} className="bg-white p-3 rounded border border-gray-200">
                              <a 
                                href={result.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline"
                              >
                                <div className="font-medium">{result.title || result.url}</div>
                                {result.snippet && (
                                  <div className="text-sm text-gray-600 mt-1">
                                    {result.snippet}
                                  </div>
                                )}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {message.type === "user" && (
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg p-4 max-w-3xl">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"></div>
                      <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-200 bg-white p-4 shadow-sm">
          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-3 mb-4 rounded">
              {error}
            </div>
          )}
          
          {type === "document" && (
            <div className="mb-3 flex items-center gap-2">
              <button
                onClick={triggerFileInput}
                className="bg-gray-100 hover:bg-gray-200 rounded px-4 py-2 flex items-center gap-2 transition-colors"
              >
                <FiUpload size={16} />
                <span>{file ? file.name : "Choose File"}</span>
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept={type === "document" ? ".txt,.pdf,.doc,.docx,.md" : "*"}
              />
              {file && (
                <button
                  onClick={() => setFile(null)}
                  className="text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              )}
            </div>
          )}
          
          {type === "voice" && (
            <div className="mb-3">
              <select
                value={voice}
                onChange={(e) => setVoice(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 w-full max-w-xs bg-white"
              >
                {voiceOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}
          
          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                type === "document" ? "Optional description or leave blank..." 
                : `Enter your ${type} prompt here...`
              }
              rows={3}
              disabled={type === "document" && !file}
              className="w-full border border-gray-300 rounded-lg p-3 pr-16 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendRequest();
                }
              }}
            />
            <button 
              onClick={sendRequest}
              disabled={loading || (type !== "document" ? !input.trim() : !file)}
              className={`absolute right-3 bottom-3 rounded-lg px-4 py-2 flex items-center gap-2 transition-colors ${
                loading ? 'bg-gray-400' : 'bg-blue-500 hover:bg-blue-600'
              } text-white ${(loading || (type !== "document" ? !input.trim() : !file)) ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {loading ? "Processing..." : (
                <>
                  <FiSend size={16} />
                  <span className="hidden sm:inline">Send</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;