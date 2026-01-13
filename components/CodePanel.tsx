import React, { useState } from 'react';
import { Play, Square, Trash2, Download, X, Code2, Sparkles, Send, Loader2 } from 'lucide-react';

interface CodePanelProps {
  isOpen: boolean;
  onClose: () => void;
  code: string;
  setCode: (code: string) => void;
  onRun: () => void;
  onStop: () => void;
  onClear: () => void;
  onDownload: () => void;
  onGenerate: (prompt: string) => void;
  isGenerating: boolean;
}

export const CodePanel: React.FC<CodePanelProps> = ({ 
  isOpen, 
  onClose, 
  code, 
  setCode, 
  onRun, 
  onStop, 
  onClear, 
  onDownload,
  onGenerate,
  isGenerating
}) => {
  const [showAiInput, setShowAiInput] = useState(false);
  const [prompt, setPrompt] = useState('');
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.target as HTMLTextAreaElement;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const newValue = code.substring(0, start) + '    ' + code.substring(end);
      setCode(newValue);
      // Need to defer selection update to after render
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      }, 0);
    }
  };

  const handleGenerateClick = () => {
    if (prompt.trim()) {
        onGenerate(prompt);
        // Não fechamos o input imediatamente para mostrar o loading, 
        // mas você poderia fechar se quisesse.
    }
  };

  return (
    <div className={`fixed left-0 top-0 h-full w-full md:w-[600px] bg-gray-900 z-50 flex flex-col shadow-2xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      {/* Header */}
      <div className="bg-gray-800 px-4 py-3 border-b border-gray-700">
        <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <span className="text-white font-medium flex items-center gap-2">
                <Code2 className="w-4 h-4 text-gray-400" />
                bytez
            </span>
            </div>
            <div className="flex items-center gap-2">
                <button 
                    onClick={() => setShowAiInput(!showAiInput)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${showAiInput ? 'bg-purple-600 text-white' : 'bg-gray-700 text-purple-300 hover:bg-gray-600'}`}
                >
                    <Sparkles className="w-4 h-4" />
                    <span>Criar com IA</span>
                </button>
                <button 
                    onClick={onClose} 
                    className="text-gray-400 hover:text-white transition-colors p-1 rounded-md hover:bg-gray-700 cursor-pointer"
                >
                <X className="w-5 h-5" />
                </button>
            </div>
        </div>
        
        {/* AI Input Area */}
        <div className={`overflow-hidden transition-all duration-300 ease-in-out ${showAiInput ? 'max-h-40 opacity-100 mt-2' : 'max-h-0 opacity-0'}`}>
            <div className="bg-gray-900/50 p-3 rounded-xl border border-purple-500/30 flex gap-2">
                <input 
                    type="text" 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleGenerateClick()}
                    placeholder="Ex: Crie um jogo da velha colorido..."
                    className="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none text-sm"
                    disabled={isGenerating}
                />
                <button 
                    onClick={handleGenerateClick}
                    disabled={isGenerating || !prompt.trim()}
                    className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-2 rounded-lg transition-colors"
                >
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
            </div>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 relative">
        <textarea 
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full h-full bg-[#1e1e1e] text-green-400 p-4 text-sm font-mono leading-relaxed resize-none focus:outline-none"
          placeholder="Cole seu código HTML aqui ou use a IA para criar..."
          spellCheck={false}
        />
        
        {isGenerating && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                <Loader2 className="w-10 h-10 text-purple-500 animate-spin mb-3" />
                <p className="text-purple-200 font-medium animate-pulse">Criando seu código...</p>
            </div>
        )}
      </div>
      
      {/* Buttons */}
      <div className="bg-gray-800 p-4 flex flex-col sm:flex-row gap-3 border-t border-gray-700">
        <button 
          onClick={onRun} 
          className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-3 px-6 rounded-xl transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2 shadow-lg cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>Executar</span>
        </button>
        
        <div className="flex gap-3">
            <button 
            onClick={onStop} 
            className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
            title="Parar"
            >
            <Square className="w-5 h-5 fill-current" />
            <span className="hidden sm:inline">Parar</span>
            </button>
            
            <button 
            onClick={onDownload} 
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
            title="Baixar Código"
            >
            <Download className="w-5 h-5" />
            <span className="hidden sm:inline">Baixar</span>
            </button>

            <button 
            onClick={onClear} 
            className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
            title="Limpar"
            >
            <Trash2 className="w-5 h-5" />
            </button>
        </div>
      </div>
    </div>
  );
};