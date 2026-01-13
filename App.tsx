import React, { useState, useRef, useEffect } from 'react';
import { StartOverlay } from './components/StartOverlay';
import { CodePanel } from './components/CodePanel';
import { GameFrame } from './components/GameFrame';
import { FloatingControls } from './components/FloatingControls';
import { GoogleGenAI } from "@google/genai";

export default function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [code, setCode] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handleStartApp = () => {
    setHasStarted(true);
    // Open panel shortly after start animation
    setTimeout(() => {
      setIsPanelOpen(true);
    }, 300);
  };

  const togglePanel = () => {
    setIsPanelOpen(!isPanelOpen);
  };

  // Helper to actually write to the iframe
  const updatePreview = (shouldFocus: boolean) => {
    if (!iframeRef.current) return;

    const frameDoc = iframeRef.current.contentDocument || iframeRef.current.contentWindow?.document;
    if (frameDoc) {
      frameDoc.open();
      frameDoc.write(code);
      frameDoc.close();
      
      if (shouldFocus) {
        iframeRef.current.focus();
      }
    }
  };

  // Real-time update effect
  useEffect(() => {
    // Only auto-update if we have started and there is code
    if (!hasStarted || !code.trim()) return;

    // Use a short debounce to simulate "real-time" without freezing the browser
    const timer = setTimeout(() => {
      setIsPlaying(true);
      updatePreview(false); // Don't steal focus while typing
    }, 200);

    return () => clearTimeout(timer);
  }, [code, hasStarted]);

  const runCode = () => {
    if (!code.trim()) {
      alert('Por favor, cole o código HTML do jogo primeiro!');
      return;
    }

    setIsPlaying(true);
    
    // Allow React to render the iframe (if it was hidden) before writing to it
    setTimeout(() => {
      updatePreview(true); // Focus on manual run
    }, 50);

    // On mobile/tablet, automatically close panel to see result
    if (window.innerWidth < 768) {
      setIsPanelOpen(false);
    }
  };

  const generateCodeWithAI = async (prompt: string) => {
    // Chave de API configurada manualmente
    const apiKey = "AIzaSyCqeJgiGYOZV2YjMsdpuZRW8oFqHIJoN9I";

    if (!apiKey) {
      alert("API Key não configurada.");
      return;
    }

    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: apiKey });
      
      // Tentando o modelo gemini-3-flash-preview que é eficiente e recomendado
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Você é um especialista em desenvolvimento web e criação de jogos simples em HTML5.
        
        TAREFA: Crie um código completo em um único arquivo HTML (com CSS e JS embutidos) para: "${prompt}".
        
        REGRAS:
        1. O código deve ser autocontido (single-file).
        2. Use CSS moderno e bonito para o visual.
        3. Se for um jogo, certifique-se que os controles funcionam.
        4. NÃO use markdown (nada de \`\`\`html). Retorne APENAS o código puro.
        5. O fundo do body deve ser de uma cor diferente do padrão para destacar.`,
      });

      const generatedText = response.text;
      if (generatedText) {
        // Limpeza extra caso a IA insira markdown
        const cleanCode = generatedText.replace(/```html/g, '').replace(/```/g, '');
        setCode(cleanCode);
        
        // Forçar execução imediata após gerar
        setTimeout(() => {
            setIsPlaying(true);
            if (iframeRef.current) {
                const frameDoc = iframeRef.current.contentDocument || iframeRef.current.contentWindow?.document;
                if (frameDoc) {
                    frameDoc.open();
                    frameDoc.write(cleanCode);
                    frameDoc.close();
                }
            }
        }, 100);
      }
    } catch (error: any) {
      console.error("Erro ao gerar código:", error);
      
      const errorMessage = error.message || String(error);
      
      if (errorMessage.includes('429') || errorMessage.includes('quota')) {
        alert("Limite de uso da IA atingido (Erro 429). Aguarde um minuto e tente novamente.");
      } else {
        alert(`Ocorreu um erro na IA: ${errorMessage}`);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const stopGame = () => {
    setIsPlaying(false);
    if (iframeRef.current) {
      const frameDoc = iframeRef.current.contentDocument || iframeRef.current.contentWindow?.document;
      if (frameDoc) {
        frameDoc.open();
        frameDoc.write('');
        frameDoc.close();
      }
    }
  };

  const clearCode = () => {
    if (confirm('Tem certeza que deseja limpar o código?')) {
      setCode('');
      stopGame();
    }
  };

  const downloadCode = () => {
    if (!code.trim()) {
      alert('Não há código para baixar!');
      return;
    }
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'meu-jogo-bytez.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative w-full h-screen bg-gray-900 overflow-hidden font-sans">
      <StartOverlay onStart={handleStartApp} isVisible={!hasStarted} />

      <div className="w-full h-full relative">
        <GameFrame isPlaying={isPlaying} iframeRef={iframeRef} />
        
        {hasStarted && (
            <FloatingControls onClick={togglePanel} />
        )}
        
        {/* Panel Overlay */}
        <div 
            className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ease-in-out ${isPanelOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
            onClick={togglePanel}
        />

        {/* Sliding Panel */}
        <CodePanel 
            isOpen={isPanelOpen} 
            onClose={togglePanel}
            code={code}
            setCode={setCode}
            onRun={runCode}
            onStop={stopGame}
            onClear={clearCode}
            onDownload={downloadCode}
            onGenerate={generateCodeWithAI}
            isGenerating={isGenerating}
        />
      </div>
    </div>
  );
}