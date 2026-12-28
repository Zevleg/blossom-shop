import axios from 'axios'

interface ProblemDetail {
  detail?: string
  errors?: Record<string, string>
}

/** Turns any thrown value into a message that is safe to show to the user. */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ProblemDetail>(error)) {
    if (!error.response) {
      return 'Cannot reach the server. Please check your connection and try again.'
    }
    const { detail, errors } = error.response.data ?? {}
    if (errors && Object.keys(errors).length > 0) {
      return Object.entries(errors)
        .map(([field, message]) => `${field}: ${message}`)
        .join('; ')
    }
    if (detail) {
      return detail
    }
    return `Request failed (${error.response.status})`
  }
  return error instanceof Error ? error.message : 'Something went wrong'
}
