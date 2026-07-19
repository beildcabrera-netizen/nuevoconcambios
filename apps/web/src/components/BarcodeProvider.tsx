import { useEffect, useRef } from 'react'
import toast from 'react-hot-toast'
import { accessService } from '../services/api'

interface ScanResult {
  success: boolean
  type: string
  action: string
  name: string
  group?: string
  message: string
  sound: 'success' | 'error' | 'warning'
}

export default function BarcodeProvider() {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Mantener el foco en el input oculto
    const keepFocus = () => {
      if (inputRef.current) {
        inputRef.current.focus()
      }
    }

    // Enfocar al montar y después de cada click
    keepFocus()
    document.addEventListener('click', keepFocus)

    return () => {
      document.removeEventListener('click', keepFocus)
    }
  }, [])

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const barcode = e.currentTarget.value.trim()
      
      if (!barcode) return

      try {
        e.currentTarget.value = ''
        
        const result: ScanResult = await accessService.scan(barcode)
        
        // Mostrar toast según resultado
        if (result.success) {
          toast.success(
            <div className="flex items-center gap-2">
              <span className="font-bold">{result.name}</span>
              {result.group && <span>({result.group})</span>}
              <span className="text-sm opacity-80">{result.message}</span>
            </div>,
            {
              duration: 3000,
              className: 'toast-success',
            }
          )
          playSound('success')
        } else {
          toast.error(
            <div className="flex items-center gap-2">
              <span className="font-bold">{result.name || 'Usuario no encontrado'}</span>
              <span className="text-sm opacity-80">{result.message}</span>
            </div>,
            {
              duration: 4000,
              className: 'toast-error',
            }
          )
          playSound('error')
        }
      } catch (error) {
        toast.error('Error al procesar el código de barras', {
          duration: 3000,
          className: 'toast-error',
        })
        playSound('error')
      }

      // Limpiar input
      e.currentTarget.value = ''
    }
  }

  const playSound = (type: 'success' | 'error' | 'warning') => {
    const sounds = {
      success: '/sounds/success.mp3',
      error: '/sounds/error.mp3',
      warning: '/sounds/warning.mp3',
    }

    const audio = new Audio(sounds[type])
    audio.play().catch(() => {}) // Ignorar errores de reproducción
  }

  return (
    <input
      ref={inputRef}
      type="text"
      className="fixed top-0 left-0 opacity-0 pointer-events-none"
      onKeyDown={handleKeyDown}
      aria-label="Escáner de código de barras"
      autoComplete="off"
    />
  )
}
