export type AppStage = 'home' | 'auth' | 'loading' | 'granted'

export type AuthMode = 'sign-in' | 'sign-up'

export type AuthForm = {
  email: string
  password: string
  accessName: string
}
