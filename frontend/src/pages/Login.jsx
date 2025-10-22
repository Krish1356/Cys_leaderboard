import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../utils/AuthContext';
import { useNavigate } from 'react-router-dom';

function ShieldLockIcon({ className = '' }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2l7 3v6c0 5-3.5 9-7 11-3.5-2-7-6-7-11V5l7-3z" />
      <path d="M9.5 11.5a2.5 2.5 0 115 0v2h-5v-2z" />
    </svg>
  );
}

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const cardRef = useRef(null);

  // Matrix rain background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationFrame = 0;
    let width = 0;
    let height = 0;
    let columns = 0;
    let drops = [];

    const characters = '0123456789ABCDEF¥$#@∑∆Ωå≈≡⌁⌘';
    const fontSize = 14; // logical pixels (will be scaled by DPR)

    const resize = () => {
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      columns = Math.ceil(width / fontSize);
      drops = new Array(columns).fill(0);
      ctx.font = `${fontSize}px 'Share Tech Mono', monospace`;
    };

    const step = () => {
      // fade the canvas slightly to create trail
      ctx.fillStyle = 'rgba(10, 10, 35, 0.15)';
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < columns; i++) {
        const x = i * fontSize;
        const y = drops[i] * fontSize;
        const char = characters[Math.floor(Math.random() * characters.length)];
        ctx.fillStyle = 'rgba(18,255,247,0.85)';
        ctx.fillText(char, x, y);

        // reset with randomness to vary streams
        if (y > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
      animationFrame = requestAnimationFrame(step);
    };

    resize();
    step();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Card tilt interaction
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handleMove = (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width; // 0..1
      const py = (e.clientY - rect.top) / rect.height; // 0..1
      const tiltX = (0.5 - py) * 8; // deg
      const tiltY = (px - 0.5) * 10; // deg
      card.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    };
    const handleLeave = () => {
      card.style.transform = 'rotateX(0deg) rotateY(0deg)';
    };
    card.addEventListener('mousemove', handleMove);
    card.addEventListener('mouseleave', handleLeave);
    return () => {
      card.removeEventListener('mousemove', handleMove);
      card.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await login(username, password);
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="relative min-h-screen bg-cy-grid scanlines overflow-hidden font-cyber">
      {/* Matrix rain background */}
      <canvas ref={canvasRef} className="matrix-canvas" aria-hidden="true" />

      {/* Glow orbs */}
      <div className="glow-orb glow-orb--cyan -top-24 -left-20" />
      <div className="glow-orb glow-orb--blue bottom-[-80px] right-[-60px]" />

      {/* Content */}
      <div className="relative z-10 flex items-center justify-center px-4 py-20">
        <div className="w-full max-w-md" style={{ perspective: '1000px' }}>
          <div ref={cardRef} className="tilt-card glass-neon rounded-xl p-8 shadow-xl">
            <div className="tilt-layer">
              <div className="flex items-center justify-center mb-6">
                <ShieldLockIcon className="h-12 w-12 text-cyscom drop-shadow" />
              </div>
              <h1
                className="text-center text-3xl md:text-4xl font-bold neon-text glitch mb-2"
                data-text="CYSCOM LOGIN"
              >
                CYSCOM LOGIN
              </h1>
              <p className="text-center text-sm text-cyscom/80 mb-8">
                VIT Chennai — The best cybersecurity club
              </p>
            </div>

            {error && (
              <div className="mb-4 text-center text-red-400">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-widest text-cyscom/70 mb-2">
                  Username
                </label>
                <input
                  className="cy-input w-full rounded-md px-3 py-2"
                  type="text"
                  placeholder="e.g. lead"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest text-cyscom/70 mb-2">
                  Password
                </label>
                <input
                  className="cy-input w-full rounded-md px-3 py-2"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>

              <button
                className="cy-button w-full rounded-md py-2 font-bold"
                type="submit"
              >
                Authenticate
              </button>
            </form>

            <div className="mt-6 text-center text-xs text-cyscom/60">
              Tip: use <span className="text-cyscom/90">lead / cyscom</span> for lead access
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
