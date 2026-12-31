'use client'

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { SECTIONS, sectionIndex } from '@/content/sections'
import { SERVICES } from '@/content/services'
import { WEBSITE_STEPS } from '@/content/website'
import type { World } from '@/features/world/createWorld'
import { measureScroll } from '@/features/world/scrollProgress'
import { drawPixelIcon } from '@/lib/pixelIcon'

const STACKED_LAYOUT = '(max-width: 760px), (max-width: 1000px) and (orientation: portrait)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const SERVICE_ROTATION_MS = 3600

interface WorldState {
  isMoving: boolean
  toggleMotion: () => void
  activeSection: number
  finishedSteps: number
  selectedService: number
  pickService: (index: number) => void
  placedBlocks: number
}

const WorldContext = createContext<WorldState | null>(null)

export function useWorld() {
  const state = use(WorldContext)
  if (!state) throw new Error('useWorld must be used inside WorldProvider')
  return state
}

function subscribeToReducedMotion(onChange: () => void) {
  const query = matchMedia(REDUCED_MOTION)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const prefersReducedMotion = () => matchMedia(REDUCED_MOTION).matches

function readScroll() {
  const bounds = SECTIONS.map(({ id }) => document.getElementById(id)!.getBoundingClientRect())
  return measureScroll(bounds, sectionIndex('web'), innerHeight)
}

export function WorldProvider({ children }: { children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [world, setWorld] = useState<World | null>(null)
  const [motionChoice, setMotionChoice] = useState<boolean | null>(null)
  const [activeSection, setActiveSection] = useState(0)
  const [finishedSteps, setFinishedSteps] = useState(0)
  const [selectedService, setSelectedService] = useState(0)
  const [hasPickedService, setHasPickedService] = useState(false)
  const [placedBlocks, setPlacedBlocks] = useState(0)
  const isMotionReduced = useSyncExternalStore(subscribeToReducedMotion, prefersReducedMotion, () => false)
  const isMoving = motionChoice ?? !isMotionReduced

  const pickService = useCallback((index: number) => {
    setHasPickedService(true)
    setSelectedService(index)
  }, [])

  useEffect(() => {
    let isCancelled = false
    let created: World | undefined
    import('@/features/world/createWorld')
      .then(({ createWorld }) => {
        if (isCancelled || !canvasRef.current) return
        created = createWorld({
          canvas: canvasRef.current,
          serviceIcons: SERVICES.map(({ icon, color }) => drawPixelIcon(icon, color)),
          stackedLayoutQuery: STACKED_LAYOUT,
          onServicePick: pickService,
          onBlockCountChange: setPlacedBlocks,
        })
        setWorld(created)
      })
      .catch((error: unknown) => console.warn('無法建立 3D 場景，改為只顯示內容', error))
    return () => {
      isCancelled = true
      created?.dispose()
    }
  }, [pickService])

  useEffect(() => {
    const update = () => {
      const { view, website } = readScroll()
      world?.setScroll(view, website)
      setActiveSection(Math.round(view))
      setFinishedSteps(WEBSITE_STEPS.filter(({ startsAt }) => website > startsAt).length)
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [world])

  useEffect(() => world?.setMoving(isMoving), [world, isMoving])
  useEffect(() => world?.setSelectedService(selectedService), [world, selectedService])

  const isRotatingServices = isMoving && !hasPickedService && activeSection === sectionIndex('ads')
  useEffect(() => {
    if (!isRotatingServices) return
    const showNext = () => setSelectedService((index) => (index + 1) % SERVICES.length)
    const timer = setInterval(showNext, SERVICE_ROTATION_MS)
    return () => clearInterval(timer)
  }, [isRotatingServices])

  const state = useMemo(
    () => ({
      isMoving,
      toggleMotion: () => setMotionChoice(!isMoving),
      activeSection,
      finishedSteps,
      selectedService,
      pickService,
      placedBlocks,
    }),
    [isMoving, activeSection, finishedSteps, selectedService, pickService, placedBlocks],
  )

  return (
    <WorldContext value={state}>
      <canvas ref={canvasRef} className="world" aria-hidden="true" />
      {children}
    </WorldContext>
  )
}
