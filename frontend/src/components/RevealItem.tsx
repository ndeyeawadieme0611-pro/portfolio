import { useEffect, useRef, useState, type ReactNode } from 'react'

const CASCADE_MS = 100

interface RevealProps {
  children: ReactNode
  /** Rang dans la cascade : chaque rang apparaît 100 ms après le précédent. */
  order?: number
  className?: string
  'data-step'?: number
}

/** Élément de liste qui apparaît en fondu quand il entre dans l'écran (styles .reveal, index.css). */
export function RevealItem({ children, order = 0, className = '', ...data }: RevealProps) {
  const ref = useRef<HTMLLIElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      setVisible(true)
      observer.disconnect() // une seule apparition : on arrête d'observer
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <li
      ref={ref}
      {...data}
      data-visible={visible}
      className={`reveal ${className}`}
      style={{ transitionDelay: `${order * CASCADE_MS}ms` }}
    >
      {children}
    </li>
  )
}
