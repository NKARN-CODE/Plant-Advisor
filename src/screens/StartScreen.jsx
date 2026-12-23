import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Camera,
  Image,
  Leaf,
  Sun,
  Drop,
  Lightning,
  Waves,
  Tree,
  Flower,
  CaretRight,
  Warning,
} from 'phosphor-react'
import { SPOT_WIDTHS, SUN_LEVELS, WATER_LEVELS, YES_NO, PLANT_TYPES } from '../match'

const STEP_LABELS = ['Photo', 'Details', 'Type']

const SPOT_WIDTH_OPTIONS = SPOT_WIDTHS.map(w => ({
  value: w,
  label: w.charAt(0).toUpperCase() + w.slice(1),
  description: ['Narrow gap (< 1.5 m)', 'Medium space (1.5–3 m)', 'Wide open (> 3 m)'][SPOT_WIDTHS.indexOf(w)],
  icon: (props) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x={3} y={8} width={18} height={8} rx={2} />
      <line x1={12} y1={8} x2={12} y2={16} />
    </svg>
  ),
}))

const SUN_OPTIONS = SUN_LEVELS.map(s => ({
  value: s,
  label: s.charAt(0).toUpperCase() + s.slice(1),
  description: ['6+ hours direct sun', '3–6 hours sun', 'Mostly shaded'][SUN_LEVELS.indexOf(s)],
  icon: Sun,
}))

const WATER_OPTIONS = WATER_LEVELS.map(w => ({
  value: w,
  label: w.charAt(0).toUpperCase() + w.slice(1),
  description: ['Manual watering only', 'Occasional rain', 'Monsoon runoff'][WATER_LEVELS.indexOf(w)],
  icon: Drop,
}))

const WIRES_OPTIONS = YES_NO.map(y => ({
  value: y,
  label: y === 'yes' ? 'Yes, wires overhead' : 'No wires visible',
  description: y === 'yes' ? 'Limits tree height to 5 m' : 'No height restriction',
  icon: Lightning,
}))

const SEA_OPTIONS = YES_NO.map(y => ({
  value: y,
  label: y === 'yes' ? 'Yes, near coast' : 'Inland area',
  description: y === 'yes' ? 'Needs salt-tolerant plants' : 'No salt tolerance needed',
  icon: Waves,
}))

const TYPE_OPTIONS = PLANT_TYPES.map(t => ({
  value: t,
  label: t.charAt(0).toUpperCase() + t.slice(1),
  description: ['Tall canopy trees', 'Medium shrubs & bushes', 'Container plants'][PLANT_TYPES.indexOf(t)],
  icon: t === 'tree' ? Tree : t === 'bush' ? Leaf : Flower,
}))

