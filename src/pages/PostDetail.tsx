import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, query, where, getDocs, doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';
import ReactMarkdown from 'react-markdown';
import { motion } from 'motion/react';
import { Clock, Share2, Heart, MessageCircle, ChevronLeft } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function PostDetail() {
  const { slug } = useParams();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [claps, setClaps] = useState(0);

  useEffect(() => {
    async function fetchPost() {
      const q = query(collection(db, 'posts'), where('slug', '==', slug));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const postData = snapshot.docs[0].data();
        setPost({ id: snapshot.docs[0].id, ...postData });
        setClaps(postData.claps || 0);
        
        // Update view count
        updateDoc(doc(db, 'posts', snapshot.docs[0].id), {
          viewCount: increment(1)
        });
      }
      setLoading(false);
    }
    fetchPost();
  }, [slug]);

  const handleClap = async () => {
    if (!post) return;
    setClaps(prev => prev + 1);
    await updateDoc(doc(db, 'posts', post.id), {
      claps: increment(1)
    });
  };

  if (loading) return <div className="h-screen flex items-center justify-center font-display text-2xl animate-pulse">Loading Story...</div>;
  if (!post) return <div className="h-screen flex items-center justify-center font-display text-2xl">Story not found.</div>;

  return (
    <article className="min-h-screen bg-white">
      <header className="max-w-4xl mx-auto px-4 pt-12 pb-8">
        <Link to="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-8 transition-colors">
          <ChevronLeft size={20} />
          Back to feed
        </Link>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-4xl md:text-6xl font-black tracking-tight mb-8 leading-tight"
        >
          {post.title}
        </motion.h1>

        <div className="flex items-center justify-between py-6 border-y border-slate-100 mb-12">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-xl font-bold text-slate-500">
              {post.authorName?.[0] || 'A'}
            </div>
            <div>
              <p className="font-bold text-slate-900">{post.authorName}</p>
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <span>{formatDate(post.createdAt)}</span>
                <span>•</span>
                <span className="flex items-center gap-1"><Clock size={14} /> {post.readingTime} min read</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
             <button className="p-2 hover:bg-slate-50 rounded-full text-slate-500"><Share2 size={20} /></button>
          </div>
        </div>
      </header>

      {post.featuredImage && (
        <div className="max-w-6xl mx-auto px-4 mb-12">
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl overflow-hidden aspect-[21/9]"
          >
            <img src={post.featuredImage} alt={post.title} className="w-full h-full object-cover" />
          </motion.div>
        </div>
      )}

      <main className="max-w-3xl mx-auto px-4 pb-20">
        <div className="prose prose-lg prose-slate max-w-none prose-headings:font-display prose-headings:font-bold prose-a:text-blue-600 prose-img:rounded-3xl">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>

        <div className="mt-20 pt-8 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <button 
              onClick={handleClap}
              className="group flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors"
            >
              <div className="p-3 bg-slate-50 rounded-full group-hover:bg-pink-50 group-hover:text-pink-600 transition-colors">
                <Heart size={24} className={claps > (post.claps || 0) ? "fill-pink-600 text-pink-600" : ""} />
              </div>
              <span className="font-bold">{claps} Claps</span>
            </button>

            <button className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors">
               <div className="p-3 bg-slate-50 rounded-full">
                <MessageCircle size={24} />
              </div>
              <span className="font-bold">Comments</span>
            </button>
          </div>
        </div>
      </main>
    </article>
  );
}
