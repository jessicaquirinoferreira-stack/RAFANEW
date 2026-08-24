import React, { useState } from 'react';
import { loginAdmin } from '../../firebase/authService';
import { useToast } from '../../context/ToastContext';
import { RafaLogo } from '../common/RafaLogo';
import {
  X,
  Lock,
  Mail,
  KeyRound,
  ShieldCheck,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      showToast('Campos Obrigatórios', 'Insira seu e-mail e senha de administrador.', 'error');
      return;
    }

    setIsLoading(true);

    try {
      const res = await loginAdmin(email, password);
      if (res.success) {
        showToast('Acesso Autorizado', 'Bem-vindo ao Painel da Rafa Drops!', 'success');
        onSuccess();
        onClose();
      } else {
        showToast('Falha na autenticação', res.error || 'Credenciais inválidas.', 'error');
      }
    } catch (err: any) {
      showToast('Erro de login', err.message || 'Falha ao autenticar.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md bg-[#141414] border border-[#D4AF37]/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-[#E5E5E5]"
        >
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-[#737373] hover:text-white rounded-full bg-[#0B0B0B] border border-[#262626] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Logo & Header */}
          <div className="text-center space-y-3 mb-6">
            <div className="flex justify-center">
              <RafaLogo size="md" showText={false} />
            </div>
            <div>
              <h3 className="text-lg font-black uppercase tracking-wider text-white">
                Área Administrativa
              </h3>
              <p className="text-xs text-[#A3A3A3] mt-0.5">
                Acesso restrito para gestão da Rafa Drops
              </p>
            </div>
          </div>

          {/* Form with empty clean inputs (no exposed passwords/emails) */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1.5">
                E-mail Administrativo
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="seu-email@admin.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl pl-10 pr-3 py-3 text-xs text-white focus:outline-none focus:border-[#D4AF37] placeholder-gray-600"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1.5">
                Senha
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl pl-10 pr-12 py-3 text-xs text-white focus:outline-none focus:border-[#D4AF37] placeholder-gray-600 font-mono"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] text-[#737373] hover:text-white font-semibold"
                >
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F0D77B] to-[#C9A227] text-black font-black text-xs tracking-[0.2em] uppercase gold-glow-button flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-4"
              id="btn-admin-login-submit"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-black" />
                  <span>AUTENTICANDO...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-black" />
                  <span>ENTRAR NO PAINEL</span>
                </>
              )}
            </button>
          </form>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};