function OptionCard({ option, selected, onClick, icon: Icon, children }) {
  return (
    <motion.button
      onClick={() => onClick(option.value)}
      className={`option-card relative p-4 rounded-xl border-2 transition-all duration-300 ease-spring group ${
        selected
          ? 'border-forest-500 bg-forest-50/50 dark:bg-forest-900/50 shadow-glow-sm'
          : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)]/50 hover:border-forest-300 dark:hover:border-forest-700 hover:shadow-card-hover'
      }`}
      whileHover={{ scale: selected ? 1 : 1.02 }}
      whileTap={{ scale: 0.98 }}
      aria-pressed={selected}
    >
      <div className="flex items-start gap-3">
        <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
          selected ? 'bg-forest-500 text-white shadow-glow-sm' : 'bg-[var(--color-border)]/50 text-[var(--color-text-muted)] group-hover:bg-forest-100/50 dark:group-hover:bg-forest-800/50'
        }`}>
          <Icon size={20} weight="bold" />
        </div>
        <div className="flex-1 min-w-0">
          <div className={`font-medium text-body ${selected ? 'text-forest-700 dark:text-forest-300' : 'text-[var(--color-text)]'}`}>
            {option.label}
          </div>
          <div className={`text-caption mt-0.5 ${selected ? 'text-forest-600 dark:text-forest-400' : 'text-[var(--color-text-muted)]'}`}>
            {option.description}
          </div>
        </div>
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              className="flex-shrink-0 text-forest-500"
            >
              <CaretRight size={20} weight="bold" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {children}
    </motion.button>
  )
}

function PhotoUpload({ photo, onPhotoChange, onRemove, analyzing }) {
  const fileInputRef = useRef(null)
  const [dragActive, setDragActive] = useState(false)

  const handleDrag = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    } else if (e.type === 'drop') {
      setDragActive(false)
      const file = e.dataTransfer.files[0]
      if (file && file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (e) => onPhotoChange(e.target.result)
        reader.readAsDataURL(file)
      }
    }
  }, [onPhotoChange])

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => onPhotoChange(e.target.result)
      reader.readAsDataURL(file)
    }
  }

  const handleCameraClick = () => fileInputRef.current?.click()

  if (photo) {
    return (
      <motion.div
        className="upload-zone has-image relative rounded-2xl overflow-hidden"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrag}
      >
        <img
          src={photo}
          alt="Uploaded street photo"
          className="w-full h-64 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <button
          onClick={onRemove}
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-forest-700 hover:bg-white shadow-lg transition-all"
          aria-label="Remove photo"
        >
          <Image size={20} weight="bold" />
        </button>
        <div className="absolute bottom-3 left-3 right-3 flex justify-center gap-2">
          <button
            onClick={handleCameraClick}
            className="px-4 py-2 rounded-xl bg-white/90 backdrop-blur-sm text-forest-700 font-medium text-sm hover:bg-white transition-all flex items-center gap-2"
            aria-label="Retake photo"
          >
            <Camera size={16} weight="bold" />
            <span>Retake</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      className={`upload-zone ${dragActive ? 'drag-active' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrag}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileSelect}
        className="hidden"
      />
      <div className="flex flex-col items-center gap-4">
        <motion.div
          className="w-20 h-20 rounded-2xl bg-forest-100/50 dark:bg-forest-900/50 flex items-center justify-center border border-forest-200/50 dark:border-forest-800/50"
          animate={{ rotate: [0, 2, -2, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Camera size={32} className="text-forest-600 dark:text-forest-400" weight="bold" />
        </motion.div>
        <div className="text-center">
          <h3 className="text-heading-md text-[var(--color-text)]">Add a street photo</h3>
          <p className="text-body-sm text-[var(--color-text-muted)] mt-1">
            Take a photo or upload one from your gallery
          </p>
        </div>
        <button
          onClick={handleCameraClick}
          className="btn-glow mt-2"
          disabled={analyzing}
        >
          {analyzing ? (
            <>
              <motion.span className="loader-organic w-5 h-5" />
              <span>Analyzing…</span>
            </>
          ) : (
            <>
              <Camera size={18} weight="bold" />
              <span>Take or choose photo</span>
            </>
          )}
        </button>
        <p className="text-caption text-[var(--color-text-muted)]">
          Drag & drop or tap to browse • Max 5 MB • JPG, PNG, WebP
        </p>
      </div>
    </motion.div>
  )
}

function QuestionSection({ title, icon: Icon, options, value, onChange, required = true }) {
  return (
    <motion.fieldset
      className="space-y-3"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOutExpo' }}
    >
      <legend className="flex items-center gap-2 text-heading-sm text-[var(--color-text)] mb-2">
        <Icon size={20} className="text-forest-600 dark:text-forest-400" weight="bold" />
        <span>{title}</span>
        {required && <span className="text-forest-500 text-body-sm" aria-hidden="true">*</span>}
      </legend>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label={title}>
        {options.map((option) => (
          <OptionCard
            key={option.value}
            option={option}
            selected={value === option.value}
            onClick={onChange}
            icon={option.icon}
          />
        ))}
      </div>
    </motion.fieldset>
  )
}

export default function StartScreen({
  photo,
  answers,
  setPhoto,
  setAnswers,
  onAnalyze,
  analyzing,
  onReset,
}) {
  const [showWarning, setShowWarning] = useState(false)

  const handlePhotoChange = (newPhoto) => {
    setPhoto(newPhoto)
    setShowWarning(false)
  }

  const handleRemovePhoto = () => {
    setPhoto(null)
    setShowWarning(false)
  }

  const canAnalyze = photo && Object.values(answers).every(v => v !== '')

  return (
    <motion.div
      className="min-h-screen bg-aurora pb-20"
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
      }}
    >
      {/* Background organic shapes */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <motion.div
          className="absolute top-[-100px] right-[-100px] w-96 h-96 rounded-full bg-forest-300/20 blur-3xl"
          animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-[-150px] left-[-150px] w-96 h-96 rounded-full bg-emerald-300/15 blur-3xl"
          animate={{ scale: [1, 1.05, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 py-8 sm:py-12">
        {/* Header */}
        <motion.header
          className="text-center mb-8 sm:mb-12"
          variants={{ visible: { transition: { staggerChildren: 0.1 } }}}
        >
          <motion.div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-forest-100/80 dark:bg-forest-900/80 border border-forest-200/50 dark:border-forest-800/50 backdrop-blur-sm mb-4">
            <Leaf size={16} className="text-forest-600 dark:text-forest-400" weight="bold" />
            <span className="text-caption font-medium text-forest-700 dark:text-forest-300">Plant Advisor — Mumbai</span>
          </motion.div>
          <motion.h1 className="text-display-md gradient-text text-balance">
            Find the right plant for your street
          </motion.h1>
          <motion.p className="text-body-lg text-[var(--color-text-muted)] mt-3 max-w-xl mx-auto">
            Upload a photo, answer a few questions, and get ranked plant recommendations suited to your spot.
          </motion.p>
        </motion.header>

        {/* Progress steps */}
        <motion.nav
          className="flex items-center justify-center gap-4 mb-8"
          aria-label="Progress steps"
        >
          {STEP_LABELS.map((label, i) => (
            <motion.div
              key={label}
              className="flex items-center gap-2"
              variants={{ visible: { transition: { delay: i * 0.1 } }}}
            >
              <motion.div
                className={`step-circle ${
                  i === 0 ? 'step-circle-active' :
                  i < 1 ? 'step-circle-complete' : 'step-circle-pending'
                }`}
              >
                {i + 1}
              </motion.div>
              <span className={`text-caption font-medium ${i <= 1 ? 'text-[var(--color-text)]' : 'text-[var(--color-text-muted)]'}`}>
                {label}
              </span>
              {i < STEP_LABELS.length - 1 && (
                <motion.div
                  className={`step-line ${i === 0 ? 'step-line-complete' : 'step-line-pending'}`}
                  style={{ width: '60px' }}
                />
              )}
            </motion.div>
          ))}
        </motion.nav>

        {/* Main form */}
        <motion.form
          className="surface-glow p-5 sm:p-7 space-y-6"
          onSubmit={(e) => { e.preventDefault(); if (canAnalyze) onAnalyze(); }}
        >
          {/* Photo upload */}
          <PhotoUpload
            photo={photo}
            onPhotoChange={handlePhotoChange}
            onRemove={handleRemovePhoto}
            analyzing={analyzing}
          />

          {/* Questions */}
          <div className="space-y-5">
            <QuestionSection
              title="Spot width"
              icon={Leaf}
              options={SPOT_WIDTH_OPTIONS}
              value={answers.spot_width}
              onChange={(v) => setAnswers({ ...answers, spot_width: v })}
            />

            <QuestionSection
              title="Sunlight"
              icon={Sun}
              options={SUN_OPTIONS}
              value={answers.sun}
              onChange={(v) => setAnswers({ ...answers, sun: v })}
            />

            <QuestionSection
              title="Overhead wires"
              icon={Lightning}
              options={WIRES_OPTIONS}
              value={answers.wires_overhead}
              onChange={(v) => setAnswers({ ...answers, wires_overhead: v })}
            />

            <QuestionSection
              title="Near the sea"
              icon={Waves}
              options={SEA_OPTIONS}
              value={answers.near_sea}
              onChange={(v) => setAnswers({ ...answers, near_sea: v })}
            />

            <QuestionSection
              title="Water level"
              icon={Drop}
              options={WATER_OPTIONS}
              value={answers.water_level}
              onChange={(v) => setAnswers({ ...answers, water_level: v })}
            />
          </div>

          {/* Plant type preference */}
          <motion.fieldset
            className="space-y-3 pt-2 border-t border-[var(--color-border)]"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOutExpo', delay: 0.4 }}
          >
            <legend className="flex items-center gap-2 text-heading-sm text-[var(--color-text)] mb-2">
              <Tree size={20} className="text-forest-600 dark:text-forest-400" weight="bold" />
              <span>What would you like to plant?</span>
            </legend>
            <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Plant type">
              {TYPE_OPTIONS.map((option) => (
                <OptionCard
                  key={option.value}
                  option={option}
                  selected={answers.type === option.value}
                  onChange={(v) => setAnswers({ ...answers, type: v })}
                  icon={option.icon}
                />
              ))}
            </div>
          </motion.fieldset>

          {/* Safety warning */}
          <AnimatePresence>
            {showWarning && (
              <motion.div
                className="warning-banner flex items-start gap-3 animate-fade-in-up"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <Warning size={20} className="flex-shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" weight="bold" />
                <div className="text-body-sm text-amber-800 dark:text-amber-200">
                  <strong className="block mb-1">Check before you plant</strong>
                  This app suggests spots from a photo. It cannot see underground pipes, exact wire heights, or soil conditions. Always verify on site before digging.
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit button */}
          <motion.button
            type="submit"
            disabled={!canAnalyze || analyzing}
            className="btn-glow w-full py-4 text-body-lg mt-2"
            whileHover={{ scale: canAnalyze ? 1.01 : 1 }}
            whileTap={{ scale: canAnalyze ? 0.98 : 1 }}
            variants={{
              enabled: { boxShadow: '0 0 30px rgba(0, 255, 136, 0.4)' },
              disabled: { boxShadow: 'none' }
            }}
            animate={canAnalyze ? 'enabled' : 'disabled'}
          >
            {analyzing ? (
              <>
                <motion.span className="loader-organic w-6 h-6" />
                <span>Finding spots…</span>
              </>
            ) : (
              <>
                <Leaf size={20} weight="bold" />
                <span>Analyze & find plants</span>
              </>
            )}
          </motion.button>

          {!photo && (
            <motion.p
              className="text-center text-caption text-[var(--color-text-muted)]"
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              👆 Start by adding a photo of the street or pavement
            </motion.p>
          )}
        </motion.form>

        {/* Reset link */}
        {(photo || Object.values(answers).some(v => v !== '')) && (
          <motion.p
            className="text-center text-caption text-[var(--color-text-muted)] mt-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <button
              onClick={onReset}
              className="text-forest-600 dark:text-forest-400 hover:underline font-medium"
            >
              Start over
            </button>
          </motion.p>
        )}
      </div>
    </motion.div>
  )
}