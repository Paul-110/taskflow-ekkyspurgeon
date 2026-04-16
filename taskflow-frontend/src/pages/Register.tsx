import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/authService';
import { GoogleLogin } from '@react-oauth/google';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import PageTransition from '@/components/layout/PageTransition';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authService.register(name, email, password);
      setAuth(res.user, res.token);
      toast.success('Account created');
      navigate('/projects', { replace: true });
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosErr = err as { response?: { status?: number } };
        if (axiosErr.response?.status === 409) {
          setError('An account with this email already exists.');
        } else {
          setError('Registration failed. Please try again.');
        }
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: { credential?: string }) => {
    if (!credentialResponse.credential) return;
    setError('');
    setLoading(true);
    try {
      const res = await authService.googleLogin(credentialResponse.credential);
      setAuth(res.user, res.token);
      toast.success('Account created');
      navigate('/projects', { replace: true });
    } catch {
      setError('Google sign-up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const registerContent = (
    <PageTransition>
      <div className="min-h-screen flex bg-tf-black">
        <div className="hidden md:flex flex-col justify-center flex-1 px-16 lg:px-24">
          <div className="max-w-lg">
            <h1 className="font-display text-[80px] leading-[0.95] tracking-[-3px]">
              <span className="italic text-tf-white">A Life</span><br />
              <span className="font-bold" style={{ color: 'transparent', WebkitTextStroke: '1px hsl(38, 46%, 61%)' }}>Extraordinary</span><br />
              <span className="italic text-tf-white">Organised.</span>
            </h1>
            <div className="w-full h-px bg-tf-black-border mt-12 mb-6" />
            <p className="text-body text-tf-white-muted">Task management for people with taste.</p>
          </div>
        </div>

        <div className="w-full md:w-[480px] lg:w-[520px] bg-tf-black-soft border-l border-tf-black-border flex flex-col justify-center px-10 md:px-14">
          <div className="md:hidden mb-16">
            <span className="font-display text-[48px] italic text-tf-white">TASKFLOW</span>
          </div>

          <h2 className="text-label tracking-[4px] text-tf-white-muted mb-12">CREATE ACCOUNT</h2>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <label className="text-label text-tf-white-muted text-[10px] mb-2 block">FULL NAME</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                className="w-full bg-transparent border-0 border-b border-tf-black-border focus:border-tf-accent text-tf-white text-[15px] py-4 px-0 transition-colors duration-200 placeholder:text-[#3A3A3A] outline-none"
                placeholder="Your full name" required />
            </div>
            <div>
              <label className="text-label text-tf-white-muted text-[10px] mb-2 block">EMAIL</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent border-0 border-b border-tf-black-border focus:border-tf-accent text-tf-white text-[15px] py-4 px-0 transition-colors duration-200 placeholder:text-[#3A3A3A] outline-none"
                placeholder="you@example.com" required />
            </div>
            <div>
              <label className="text-label text-tf-white-muted text-[10px] mb-2 block">PASSWORD</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent border-0 border-b border-tf-black-border focus:border-tf-accent text-tf-white text-[15px] py-4 px-0 transition-colors duration-200 placeholder:text-[#3A3A3A] outline-none"
                placeholder="••••••••" required />
            </div>

            {error && (
              <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="text-tf-danger text-[12px] overflow-hidden">
                {error}
              </motion.p>
            )}

            <button type="submit" disabled={loading}
              className="w-full h-[52px] bg-transparent border border-tf-white text-tf-white text-[12px] font-medium tracking-[3px] uppercase hover:border-tf-accent hover:text-tf-accent transition-colors duration-200 cursor-pointer disabled:opacity-40 mt-4">
              {loading ? 'CREATING...' : 'CREATE ACCOUNT'}
            </button>
          </form>

          {/* Google Sign Up */}
          {GOOGLE_CLIENT_ID && (
            <div className="mt-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="flex-1 h-px bg-tf-black-border" />
                <span className="text-[10px] text-tf-white-muted tracking-[2px] uppercase">or</span>
                <div className="flex-1 h-px bg-tf-black-border" />
              </div>
              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError('Google sign-up failed')}
                  theme="filled_black"
                  shape="rectangular"
                  text="signup_with"
                  width="320"
                />
              </div>
            </div>
          )}

          <p className="text-[12px] text-tf-white-muted mt-8">
            Already have an account?{' '}
            <Link to="/login" className="gold-underline text-tf-white">Sign in</Link>
          </p>
        </div>
      </div>
    </PageTransition>
  );
  return registerContent;
}
