import { useAuth } from '../hooks/useAuth';
import { LogIn } from 'lucide-react';
import { motion } from 'motion/react';
import { Navigate } from 'react-router-dom';

export default function Login() {
  const { user, signIn } = useAuth();

  if (user) return <Navigate to="/" />;

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white p-12 rounded-3xl shadow-xl shadow-slate-200 border border-slate-100 text-center"
      >
        <div className="mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white text-3xl font-bold">
            G
          </div>
          <h1 className="font-display text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-slate-500">Sign in with Google to start writing and engaging with our community.</p>
        </div>

        <button 
          onClick={signIn}
          className="w-full flex items-center justify-center gap-3 bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-all transform hover:scale-[1.02]"
        >
          <LogIn size={20} />
          Continue with Google
        </button>
        
        <p className="mt-8 text-xs text-slate-400">
          By signing in, you agree to our Terms of Service and Privacy Policy.
        </p>
      </motion.div>
    </div>
  );
}
