import { useState } from 'react';
import { Box, Typography, TextField, Button, InputAdornment, IconButton, Alert } from '@mui/material';
import { MdPerson, MdLock, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { motion } from 'framer-motion';

const CREDENTIALS = { username: 'admin', password: 'Astrikos2026' };

interface Props {
  onLogin: () => void;
}

export default function LoginPage({ onLogin }: Props) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Astrikos2026');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      if (username === CREDENTIALS.username && password === CREDENTIALS.password) {
        onLogin();
      } else {
        setError('Invalid username or password.');
        setLoading(false);
      }
    }, 700);
  };

  return (
    <Box
      sx={{
        height: '100vh',
        width: '100vw',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* ── Full-screen background ─────────────────────────── */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'url(/astrikos_login_page\\ 1.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          filter: 'brightness(0.55)',
          zIndex: 0,
        }}
      />

      {/* ── Gradient overlay ───────────────────────────────── */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(135deg, rgba(0,20,40,0.7) 0%, rgba(0,10,25,0.85) 100%)',
          zIndex: 1,
        }}
      />

      {/* ── Scan-line texture ──────────────────────────────── */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          opacity: 0.03,
          backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,255,255,0.4) 2px,rgba(255,255,255,0.4) 3px)',
          zIndex: 2,
          pointerEvents: 'none',
        }}
      />

      {/* ── Login card ─────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 420, padding: '0 16px' }}
      >
        <Box
          sx={{
            bgcolor: 'rgba(6, 14, 28, 0.82)',
            backdropFilter: 'blur(22px)',
            border: '1px solid rgba(0, 168, 107, 0.25)',
            borderRadius: '20px',
            boxShadow: '0 0 60px rgba(0,168,107,0.12), 0 30px 80px rgba(0,0,0,0.6)',
            p: { xs: 3, sm: 4 },
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Card top glow */}
          <Box sx={{
            position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
            width: 200, height: 2,
            background: 'linear-gradient(90deg, transparent, #00A86B, transparent)',
          }} />

          {/* ── Header ───────────────────────────────────────── */}
          <Box sx={{ textAlign: 'center', mb: 3.5 }}>
            {/* CR badge */}
            <Box sx={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 52, height: 52, borderRadius: '14px', mb: 2,
              background: 'linear-gradient(135deg, #00A86B 0%, #003B8E 100%)',
              boxShadow: '0 0 24px rgba(0,168,107,0.45)',
            }}>
              <Typography sx={{ color: '#fff', fontWeight: 900, fontSize: 16, letterSpacing: 1 }}>CR</Typography>
            </Box>

            <Typography sx={{
              fontSize: 20, fontWeight: 800, color: '#F0F4FF',
              letterSpacing: 0.5, lineHeight: 1.2, mb: 0.5,
            }}>
              Smart Tourism
            </Typography>
            <Typography sx={{
              fontSize: 11.5, fontWeight: 500, color: 'rgba(255,255,255,0.45)',
              textTransform: 'uppercase', letterSpacing: 2,
            }}>
              Command Center · Costa Rica
            </Typography>

            {/* Divider */}
            <Box sx={{
              mt: 2, height: '1px',
              background: 'linear-gradient(90deg, transparent, rgba(0,168,107,0.3), transparent)',
            }} />
          </Box>

          {/* ── Form ─────────────────────────────────────────── */}
          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              placeholder="Username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoComplete="username"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <MdPerson size={18} color="#00A86B" />
                    </InputAdornment>
                  ),
                },
              }}
              sx={fieldSx}
            />

            <TextField
              fullWidth
              placeholder="Password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <MdLock size={18} color="#00A86B" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setShowPass(v => !v)} sx={{ color: 'rgba(255,255,255,0.35)', p: 0.5 }}>
                        {showPass ? <MdVisibilityOff size={16} /> : <MdVisibility size={16} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
              sx={fieldSx}
            />

            {error && (
              <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
                <Alert
                  severity="error"
                  sx={{
                    bgcolor: 'rgba(239,68,68,0.1)', color: '#FCA5A5',
                    border: '1px solid rgba(239,68,68,0.25)', borderRadius: 2,
                    fontSize: 12, py: 0.5,
                    '& .MuiAlert-icon': { color: '#EF4444' },
                  }}
                >
                  {error}
                </Alert>
              </motion.div>
            )}

            <Button
              type="submit"
              fullWidth
              disabled={loading || !username || !password}
              sx={{
                mt: 0.5, py: 1.35, borderRadius: 2.5, fontWeight: 800,
                fontSize: 13, letterSpacing: 1.2, textTransform: 'uppercase',
                background: loading
                  ? 'rgba(0,168,107,0.35)'
                  : 'linear-gradient(135deg, #00A86B 0%, #00855A 100%)',
                color: '#fff',
                boxShadow: loading ? 'none' : '0 4px 20px rgba(0,168,107,0.35)',
                transition: 'all 0.2s',
                '&:hover': {
                  background: 'linear-gradient(135deg, #00C97C 0%, #009966 100%)',
                  boxShadow: '0 6px 24px rgba(0,168,107,0.5)',
                },
                '&:disabled': { color: 'rgba(255,255,255,0.4)' },
              }}
            >
              {loading ? 'Authenticating…' : 'Access System'}
            </Button>
          </Box>

          {/* ── Powered by Astrikos ──────────────────────────── */}
          <Box sx={{
            mt: 3.5, pt: 2.5,
            borderTop: '1px solid rgba(255,255,255,0.07)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75,
          }}>
            <Typography sx={{ fontSize: 9, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: 2 }}>
              Powered by
            </Typography>
            <Box
              component="img"
              src="/Astrikos Logo Transparent perfect 1.png"
              alt="Astrikos"
              sx={{ height: 28, opacity: 0.75, filter: 'brightness(1.1)', userSelect: 'none' }}
            />
          </Box>
        </Box>

        {/* ── Bottom version tag ─────────────────────────────── */}
        <Typography sx={{
          textAlign: 'center', mt: 2, fontSize: 10,
          color: 'rgba(255,255,255,0.2)', letterSpacing: 1,
        }}>
          v2026.1 · RESTRICTED ACCESS
        </Typography>
      </motion.div>
    </Box>
  );
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'rgba(255,255,255,0.04)',
    borderRadius: 2,
    fontSize: 13,
    color: '#E5E7EB',
    '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
    '&:hover fieldset': { borderColor: 'rgba(0,168,107,0.4)' },
    '&.Mui-focused fieldset': { borderColor: '#00A86B', borderWidth: 1.5 },
  },
  '& input': { py: 1.35, px: 1.5 },
  '& input::placeholder': { color: 'rgba(255,255,255,0.3)', opacity: 1 },
};
