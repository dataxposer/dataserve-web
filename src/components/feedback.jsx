import { useCallback, useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Snackbar, TextField, Typography } from '@mui/material';
import { ToastContext } from '../app/contexts';

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const show = useCallback((message, severity = 'success') => setToast({ message, severity, key: Date.now() }), []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <Snackbar key={toast?.key} open={!!toast} autoHideDuration={3500} onClose={(_, reason) => reason !== 'clickaway' && setToast(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        {toast ? (
          <Alert severity={toast.severity} variant="filled" onClose={() => setToast(null)} sx={{ minWidth: 280 }}>
            {toast.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </ToastContext.Provider>
  );
}

/**
 * Confirmation for destructive actions. Pass `confirmText` to require the user to type it.
 */
export function ConfirmDialog({ open, title, children, confirmLabel = 'Confirm', danger = true, confirmText, loading, error, onConfirm, onClose }) {
  const [typed, setTyped] = useState('');
  const blocked = confirmText && typed !== confirmText;
  const close = () => {
    setTyped('');
    onClose();
  };
  return (
    <Dialog open={open} onClose={loading ? undefined : close} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" component="div">{children}</Typography>
        {confirmText && (
          <TextField
            sx={{ mt: 2 }}
            autoFocus
            label={`Type "${confirmText}" to confirm`}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
          />
        )}
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error.message}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={close} disabled={loading} color="inherit">Cancel</Button>
        <Button variant="contained" color={danger ? 'error' : 'primary'} disabled={blocked || loading} onClick={onConfirm}>
          {loading ? 'Working…' : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
