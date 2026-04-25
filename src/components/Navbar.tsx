import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LogIn, LogOut, User, PlusCircle, LayoutDashboard, Search, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const { user, profile, signIn, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-bottom border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center">
              <span className="font-display text-2xl font-bold tracking-tight text-slate-900">
                Gemini<span className="text-blue-600">Blog</span>
              </span>
            </Link>
            
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/" className="text-slate-600 hover:text-slate-900 font-medium">Home</Link>
              <Link to="/?category=tech" className="text-slate-600 hover:text-slate-900 font-medium">Tech</Link>
              <Link to="/?category=lifestyle" className="text-slate-600 hover:text-slate-900 font-medium">Lifestyle</Link>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            {profile?.role === 'admin' || profile?.role === 'author' ? (
              <>
                <Link 
                  to="/dashboard" 
                  className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-medium px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <LayoutDashboard size={20} />
                  Dashboard
                </Link>
                <Link 
                  to="/editor" 
                  className="bg-blue-600 text-white flex items-center gap-2 px-4 py-2 rounded-full hover:bg-blue-700 transition-colors font-medium shadow-sm"
                >
                  <PlusCircle size={20} />
                  Write
                </Link>
              </>
            ) : null}

            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/profile" className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200">
                    <img src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} alt={user.displayName || ''} referrerPolicy="no-referrer" />
                  </div>
                </Link>
                <button onClick={handleLogout} className="text-slate-600 hover:text-slate-900 transition-colors p-2">
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <button 
                onClick={signIn} 
                className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2 rounded-full hover:bg-slate-800 transition-colors font-medium"
              >
                <LogIn size={20} />
                Sign In
              </button>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-900 p-2">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-4"
          >
            <Link to="/" className="block text-lg font-medium text-slate-900">Home</Link>
            <Link to="/?category=tech" className="block text-lg font-medium text-slate-900">Tech</Link>
            <Link to="/?category=lifestyle" className="block text-lg font-medium text-slate-900">Lifestyle</Link>
            <hr className="border-slate-100" />
            {profile?.role === 'admin' || profile?.role === 'author' ? (
              <>
                <Link to="/dashboard" className="block text-lg font-medium text-slate-900">Dashboard</Link>
                <Link to="/editor" className="flex items-center gap-2 bg-blue-600 text-white p-3 rounded-xl justify-center font-bold">
                  <PlusCircle size={20} /> Write Blog
                </Link>
              </>
            ) : null}
            {!user ? (
              <button onClick={signIn} className="flex items-center gap-2 bg-slate-900 text-white w-full p-3 rounded-xl justify-center font-bold">
                <LogIn size={20} /> Sign In
              </button>
            ) : (
              <>
                <Link to="/profile" className="block text-lg font-medium text-slate-900">Profile</Link>
                <button onClick={handleLogout} className="flex items-center gap-2 w-full text-red-600 font-bold p-3">
                  <LogOut size={20} /> Sign Out
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
