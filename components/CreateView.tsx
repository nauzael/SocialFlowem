import React, { useState } from 'react';
import { generatePost } from '../services/geminiService';
import { Platform, Tone, GeneratedContent, Post } from '../types';
import { Wand2, Loader2, Copy, Save, Share2, Sparkles, Check } from 'lucide-react';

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
    <div className="p-4 md:p-8 pb-24 max-w-4xl mx-auto space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-gray-900">Crear Contenido</h2>
        <p className="text-gray-500 text-sm">Usa IA para generar posts virales</p>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border p-6 space-y-6">
        {/* Topic Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            ¿Sobre qué quieres publicar hoy?
          </label>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Ej: Lanzamiento de mi nuevo curso de React, o consejos para productividad..."
            className="w-full p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all resize-none h-32"
          />
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Plataforma</label>
            <div className="flex gap-2 flex-wrap">
              {Object.values(Platform).map((p) => (
                <button
                  key={p}
                  onClick={() => setPlatform(p)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    platform === p
                      ? 'bg-black text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tono</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as Tone)}
              className="w-full p-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary outline-none"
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
          className="w-full bg-primary text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-primary/30 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:active:scale-100"
        >
          {isGenerating ? (
            <>
              <Loader2 className="animate-spin" /> Pensando...
            </>
          ) : (
            <>
              <Wand2 /> Generar con IA
            </>
          )}
        </button>
      </div>

      {/* Result Card */}
      {result && (
        <div className="bg-gradient-to-br from-indigo-50 to-white rounded-2xl shadow-lg border border-indigo-100 p-6 animate-fade-in-up">
          <div className="flex items-center justify-between mb-4">
            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
              <Sparkles size={12} /> Sugerencia
            </span>
            <div className="flex gap-2">
              <button 
                onClick={handleCopy}
                className="p-2 hover:bg-white rounded-lg transition-colors text-gray-600"
                title="Copiar texto"
              >
                {copied ? <Check size={20} className="text-green-600"/> : <Copy size={20} />}
              </button>
            </div>
          </div>

          <div className="prose prose-indigo max-w-none mb-6">
            <p className="whitespace-pre-line text-lg text-gray-800 leading-relaxed">
              {result.text}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {result.hashtags.map((tag) => (
                <span key={tag} className="text-primary font-medium">#{tag}</span>
              ))}
            </div>
          </div>
          
          {result.imagePrompt && (
            <div className="bg-gray-100 p-4 rounded-lg mb-6 border border-gray-200">
               <p className="text-xs font-bold text-gray-500 uppercase mb-1">Idea Visual</p>
               <p className="text-sm text-gray-700 italic">"{result.imagePrompt}"</p>
            </div>
          )}

          <div className="flex gap-3">
             <button 
               onClick={handleSave}
               className="flex-1 bg-black text-white py-3 rounded-xl font-medium hover:bg-gray-900 transition-colors flex items-center justify-center gap-2"
             >
               <Save size={18} /> Guardar en Agenda
             </button>
             <button className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
               <Share2 size={18} /> Publicar Ahora
             </button>
          </div>
        </div>
      )}
    </div>
  );
};
