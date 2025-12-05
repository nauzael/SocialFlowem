import React, { useState } from 'react';
import { generatePost } from '../services/geminiService';
import { Platform, Tone, GeneratedContent, Post } from '../types';
import { Wand2, Loader2, Copy, Save, Share2, Sparkles, Check, Send } from 'lucide-react';

interface CreateViewProps {
  onSave: (post: Post) => void;
}

export const CreateView: React.FC<CreateViewProps> = ({ onSave }) => {
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState<Platform>(Platform.Twitter);
  const [tone, setTone] = useState<Tone>(Tone.Professional);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GeneratedContent | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!topic) return;
    setIsGenerating(true);
    setResult(null);
    try {
      const content = await generatePost(topic, platform, tone);
      setResult(content);
    } catch (error) {
      alert("Error generando el contenido. Intenta de nuevo.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    if (!result) return;
    const newPost: Post = {
      id: Date.now().toString(),
      platform,
      content: result.text,
      hashtags: result.hashtags,
      date: new Date().toISOString(),
      status: 'scheduled',
      imagePrompt: result.imagePrompt
    };
    onSave(newPost);
  };

  const handleCopy = () => {
    if (!result) return;
    const fullText = `${result.text}\n\n${result.hashtags.map(t => `#${t}`).join(' ')}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4 md:p-8 pb-32 max-w-4xl mx-auto space-y-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          Crear Contenido <Sparkles className="text-yellow-500" size={20} fill="currentColor" />
        </h2>
        <p className="text-gray-500 text-sm">Describe tu idea y deja que la IA haga la magia.</p>
      </header>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Topic Input */}
        <div className="p-1">
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="¿Sobre qué vamos a escribir hoy? Ej: Tips para ser más productivo trabajando desde casa..."
            className="w-full p-6 text-lg placeholder-gray-300 border-none outline-none resize-none h-40 focus:ring-0 text-gray-800"
          />
        </div>

        {/* Controls Bar */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="flex gap-4 w-full md:w-auto">
            <div className="flex-1 md:flex-none">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Plataforma</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                className="w-full md:w-40 p-2 rounded-xl border border-gray-200 bg-white text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              >
                {Object.values(Platform).map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 md:flex-none">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Tono</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as Tone)}
                className="w-full md:w-40 p-2 rounded-xl border border-gray-200 bg-white text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              >
                {Object.values(Tone).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!topic || isGenerating}
            className="w-full md:w-auto bg-primary text-white font-semibold py-3 px-8 rounded-xl shadow-lg shadow-primary/30 active:scale-95 hover:bg-indigo-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:active:scale-100"
          >
            {isGenerating ? (
              <>
                <Loader2 className="animate-spin" /> Creando...
              </>
            ) : (
              <>
                <Wand2 size={18} /> Generar Post
              </>
            )}
          </button>
        </div>
      </div>

      {/* Result Card */}
      {result && (
        <div className="animate-fade-in-up">
           <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden relative">
             <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-purple-500"></div>
             
             <div className="p-6 md:p-8">
               <div className="flex items-center justify-between mb-6">
                 <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-primary font-bold">AI</div>
                   <div>
                     <p className="font-semibold text-gray-900">Borrador Generado</p>
                     <p className="text-xs text-gray-500">Listo para publicar</p>
                   </div>
                 </div>
                 <button 
                    onClick={handleCopy}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-primary"
                    title="Copiar texto"
                  >
                    {copied ? <Check size={20} className="text-green-600"/> : <Copy size={20} />}
                  </button>
               </div>

                <div className="prose prose-indigo max-w-none mb-8">
                  <p className="whitespace-pre-line text-lg text-gray-800 leading-relaxed font-light">
                    {result.text}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {result.hashtags.map((tag) => (
                      <span key={tag} className="text-primary hover:underline cursor-pointer">#{tag}</span>
                    ))}
                  </div>
                </div>
                
                {result.imagePrompt && (
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 border-dashed flex gap-3 items-start">
                     <div className="bg-white p-2 rounded-lg border shadow-sm">
                        <Sparkles size={16} className="text-purple-500" />
                     </div>
                     <div>
                       <p className="text-xs font-bold text-gray-500 uppercase mb-1">Sugerencia de Imagen</p>
                       <p className="text-sm text-gray-700 italic leading-relaxed">{result.imagePrompt}</p>
                     </div>
                  </div>
                )}
             </div>

              <div className="bg-gray-50 p-4 flex gap-3 border-t border-gray-100">
                 <button 
                   onClick={handleSave}
                   className="flex-1 bg-gray-900 text-white py-3.5 rounded-xl font-semibold hover:bg-black transition-colors flex items-center justify-center gap-2 active:scale-95"
                 >
                   <Save size={18} /> Guardar
                 </button>
                 <button className="flex-1 bg-white border border-gray-200 text-gray-700 py-3.5 rounded-xl font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 active:scale-95">
                   <Share2 size={18} /> Compartir
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};