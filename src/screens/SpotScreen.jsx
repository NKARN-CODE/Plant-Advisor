import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CaretLeft,
  Check,
  X,
  Info,
  MapPin,
  Target,
  Warning,
} from 'phosphor-react'
import { SPOT_WIDTHS } from '../match'

const SPOT_COLORS = [
  'rgba(0, 255, 136, 1)',    // Emerald green
  'rgba(0, 212, 126, 1)',    // Slightly darker
  'rgba(127, 255, 204, 1)',  // Mint
]

function SpotMarker({ spot, index, selected, onClick, onRemove }) {
  const color = SPOT_COLORS[index % SPOT_COLORS.length]

  return (
    <motion.button
      onClick={onClick}
      className={`spot-marker ${selected ? 'spot-marker-selected' : ''}`}
      style={{
        left: `calc(${spot.x}% - 20px)`,
        top: `calc(${spot.y}% - 20px)`,
        borderColor: color,
        '--spot-color': color,
      }}
      whileHover={{ scale: selected ? 1.1 : 1.15 }}
      whileTap={{ scale: 0.9 }}
      aria-label={`Spot ${index + 1}: ${spot.note}`}
      aria-pressed={selected}
    >
      <span className="spot-marker-number" style={{ color: 'white' }}>
        {index + 1}
      </span>
      <AnimatePresence>
        {selected && (
          <motion.button
            onClick={(e) => { e.stopPropagation(); onRemove(index); }}
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-forest-600 hover:bg-white transition-all"
            aria-label={`Remove spot ${index + 1}`}
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 90 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <X size={14} weight="bold" />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.button>
  )
}

function HazardNote({ hazards }) {
  if (!hazards) return null

  return (
    <motion.div
      className="warning-banner fixed bottom-4 left-4 right-4 max-w-md mx-auto z-20 animate-slide-up"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-start gap-3">
        <Warning size={20} className="flex-shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" weight="bold" />
        <div className="flex-1 text-body-sm text-amber-800 dark:text-amber-200">
          <strong className="block mb-1">AI noted</strong>
          {hazards}
        </div>
      </div>
    </motion.div>
  )
}

function AddSpotButton({ onClick, disabled }) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className="btn-glow fixed bottom-4 left-1/2 -translate-x-1/2 z-20 px-6 py-3"
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      animate={{ boxShadow: disabled ? 'none' : '0 0 30px rgba(0, 255, 136, 0.4)' }}
    >
      <Target size={18} weight="bold" />
      <span className="hidden sm:inline">Tap photo to add spot</span>
    </motion.button>
  )
}

function BackButton({ onClick }) {
  return (
    <motion.button
      onClick={onClick}
      className="btn-secondary fixed top-4 left-4 z-20"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <CaretLeft size={18} weight="bold" />
      <span className="hidden sm:inline">Back</span>
    </motion.button>
  )
}

function NextButton({ onClick, disabled, selectedSpot }) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled || !selectedSpot}
      className="btn-glow fixed bottom-4 right-4 z-20 px-6 py-3"
      whileHover={{ scale: (disabled || !selectedSpot) ? 1 : 1.02 }}
      whileTap={{ scale: (disabled || !selectedSpot) ? 1 : 0.98 }}
      animate={{ boxShadow: (disabled || !selectedSpot) ? 'none' : '0 0 30px rgba(0, 255, 136, 0.4)' }}
    >
      <span className="hidden sm:inline">Continue</span>
      <Check size={18} weight="bold" />
    </motion.button>
  )
}

