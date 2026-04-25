import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, collection, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { 
  Save, Send, Image as ImageIcon, Sparkles, Wand2, Type, 
  AlignLeft, Layout, Settings, Trash2, ChevronLeft 
} from 'lucide-react';
import { ai, MODELS } from '../lib/gemini';
import { toast } from 'sonner';
import { motion } from 'motion/react';

export default function Editor() {
  const { postId } = useParams();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(postId ? true : false);
  const [aiGenerating, setAiGenerating] = useState(false);
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [summary, setSummary] = useState('');
  const [status, setStatus] = useState('draft');
  const [featuredImage, setFeaturedImage] = useState('');

  useEffect(() => {
    if (postId) {
      async function fetchPost() {
        const postDoc = await getDoc(doc(db, 'posts', postId as string));
        if (postDoc.exists()) {
          const data = postDoc.data();
          if (data.authorId !== user?.uid && profile?.role !== 'admin') {
            toast.error("Not authorized");
            navigate('/');
            return;
          }
          setTitle(data.title);
          setContent(data.content);
          setCategory(data.category);
          setSummary(data.summary);
          setStatus(data.status);
          setFeaturedImage(data.featuredImage);
        }
        setLoading(false);
      }
      fetchPost();
    }
  }, [postId, user, profile, navigate]);

  const handleSave = async (isPublishing = false) => {
    if (!title || !content) {
      toast.error("Title and content are required");
      return;
    }

    try {
      const slug = title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
      const postData = {
        title,
        content,
        summary: summary || content.substring(0, 160).replace(/[#*]/g, ''),
        slug,
        category,
        status: isPublishing ? 'published' : status,
        updatedAt: new Date().toISOString(),
        featuredImage,
        authorId: user?.uid,
        authorName: user?.displayName,
        readingTime: Math.ceil(content.split(' ').length / 200)
      };

      if (postId) {
        await updateDoc(doc(db, 'posts', postId), postData as any);
        toast.success("Post updated!");
      } else {
        const newPostRef = doc(collection(db, 'posts'));
        await setDoc(newPostRef, {
          ...postData,
          createdAt: new Date().toISOString(),
          viewCount: 0,
          claps: 0
        });
        toast.success("Post created!");
        navigate(`/editor/${newPostRef.id}`);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to save");
    }
  };

  const generateContentWithAI = async (prompt: string, type: 'blog' | 'summary' | 'improve') => {
    setAiGenerating(true);
    try {
      let fullPrompt = "";
      if (type === 'blog') {
        fullPrompt = `Write a comprehensive, engaging, and professional blog post about: ${prompt}. 
        Format in clean Markdown including headers, bullet points, and code blocks if applicable. 
        Aim for about 800 words. Start directly with the content.`;
      } else if (type === 'improve') {
        fullPrompt = `Improve this text while maintaining its core meaning. Fix grammar, improve flow, and make it more professional or engaging as appropriate: ${content}`;
      } else if (type === 'summary') {
        fullPrompt = `Write a concise 2-sentence summary/excerpt for this blog post: ${content}`;
      }

      const response = await ai.models.generateContent({
        model: MODELS.TEXT,
        contents: fullPrompt,
      });

      const result = response.text;
      if (type === 'blog' || type === 'improve') {
        setContent(result);
      } else {
        setSummary(result);
      }
      toast.success("AI Generation complete!");
    } catch (error) {
      console.error(error);
      toast.error("AI Generation failed");
    } finally {
      setAiGenerating(false);
    }
  };

  const generateImageWithAI = async () => {
    if (!title) {
      toast.error("Please enter a title first to guide image generation");
      return;
    }
    setAiGenerating(true);
    try {
      const response = await ai.models.generateContent({
        model: MODELS.IMAGE,
        contents: `A cinematic, high-quality, professional editorial cover image for a blog post titled: ${title}. Minimalist, modern style.`,
        config: {
          imageConfig: {
            aspectRatio: "16:9"
          }
        }
      });

      let base64Image = "";
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          base64Image = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      if (base64Image) {
        setFeaturedImage(base64Image);
        toast.success("Image generated!");
      }
    } catch (error) {
      console.error(error);
      toast.error("Image generation failed");
    } finally {
      setAiGenerating(false);
    }
  };

  if (loading) return <div className="p-20 text-center">Loading editor...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full">
            <ChevronLeft size={24} />
          </button>
          <h1 className="font-display text-2xl font-bold">{postId ? 'Edit Post' : 'New Story'}</h1>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => handleSave()}
            className="hidden sm:flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-full text-slate-600 hover:bg-slate-50 font-medium"
          >
            <Save size={18} />
            Save Draft
          </button>
          <button 
            onClick={() => handleSave(true)}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 font-bold shadow-sm"
          >
            <Send size={18} />
            Publish
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <main className="lg:col-span-2 space-y-6">
          <div className="space-y-2">
            <input 
              type="text" 
              placeholder="Post Title" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-4xl md:text-5xl font-display font-bold border-none focus:ring-0 placeholder:text-slate-200"
            />
          </div>

          <div className="relative group">
            <textarea 
              placeholder="Tell your story..." 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full min-h-[500px] text-lg font-sans border-none focus:ring-0 placeholder:text-slate-200 resize-none leading-relaxed"
            />
            
            <div className="absolute left-[-60px] top-4 opacity-0 group-hover:opacity-100 transition-opacity hidden xl:block">
              <div className="flex flex-col gap-2 p-2 bg-white border border-slate-100 shadow-lg rounded-2xl">
                <button 
                  disabled={aiGenerating}
                  onClick={() => generateContentWithAI(title, 'blog')}
                  className="p-3 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors title='Generate blog core'"
                >
                  <Sparkles size={24} />
                </button>
                <button 
                   disabled={aiGenerating || !content}
                   onClick={() => generateContentWithAI(content, 'improve')}
                  className="p-3 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors title='Improve writing'"
                >
                  <Wand2 size={24} />
                </button>
              </div>
            </div>
          </div>
        </main>

        <aside className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Featured Image</label>
              {featuredImage ? (
                <div className="relative rounded-2xl overflow-hidden aspect-video group">
                  <img src={featuredImage} alt="Featured" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <button onClick={() => setFeaturedImage('')} className="bg-white/20 p-2 rounded-full text-white hover:bg-white/40">
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ) : (
                <button 
                  onClick={generateImageWithAI}
                  disabled={aiGenerating}
                  className="w-full aspect-video rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-blue-400 hover:text-blue-500 transition-all"
                >
                  <ImageIcon size={32} />
                  <span className="text-sm font-semibold">Generate AI Cover</span>
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Category</label>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl font-medium focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Select Category</option>
                <option value="tech">Technology</option>
                <option value="lifestyle">Lifestyle</option>
                <option value="culture">Culture</option>
                <option value="business">Business</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">SEO Summary</label>
                <button 
                  onClick={() => generateContentWithAI('', 'summary')}
                  disabled={aiGenerating || !content}
                  className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <Sparkles size={12} /> Auto-Gen
                </button>
              </div>
              <textarea 
                placeholder="Brief summary for search engines..."
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-sm h-32 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
