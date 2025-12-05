import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { CreateView } from './components/CreateView';
import { Post, Platform } from './types';
import { Twitter, Linkedin, Instagram, Facebook, Trash2, CalendarClock, CheckCircle, Search } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'socialflow_posts';

const DashboardView: React.FC<{ posts: Post[]; onDelete: (id: string) => void }> = ({ posts, onDelete }) => {
  const getIcon = (p: Platform) => {
    switch (p) {
      case Platform.Twitter: return <Twitter size={16} />;
      case Platform.LinkedIn: return <Linkedin size={16} />;
      case Platform.Instagram: return <Instagram size={16} />;
      case Platform.Facebook: return <Facebook size={16} />;
    }
  };

  const getStatusColor = (s: string) => {
    switch(s) {
      case 'published': return 'bg-green-100 text-green-700 border-green-200';
      case 'scheduled': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const upcomingPosts = posts.filter(p => p.status !== 'published').sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const stats = {
    scheduled: posts.filter(p => p.status === 'scheduled').length,
    published: posts.filter(p => p.status === 'published').length,
    total: posts.length
  };

  return (
    <div className="p-4 md:p-8 pb-24 max-w-5xl mx-auto space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Hola, Creador 👋</h2>
          <p className="text-gray-500">Aquí tienes el resumen de tu contenido.</p>
        </div>
        <div className="hidden md:block">
           <span className="text-xs font-medium bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">{new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long'})}</span>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-gray-500 text-xs font-medium uppercase">Programados</p>
          <p className="text-2xl font-bold text-primary mt-1">{stats.scheduled}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-gray-500 text-xs font-medium uppercase">Publicados</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{stats.published}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 col-span-2 md:col-span-1">
          <p className="text-gray-500 text-xs font-medium uppercase">Total Posts</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
          <CalendarClock size={20} className="text-gray-400"/>
          Próximas Publicaciones
        </h3>

        {upcomingPosts.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
            <p className="text-gray-400">No tienes posts programados.</p>
            <button className="text-primary font-medium text-sm mt-2 hover:underline">Crear uno nuevo</button>
          </div>
        ) : (
          <div className="grid gap-4">
            {upcomingPosts.map(post => (
              <div key={post.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
                <div className="flex justify-between items-start mb-3">
                  <div className={`flex items-center gap-2 px-2.5 py-1 rounded-lg text-xs font-medium ${post.platform === Platform.Twitter ? 'bg-sky-50 text-sky-600' : post.platform === Platform.Instagram ? 'bg-pink-50 text-pink-600' : post.platform === Platform.LinkedIn ? 'bg-blue-50 text-blue-700' : 'bg-gray-100'}`}>
                    {getIcon(post.platform)}
                    {post.platform}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getStatusColor(post.status)}`}>
                      {post.status}
                    </span>
                    <button 
                      onClick={() => onDelete(post.id)}
                      className="text-gray-300 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <p className="text-gray-800 text-sm line-clamp-3 mb-3 font-medium leading-relaxed">
                  {post.content}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-400 pt-3 border-t border-gray-50">
                   <div className="flex gap-2">
                      {post.hashtags.slice(0, 3).map(t => <span key={t}>#{t}</span>)}
                      {post.hashtags.length > 3 && <span>+{post.hashtags.length - 3}</span>}
                   </div>
                   <span>{new Date(post.date).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const SettingsView = () => (
  <div className="p-8 flex flex-col items-center justify-center h-full text-center text-gray-500 pb-24">
    <div className="bg-gray-100 p-6 rounded-full mb-4">
        <CheckCircle size={48} className="text-gray-400" />
    </div>
    <h2 className="text-xl font-bold text-gray-900 mb-2">Configuración</h2>
    <p className="max-w-xs">Aquí podrás conectar tus cuentas de redes sociales y configurar tus horarios de publicación favoritos.</p>
    <button className="mt-8 bg-white border border-gray-200 text-gray-900 px-6 py-2 rounded-xl font-medium shadow-sm active:scale-95 transition-transform">
        Cerrar Sesión
    </button>
  </div>
);

function App() {
  const [view, setView] = useState('dashboard');
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        setPosts(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load posts");
      }
    }
  }, []);

  const savePost = (post: Post) => {
    const newPosts = [post, ...posts];
    setPosts(newPosts);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newPosts));
    setView('dashboard');
  };

  const deletePost = (id: string) => {
    const newPosts = posts.filter(p => p.id !== id);
    setPosts(newPosts);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newPosts));
  };

  return (
    <div className="min-h-screen bg-gray-50 md:pl-64">
      <Navigation currentView={view} setView={setView} />
      
      <main className="min-h-screen">
        {view === 'dashboard' && <DashboardView posts={posts} onDelete={deletePost} />}
        {view === 'create' && <CreateView onSave={savePost} />}
        {view === 'schedule' && <DashboardView posts={posts} onDelete={deletePost} />} {/* Reuse dashboard for now */}
        {view === 'settings' && <SettingsView />}
      </main>
    </div>
  );
}

export default App;