function SpotInfoPanel({ spot, index, selected, onSelect }) {
  return (
    <motion.div
      className="fixed bottom-20 left-4 right-4 max-w-md mx-auto z-10"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
    >
      <motion.div
        className={`surface p-4 rounded-xl ${selected ? 'border-forest-500 shadow-glow-sm' : ''}`}
        style={{ borderLeft: `4px solid ${SPOT_COLORS[index % SPOT_COLORS.length]}` }}
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-heading-sm"
            style={{ backgroundColor: SPOT_COLORS[index % SPOT_COLORS.length] }}
          >
            {index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-heading-sm text-[var(--color-text)]">Suggested spot {index + 1}</h4>
            <p className="text-body-sm text-[var(--color-text-muted)] mt-1">{spot.note}</p>
          </div>
          <motion.button
            onClick={() => onSelect(index)}
            className={`btn flex-shrink-0 ${selected ? 'btn-primary' : 'btn-secondary'}`}
            whileTap={{ scale: 0.95 }}
          >
            {selected ? (
              <>
                <Check size={16} weight="bold" />
                <span>Selected</span>
              </>
            ) : (
              <span>Choose this</span>
            )}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function SpotScreen({
  photo,
  spots,
  hazards,
  selectedSpotIndex,
  onSpotSelect,
  onSpotAdd,
  onSpotRemove,
  onBack,
  onNext,
  analyzing,
}) {
  const imgRef = useRef(null)
  const [clickCoords, setClickCoords] = useState(null)

  const handleImageClick = (e) => {
    if (analyzing) return
    const rect = imgRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setClickCoords({ x, y })
    onSpotAdd(x, y)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') onBack()
    if (e.key === 'Enter' && selectedSpotIndex !== null) onNext()
  }

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onBack, onNext, selectedSpotIndex])

  return (
    <motion.div
      className="min-h-screen relative bg-aurora"
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.06 } }
      }}
    >
      {/* Background glow */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <motion.div
          className="absolute top-[-100px] right-[-100px] w-96 h-96 rounded-full bg-forest-300/20 blur-3xl"
          animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* Photo with spots */}
      <div className="relative w-full h-screen flex items-center justify-center p-4">
        <motion.div
          className="relative max-w-4xl w-full rounded-2xl overflow-hidden shadow-[0_0_80px_rgba(0,255,136,0.15),0_16px_48px_rgba(0,0,0,0.15)]"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 20, stiffness: 200 }}
        >
          <img
            ref={imgRef}
            src={photo}
            alt="Street photo with suggested planting spots"
            className="w-full h-auto block"
            onClick={handleImageClick}
            style={{ cursor: 'crosshair' }}
          />

          {/* Spot markers */}
          <AnimatePresence>
            {spots.map((spot, index) => (
              <SpotMarker
                key={`spot-${index}`}
                spot={spot}
                index={index}
                selected={selectedSpotIndex === index}
                onClick={() => onSpotSelect(index)}
                onRemove={onSpotRemove}
              />
            ))}
          </AnimatePresence>

          {/* Click-to-add indicator */}
          <AnimatePresence>
            {clickCoords && (
              <motion.div
                className="spot-marker"
                style={{
                  left: `calc(${clickCoords.x}% - 20px)`,
                  top: `calc(${clickCoords.y}% - 20px)`,
                  borderColor: 'rgba(255, 255, 255, 0.8)',
                  animation: 'pulseGlow 1.5s ease-in-out infinite',
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
              >
                <span className="spot-marker-number">+</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Hazards note */}
      <HazardNote hazards={hazards} />

      {/* UI Controls */}
      <BackButton onClick={onBack} />

      <NextButton
        onClick={onNext}
        disabled={analyzing}
        selectedSpot={selectedSpotIndex !== null}
      />

      {/* Add spot button (mobile) */}
      <AddSpotButton
        onClick={() => {}}
        disabled={true}
      />

      {/* Spot info panel when selected */}
      <AnimatePresence>
        {selectedSpotIndex !== null && spots[selectedSpotIndex] && (
          <SpotInfoPanel
            spot={spots[selectedSpotIndex]}
            index={selectedSpotIndex}
            selected={true}
            onSelect={onSpotSelect}
          />
        )}
      </AnimatePresence>

      {/* Top instructions */}
      <motion.div
        className="fixed top-4 left-1/2 -translate-x-1/2 z-10 text-center px-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <motion.div className="surface px-4 py-2 rounded-full shadow-glow-md inline-flex items-center gap-2">
          <MapPin size={16} className="text-forest-600 dark:text-forest-400" weight="bold" />
          <span className="text-body-sm text-[var(--color-text)]">
            {selectedSpotIndex !== null
              ? `Spot ${selectedSpotIndex + 1} selected — tap Continue`
              : spots.length > 0
              ? 'Tap a numbered spot, or tap anywhere on the photo to add your own'
              : 'Tap anywhere on the photo to place a spot'}
          </span>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}