import { act, render, renderHook, screen } from '@testing-library/react'
import { createInstance } from '../src/createInstance'

describe('createInstance', () => {
  const createMockInstance = () =>
    createInstance({
      supportedLanguages: ['en', 'tr'],
      defaultLanguage: 'en',
      translations: {
        en: {
          greeting: 'Hello',
          greetingWithName: 'Hello, {{name}}!',
          welcomeWithDetails: 'Welcome, {{name}}! You have {{count}} messages.',
        },
        tr: {
          greeting: 'Merhaba',
          greetingWithName: 'Merhaba, {{name}}!',
          welcomeWithDetails: 'Hoşgeldiniz, {{name}}! {{count}} mesajınız var.',
        },
      },
    })

  describe('useTranslation hook', () => {
    it('should return the correct initial values', () => {
      const { useTranslation } = createMockInstance()
      const { result } = renderHook(() => useTranslation())
      expect(result.current.supportedLanguages).toEqual(['en', 'tr'])
      expect(result.current.language).toBe('en')
      expect(typeof result.current.setLanguage).toBe('function')
      expect(typeof result.current.t).toBe('function')
    })

    it('should translate keys correctly with default language', () => {
      const { useTranslation } = createMockInstance()
      const { result } = renderHook(() => useTranslation())
      expect(result.current.t('greeting')).toBe('Hello')
    })

    it('should change language and update translations', () => {
      const { useTranslation } = createMockInstance()
      const { result } = renderHook(() => useTranslation())
      expect(result.current.language).toBe('en')
      expect(result.current.t('greeting')).toBe('Hello')
      act(() => {
        result.current.setLanguage('tr')
      })
      expect(result.current.language).toBe('tr')
      expect(result.current.t('greeting')).toBe('Merhaba')
    })
  })

  describe('parameter interpolation', () => {
    it('should interpolate a single parameter', () => {
      const { useTranslation } = createMockInstance()
      const { result } = renderHook(() => useTranslation())
      expect(result.current.t('greetingWithName', { name: 'John' })).toBe(
        'Hello, John!'
      )
    })

    it('should interpolate multiple parameters', () => {
      const { useTranslation } = createMockInstance()
      const { result } = renderHook(() => useTranslation())
      expect(
        result.current.t('welcomeWithDetails', { name: 'Alice', count: 5 })
      ).toBe('Welcome, Alice! You have 5 messages.')
    })

    it('should handle missing parameters gracefully', () => {
      const { useTranslation } = createMockInstance()
      const { result } = renderHook(() => useTranslation())
      expect(result.current.t('greetingWithName', {})).toBe('Hello, {{name}}!')
      expect(result.current.t('welcomeWithDetails', { name: 'Bob' })).toBe(
        'Welcome, Bob! You have {{count}} messages.'
      )
    })
  })

  describe('nested translations', () => {
    const createNestedInstance = () =>
      createInstance({
        supportedLanguages: ['en', 'tr'],
        defaultLanguage: 'en',
        translations: {
          en: {
            flat: 'Flat',
            nested: { key: 'Nested {{param}}' },
          },
          tr: {
            flat: 'Düz',
            nested: { key: 'İç içe {{param}}' },
          },
        },
      })

    it('should handle nested keys', () => {
      const { useTranslation } = createNestedInstance()
      const { result } = renderHook(() => useTranslation())

      expect(result.current.t('flat')).toBe('Flat')
      expect(result.current.t('nested.key', { param: 'test' })).toBe(
        'Nested test'
      )

      act(() => result.current.setLanguage('tr'))
      expect(result.current.t('nested.key', { param: 'test' })).toBe(
        'İç içe test'
      )

      // @ts-expect-error - object keys not allowed
      result.current.t('nested')
    })
  })

  describe('edge cases', () => {
    const createEmptyInstance = () =>
      createInstance({
        supportedLanguages: ['en'],
        defaultLanguage: 'en',
        translations: {
          en: {},
        },
      })

    it('should handle empty translations gracefully', () => {
      const { useTranslation } = createEmptyInstance()
      const { result } = renderHook(() => useTranslation())
      expect(result.current.language).toBe('en')
      // @ts-expect-error testing nonexistent key
      expect(result.current.t('nonexistent')).toBe('nonexistent')
    })
  })
})
