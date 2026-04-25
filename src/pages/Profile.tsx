import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { toast } from 'sonner';
import { User, Mail, Shield, Calendar, Save } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { motion } from 'motion/react';

export default function Profile() {
  const { user, profile } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [saving, setSaving] = useState(false);

  const handleUpdate = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName,
        bio,
        updatedAt: new Date().toISOString()
      });
      toast.success("Profile updated");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (!user || !profile) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <header className="mb-12">
        <h1 className="font-display text-4xl font-black mb-2">Account Settings</h1>
        <p className="text-slate-500">Manage your profile and personal information.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center">
            <div className="w-24 h-24 rounded-full overflow-hidden mx-auto mb-4 border-2 border-blue-100">
               <img src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} alt={user.displayName || ''} className="w-full h-full object-cover" />
            </div>
            <h2 className="font-bold text-xl">{profile.displayName}</h2>
            <p className="text-slate-500 text-sm mb-4">{profile.email}</p>
            <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold uppercase tracking-wider">
              {profile.role}
            </span>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
             <div className="flex items-center gap-3 text-slate-600">
               <Shield size={18} />
               <span className="text-sm">Account Status: <b className="text-green-600">Active</b></span>
             </div>
             <div className="flex items-center gap-3 text-slate-600">
               <Calendar size={18} />
               <span className="text-sm">Joined: <b>{formatDate(profile.createdAt)}</b></span>
             </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-8"
          >
            <div className="space-y-4">
                <label className="block text-sm font-bold border-l-4 border-blue-600 pl-3">Full Name</label>
                <div className="relative">
                  <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text" 
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                    placeholder="Enter your name"
                  />
                </div>
            </div>

            <div className="space-y-4">
                <label className="block text-sm font-bold border-l-4 border-blue-600 pl-3">Email Address</label>
                <div className="relative opacity-50">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="email" 
                    value={profile.email}
                    disabled
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl cursor-not-allowed"
                  />
                </div>
                <p className="text-xs text-slate-400">Email cannot be changed as it is linked to your Google Account.</p>
            </div>

            <div className="space-y-4">
                <label className="block text-sm font-bold border-l-4 border-blue-600 pl-3">Biography</label>
                <textarea 
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none transition-all h-32 resize-none"
                  placeholder="Tell us about yourself..."
                />
            </div>

            <button 
              onClick={handleUpdate}
              disabled={saving}
              className="flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 hover:shadow-blue-200"
            >
              <Save size={18} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
