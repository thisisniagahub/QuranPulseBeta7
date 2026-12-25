import { useRef, useEffect } from 'react'

export function useAudioElement() {
  const currentAudioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    return () => {
      if (currentAudioRef.current) {
        currentAudioRef.current.pause()
        currentAudioRef.current = null
      }
    }
  }, [])

  const playAudio = async (url: string, onEnded?: () => void) => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause()
    }
    const audio = new Audio(url)
    currentAudioRef.current = audio

    audio.onended = () => {
      if (onEnded) onEnded()
      URL.revokeObjectURL(url)
    }
    
    await audio.play()
    return audio
  }

  const stopAudio = () => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause()
      currentAudioRef.current = null
    }
  }

  return { playAudio, stopAudio, currentAudioRef }
}
