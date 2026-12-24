import { useLocation } from 'react-router-dom'

// Motion is intentionally paused while the next interaction direction is
// being designed. Keep this route-aware component mounted so a new GSAP
// system can be introduced without changing the application shell.
export default function MotionController() {
  useLocation()
  return null
}
