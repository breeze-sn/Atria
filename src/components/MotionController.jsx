import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { gsap } from 'gsap'

export default function MotionController() {
  const location = useLocation()
  const action = useNavigationType()
  const previous = useRef(location)
  const positions = useRef(new Map())

  useLayoutEffect(() => {
    const original = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => { window.history.scrollRestoration = original }
  }, [])

  useLayoutEffect(() => {
    const from = previous.current
    previous.current = location
    const changed = from.pathname !== location.pathname
    const saved = action === 'POP' && positions.current.get(location.key)
    const anchor = location.hash && document.getElementById(location.hash.slice(1))
    const page = document.querySelector('.landing-page, .explore-content, .docs-page, .atria-builder')

    if (changed && page && document.activeElement === document.body) {
      page.tabIndex = -1
      page.focus({ preventScroll: true })
    }

    if (saved) {
      window.scrollTo(saved)
    } else if (anchor) {
      anchor.scrollIntoView({ behavior: 'instant' })
    } else if (changed && (window.scrollY || window.scrollX)) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }

    // Record before the next page can shrink the document and clamp scrollY.
    const remember = () => {
      positions.current.set(location.key, {
        top: window.scrollY, left: window.scrollX, behavior: 'instant',
      })
    }
    window.addEventListener('scroll', remember, { passive: true })

    let motion
    if (changed && page) {
      motion = gsap.matchMedia()
      motion.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(page, { opacity: 0.86, duration: 0.16, ease: 'power1.out', clearProps: 'opacity' })
      })
    }

    return () => {
      window.removeEventListener('scroll', remember)
      motion?.revert()
    }
  }, [location, action])

  return null
}
