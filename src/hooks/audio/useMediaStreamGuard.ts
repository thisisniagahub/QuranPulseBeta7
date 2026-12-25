import { useRef, useEffect } from 'react'

export function useMediaStreamGuard() {
  const streamRef = useRef<MediaStream | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  
  const stopTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
    mediaRecorderRef.current = null
  }

  useEffect(() => {
    return () => {
      stopTracks()
    }
  }, [])

  return { streamRef, mediaRecorderRef, stopTracks }
}
