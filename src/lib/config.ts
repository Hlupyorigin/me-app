export const useApiAuth = import.meta.env.VITE_USE_API === 'true'

export const apiBaseUrl = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '')
