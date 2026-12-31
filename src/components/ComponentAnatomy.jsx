import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from '@phosphor-icons/react'
import { gsap } from 'gsap'

export default function ComponentAnatomy() {
  const [expanded, setExpanded] = useState(false)

  const rootRef = useRef(null)
  const timelineRef = useRef(null)
  const expandedRef = useRef(false)

  useEffect(() => {
    const root = rootRef.current

    if (!root || typeof window.matchMedia !== 'function') {
      return
    }

    const media = gsap.matchMedia()

    media.add(
      '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
      () => {
        const content = root.querySelector('[data-layer="content"]')
        const spacing = root.querySelector('[data-layer="spacing"]')
        const surface = root.querySelector('[data-layer="surface"]')

        const timeline = gsap.timeline({
          paused: true,
          defaults: {
            duration: 0.45,
            ease: 'power3.inOut',
          },
        })

        timeline
          .fromTo(content, { y: 0 }, { y: -54 }, 0)
          .fromTo(surface, { y: 0 }, { y: 54 }, 0)
          .fromTo(spacing, { scaleX: 1 }, { scaleX: 1.08 }, 0)

        timeline.progress(expandedRef.current ? 1 : 0)

        timelineRef.current = timeline

        return () => {
          timelineRef.current = null
        }
      },
      root,
    )

    return () => media.revert()
  }, [])

  function toggleAnatomy() {
    const next = !expanded

    expandedRef.current = next
    setExpanded(next)

    if (next) {
      timelineRef.current?.play()
    } else {
      timelineRef.current?.reverse()
    }
  }

  return (
    <div
      ref={rootRef}
      className="component-anatomy"
      data-expanded={expanded}
    >
      <div className="anatomy-visual" aria-hidden="true">
        <div
          className="anatomy-layer anatomy-surface"
          data-layer="surface"
        />

        <div
          className="anatomy-layer anatomy-spacing"
          data-layer="spacing"
        />

        <div
          className="anatomy-layer anatomy-content"
          data-layer="content"
        >
          Get started
          <ArrowRight size={15} />
        </div>
      </div>

      {expanded && (
        <ul className="anatomy-description">
          <li>
            <span>01</span>
            Content & icon
          </li>

          <li>
            <span>02</span>
            Horizontal padding · 16px
          </li>

          <li>
            <span>03</span>
            Surface & border
          </li>
        </ul>
      )}

      <button
        type="button"
        className="anatomy-toggle"
        aria-expanded={expanded}
        onClick={toggleAnatomy}
      >
        {expanded ? 'Reassemble' : 'Show anatomy'}
      </button>
    </div>
  )
}