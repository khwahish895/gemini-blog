import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';
import { Edit3, Trash2, Eye, EyeOff, BarChart3, Clock } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { toast } from 'sonner';
import { motion } from 'motion/react';

import { Post } from '../types';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ views: 0, totalPosts: 0, published: 0 });

  useEffect(() => {
    async function fetchUserPosts() {
      if (!user) return;
      try {
        const q = query(
          collection(db, 'posts'),
          where('authorId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        const fetchedPosts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
        setPosts(fetchedPosts);
        
        const views = fetchedPosts.reduce((acc, curr) => acc + (curr.viewCount || 0), 0);
        const published = fetchedPosts.filter(p => p.status === 'published').length;
        setStats({ views, totalPosts: fetchedPosts.length, published });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchUserPosts();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      await deleteDoc(doc(db, 'posts', id));
      setPosts(prev => prev.filter(p => p.id !== id));
      toast.success("Post deleted");
    }
  };

  if (loading) return <div className="p-20 text-center">Loading dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <header className="mb-12">
        <h1 className="font-display text-4xl font-black mb-2">Author Dashboard</h1>
        <p className="text-slate-500">Manage your stories and see how they're performing.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Total Views</p>
          <div className="flex items-center gap-3">
             <BarChart3 className="text-blue-600" size={32} />
             <p className="text-4xl font-display font-bold">{stats.views.toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Published Stories</p>
          <div className="flex items-center gap-3">
             <Eye className="text-emerald-600" size={32} />
             <p className="text-4xl font-display font-bold">{stats.published}</p>
          </div>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Total Stories</p>
          <div className="flex items-center gap-3">
             <Clock className="text-purple-600" size={32} />
             <p className="text-4xl font-display font-bold">{stats.totalPosts}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Post Title</th>
              <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Status</th>
              <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Views</th>
              <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Date</th>
              <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {posts.map((post) => (
              <tr key={post.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-8 py-6 font-bold text-slate-900">{post.title}</td>
                <td className="px-8 py-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                    post.status === 'published' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {post.status}
                  </span>
                </td>
                <td className="px-8 py-6 font-semibold text-slate-600">{post.viewCount || 0}</td>
                <td className="px-8 py-6 text-sm text-slate-500">{formatDate(post.createdAt)}</td>
                <td className="px-8 py-6">
                  <div className="flex items-center gap-2">
                    <Link to={`/editor/${post.id}`} className="p-2 hover:bg-white rounded-lg text-slate-400 hover:text-blue-600 transition-colors">
                      <Edit3 size={18} />
                    </Link>
                    <button 
                      onClick={() => handleDelete(post.id)}
                      className="p-2 hover:bg-white rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {posts.length === 0 && (
          <div className="p-12 text-center">
            <p className="text-slate-400 font-bold mb-4">No stories yet.</p>
            <Link to="/editor" className="text-blue-600 font-bold hover:underline">Write your first story →</Link>
          </div>
        )}
      </div>
    </div>
  );
}
