import type { LifeAreaId } from '../types/lifeArea'

export type Locale = 'sk' | 'en'

export type AuthErrorCode =
  | 'fill_all_fields'
  | 'password_too_short'
  | 'email_exists'
  | 'enter_credentials'
  | 'no_account'
  | 'wrong_password'
  | 'network_error'

export type LifeAreaCopy = {
  label: string
  description: string
  tagline: string
}

export type Translations = {
  brand: {
    loadingSubtitle: string
    subtitle: string
  }
  home: {
    initialize: string
  }
  auth: {
    ariaLabel: string
    backToHome: string
    secureAccess: string
    welcomeBack: string
    createAccount: string
    signInDescription: string
    signUpDescription: string
    modeToggle: string
    signIn: string
    register: string
    email: string
    password: string
    accessName: string
    emailPlaceholder: string
    accessNamePlaceholder: string
    verifying: string
    enter: string
    createAccess: string
    errors: Record<AuthErrorCode, string>
    genericError: string
  }
  dashboard: {
    ariaLabel: string
    sessionActive: string
    logOut: string
    greetingMorning: string
    greetingAfternoon: string
    greetingEvening: string
    areaPrompt: string
    lifeAreas: string
    areasAvailable: string
    openWorkspace: string
    allAreas: string
    backToAreas: string
    tabBarLabel: string
    inputs: string
    outputs: string
    whatGoesIn: string
    whatComesOut: string
    inDevelopment: string
  }
  profile: {
    settings: string
    eyebrow: string
    close: string
    displayName: string
    displayNamePlaceholder: string
    geminiApiKey: string
    geminiApiKeyPlaceholder: string
    geminiHelpToggle: string
    geminiHelpIntro: string
    geminiHelpStep1: string
    geminiHelpStep2: string
    geminiHelpStep3: string
    geminiHelpLink: string
    cancel: string
    save: string
  }
  finance: {
    afterPayments: string
    aiEntry: string
    aiUnderstood: string
    balance: string
    cashflow: string
    categories: string
    confirm: string
    emptyState: string
    expenses: string
    income: string
    ledger: string
    openSettings: string
    parse: string
    parsing: string
    placeholder: string
    reject: string
    tellMe: string
    tellMeHint: string
    errors: {
      emptyText: string
      missingKey: string
      invalidKey: string
      keyPermission: string
      modelUnavailable: string
      noTransactions: string
      parseFailed: string
      quota: string
    }
  }
  tasks: {
    aiEntry: string
    aiUnderstood: string
    confirm: string
    done: string
    emptyState: string
    ledger: string
    noDueDate: string
    openSettings: string
    parse: string
    parsing: string
    pending: string
    placeholder: string
    reject: string
    tellMe: string
    tellMeHint: string
    total: string
    errors: {
      emptyText: string
      missingKey: string
      invalidKey: string
      keyPermission: string
      modelUnavailable: string
      noTasks: string
      parseFailed: string
      quota: string
    }
  }
  lifeAreas: Record<LifeAreaId, LifeAreaCopy>
  workspaceHints: Record<LifeAreaId, { input: string; output: string }>
  language: {
    switchLabel: string
    sk: string
    en: string
  }
}
