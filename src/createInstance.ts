import { useSyncExternalStore } from 'react'

type Listener = () => void

type NestedKeyOf<ObjectType extends object> = {
  [Key in keyof ObjectType & (string | number)]: ObjectType[Key] extends string
    ? `${Key}`
    : ObjectType[Key] extends object
    ? `${Key}.${NestedKeyOf<ObjectType[Key]>}`
    : never
}[keyof ObjectType & (string | number)]

type TranslationObject = {
  [key: string]: string | TranslationObject
}

type Config<Language extends string, Translations extends TranslationObject> = {
  supportedLanguages: Readonly<Language[]>
  defaultLanguage: NoInfer<Language>
  translations: Record<Language, Translations>
}

export const createInstance = <
  const Language extends string,
  const Translations extends TranslationObject
>({
  supportedLanguages,
  defaultLanguage: currentLanguage,
  translations,
}: Config<Language, Translations>) => {
  const listeners = new Set<Listener>()

  const subscribe = (listener: Listener) => {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  }

  const setLanguage = (language: Language) => {
    if (supportedLanguages.includes(language) && language !== currentLanguage) {
      currentLanguage = language
      listeners.forEach(listener => listener())
    }
  }

  const getNestedValue = (obj: any, path: string): string | undefined => {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : undefined
    }, obj)
  }

  const t = (
    key: NestedKeyOf<Translations>,
    params?: Record<string, string | number | boolean>
  ): string => {
    const message = getNestedValue(translations[currentLanguage], key)
    if (!message || typeof message !== 'string') return key
    if (!params) return message
    return message.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return params.hasOwnProperty(key) ? String(params[key]) : match
    })
  }

  const useTranslation = () => {
    const language = useSyncExternalStore(subscribe, () => currentLanguage)
    return { supportedLanguages, language, setLanguage, t }
  }

  return { useTranslation }
}
