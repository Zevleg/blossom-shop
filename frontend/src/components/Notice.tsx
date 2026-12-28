import { Alert, Snackbar } from '@mui/material'

interface NoticeProps {
  message: string | null
  severity?: 'success' | 'error'
  onClose: () => void
}

export function Notice({ message, severity = 'success', onClose }: NoticeProps) {
  return (
    <Snackbar open={message !== null} autoHideDuration={3500} onClose={onClose}>
      <Alert severity={severity} variant="filled" onClose={onClose}>
        {message}
      </Alert>
    </Snackbar>
  )
}
