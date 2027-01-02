
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import {
  Dialog,
  DialogContent,
  Button,
  Box,
  Typography,
} from '@mui/material';

import LockClockOutlinedIcon from '@mui/icons-material/LockClockOutlined';

import { refreshAccessToken } from '../services/api';

const IDLE_TIMEOUT = 5 * 60 * 1000;
const REFRESH_INTERVAL = 60 * 1000;

const SessionExpiredModal = () => {
  const [open, setOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const sessionActiveRef = useRef(false);
  const lastActivityRef = useRef(0);
  const lastRefreshRef = useRef(0);

  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshPromiseRef = useRef<Promise<void> | null>(null);

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const expireSession = useCallback(() => {
    sessionActiveRef.current = false;
    clearIdleTimer();
    setOpen(true);
  }, [clearIdleTimer]);

  const scheduleIdleTimer = useCallback(() => {
    clearIdleTimer();

    const remainingTime = Math.max(
      0,
      IDLE_TIMEOUT - (Date.now() - lastActivityRef.current),
    );

    idleTimerRef.current = setTimeout(() => {
      const inactiveFor = Date.now() - lastActivityRef.current;

      if (inactiveFor >= IDLE_TIMEOUT) {
        expireSession();
      } else {
        scheduleIdleTimer();
      }
    }, remainingTime);
  }, [clearIdleTimer, expireSession]);

  const startSession = useCallback(() => {
    sessionActiveRef.current = true;
    lastActivityRef.current = Date.now();
    lastRefreshRef.current = Date.now();

    setOpen(false);
    scheduleIdleTimer();
  }, [scheduleIdleTimer]);

  const refreshSession = useCallback(async () => {
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    const request = refreshAccessToken()
      .then(() => {
        lastRefreshRef.current = Date.now();
      })
      .catch((error) => {
        if (error.response?.status === 401) {
          expireSession();
        }

        throw error;
      })
      .finally(() => {
        refreshPromiseRef.current = null;
      });

    refreshPromiseRef.current = request;

    return request;
  }, [expireSession]);

  const handleActivity = useCallback(() => {
    if (!sessionActiveRef.current || open) {
      return;
    }

    const now = Date.now();
    const inactiveFor = now - lastActivityRef.current;

    if (inactiveFor >= IDLE_TIMEOUT) {
      expireSession();
      return;
    }

    lastActivityRef.current = now;
    scheduleIdleTimer();

    if (now - lastRefreshRef.current >= REFRESH_INTERVAL) {
      void refreshSession().catch(() => {
        // Refresh failure is handled by the shared API service.
      });
    }
  }, [expireSession, open, refreshSession, scheduleIdleTimer]);

  useEffect(() => {
    const handleSessionStarted = () => {
      startSession();
    };

    const handleSessionExpired = () => {
      expireSession();
    };

    const handleSessionEnded = () => {
      sessionActiveRef.current = false;
      clearIdleTimer();
      setOpen(false);
    };

    window.addEventListener('app:session-started', handleSessionStarted);
    window.addEventListener('app:session-expired', handleSessionExpired);
    window.addEventListener('app:session-ended', handleSessionEnded);

    const activityEvents = [
      'pointerdown',
      'keydown',
      'touchstart',
      'scroll',
      'mousemove',
    ];

    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, handleActivity, {
        passive: true,
      });
    });

    return () => {
      window.removeEventListener('app:session-started', handleSessionStarted);
      window.removeEventListener('app:session-expired', handleSessionExpired);
      window.removeEventListener('app:session-ended', handleSessionEnded);

      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, handleActivity);
      });

      clearIdleTimer();
    };
  }, [
    clearIdleTimer,
    expireSession,
    handleActivity,
    startSession,
  ]);

  const handleConfirm = () => {
    sessionActiveRef.current = false;
    clearIdleTimer();
    setOpen(false);

    window.dispatchEvent(new Event('app:session-ended'));

    navigate('/login', {
      replace: true,
      state: {
        from: location.pathname,
      },
    });
  };

  return (
    <Dialog
      open={open}
      onClose={() => {
        // The user must confirm using the OK button.
      }}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 4,
            p: 2,
            textAlign: 'center',
          },
        },
      }}
    >
      <DialogContent>
        <Box
          sx={{
            width: 76,
            height: 76,
            borderRadius: '50%',
            backgroundColor: '#FFF0F5',
            color: '#C43D86',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <LockClockOutlinedIcon sx={{ fontSize: 42 }} />
        </Box>

        <Typography
          component="h2"
          sx={{
            fontSize: 23,
            fontWeight: 700,
            color: '#542044',
            mb: 1,
          }}
        >
          Session Expired
        </Typography>

        <Typography
          sx={{
            fontSize: 14,
            color: '#666',
            lineHeight: 1.7,
            mb: 3,
          }}
        >
          Your session has expired due to inactivity or for security
          reasons. Please log in again to continue.
        </Typography>

        <Button
          fullWidth
          variant="contained"
          onClick={handleConfirm}
          sx={{
            py: 1.3,
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 700,
            fontSize: 15,
            background:
              'linear-gradient(110deg, #70245c, #c43d86, #ed7186)',
            '&:hover': {
              background:
                'linear-gradient(110deg, #542044, #a52b70, #df647c)',
            },
          }}
        >
          OK
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default SessionExpiredModal;
