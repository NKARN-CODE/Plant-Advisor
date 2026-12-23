import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CaretLeft,
  Check,
  Leaf,
  Sun,
  Drop,
  Ruler,
  Globe,
  ArrowCircleRight,
  Share,
  Download,
  Info,
  Warning,
  Heart,
} from 'phosphor-react'
import { match, getSpotWidthLabel, getSunLabel, getWaterLabel } from '../match'

function PlantCard({ plant, score, reasons, index, selected, onSelect }) {
  const isNative = plant.native
  const rootRiskLabel = plant.root_risk.charAt(0).toUpperCase() + plant.root_risk.slice(1)
  const growthLabel = plant.growth_speed.charAt(0).toUpperCase() + plant.growth_speed.slice(1)

  return (
    <motion.article
      className={`plant-card relative group ${selected ? 'ring-2 ring-forest-500' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4, ease: 'easeOutExpo' }}
      whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 255, 136, 0.2)' }}
      onClick={() => onSelect(plant.id)}
      style={{ cursor: 'pointer' }}
    >
      <div className="relative overflow-hidden rounded-xl">
        <img
          src={plant.photo_url}
          alt={plant.common_name}
          className="plant-image w-full h-48 object-cover"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <motion.span
            className="px-2.5 py-1 rounded-full text-caption font-semibold bg-white/95 backdrop-blur-sm text-forest-700 dark:text-forest-300 shadow-sm"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 300 }}
          >
            #{index + 1}
          </motion.span>
          {isNative && (
            <motion.span
              className="px-2.5 py-1 rounded-full text-caption font-semibold bg-emerald-500/90 text-white shadow-sm flex items-center gap-1"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, type: 'spring', stiffness: 300 }}
            >
              <Leaf size={10} weight="bold" />
              Native
            </motion.span>
          )}
        </div>
        <div className="absolute top-3 right-3">
          <motion.button
            className={`p-2 rounded-full bg-white/95 backdrop-blur-sm shadow-sm transition-all ${
              selected ? 'bg-forest-500 text-white' : 'text-[var(--color-text-muted)] hover:bg-forest-100 dark:hover:bg-forest-800'
            }`}
            onClick={(e) => { e.stopPropagation(); onSelect(plant.id); }}
            whileTap={{ scale: 0.9 }}
            aria-label={selected ? 'Selected' : 'Select this plant'}
          >
            <Check size={18} weight="bold" />
          </motion.button>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-heading-md text-[var(--color-text)] line-clamp-1">
              {plant.common_name}
            </h3>
            <p className="text-body-sm text-[var(--color-text-muted)] italic mt-0.5">
              {plant.scientific_name}
            </p>
          </div>
          <div className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-forest-100/80 dark:bg-forest-900/80 border border-forest-200/50 dark:border-forest-800/50">
            <Leaf size={14} className="text-forest-600 dark:text-forest-400" weight="bold" />
            <span className="text-caption font-semibold text-forest-700 dark:text-forest-300">
              Score: {score}
            </span>
          </div>
        </div>

        {/* Quick facts */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--color-border)]/50">
          <div className="flex items-center gap-2 text-body-sm text-[var(--color-text-muted)]">
            <Sun size={14} className="text-forest-600 dark:text-forest-400" weight="bold" />
            <span>{plant.sun_need.charAt(0).toUpperCase() + plant.sun_need.slice(1)} sun</span>
          </div>
          <div className="flex items-center gap-2 text-body-sm text-[var(--color-text-muted)]">
            <Drop size={14} className="text-forest-600 dark:text-forest-400" weight="bold" />
            <span>{plant.water_need.charAt(0).toUpperCase() + plant.water_need.slice(1)} water</span>
          </div>
          <div className="flex items-center gap-2 text-body-sm text-[var(--color-text-muted)]">
            <Ruler size={14} className="text-forest-600 dark:text-forest-400" weight="bold" />
            <span>H: {plant.mature_height_m}m × W: {plant.canopy_width_m}m</span>
          </div>
          <div className="flex items-center gap-2 text-body-sm text-[var(--color-text-muted)]">
            <Leaf size={14} className="text-forest-600 dark:text-forest-400" weight="bold" />
            <span>{growthLabel} growth</span>
          </div>
        </div>

        {/* Care note */}
        <p className="text-body-sm text-[var(--color-text)] bg-[var(--color-bg)]/50 rounded-xl p-3 border border-[var(--color-border)]/30">
          {plant.care_note}
        </p>

        {/* Reasons */}
        <div className="flex flex-wrap gap-2">
          {reasons.slice(0, 3).map((reason, i) => (
            <motion.span
              key={i}
              className="reason-chip"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + i * 0.05 }}
            >
              {reason}
            </motion.span>
          ))}
          {reasons.length > 3 && (
            <motion.span
              className="reason-chip bg-forest-100/50 dark:bg-forest-900/50"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
            >
              +{reasons.length - 3} more
            </motion.span>
          )}
        </div>
      </div>
    </motion.article>
  )
}

function WarningBanner() {
  return (
    <motion.div
      className="warning-banner flex items-start gap-3 sticky bottom-0 z-10 mx-4 mb-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Warning size={20} className="flex-shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" weight="bold" />
      <div className="flex-1 text-body-sm text-amber-800 dark:text-amber-200">
        <strong className="block mb-1">⚠ Check before you plant</strong>
        This app suggests plants based on a photo and your answers. It cannot see underground pipes, exact wire heights, property boundaries, or soil conditions. Always verify on site and consult local authorities before digging.
      </div>
    </motion.div>
  )
}

function ActionButtons({ onBack, onRestart, onShare, selectedPlant }) {
  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[var(--color-bg)] to-transparent z-20 border-t border-[var(--color-border)]/30"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
        <motion.button
          onClick={onBack}
          className="btn-secondary flex-1 sm:flex-none"
          whileTap={{ scale: 0.98 }}
        >
          <CaretLeft size={18} weight="bold" />
          <span>Back</span>
        </motion.button>

        <div className="flex-1 flex items-center justify-center gap-2">
          <motion.button
            onClick={onShare}
            className="btn-secondary"
            whileTap={{ scale: 0.95 }}
            disabled={!navigator.share}
          >
            <Share size={18} weight="bold" />
            <span className="hidden sm:inline">Share</span>
          </motion.button>

          <motion.button
            onClick={onRestart}
            className="btn-glow px-6"
            whileTap={{ scale: 0.98 }}
          >
            <ArrowCircleRight size={18} weight="bold" />
            <span className="hidden sm:inline">New search</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}

export default function ResultScreen({
  results,
  answers,
  onBack,
  onRestart,
  selectedPlantId,
  onPlantSelect,
}) {
  const [shareAvailable] = useState(navigator.share !== undefined)

  const handleShare = async () => {
    if (!navigator.share) return

    const topPlant = results[0]
    if (!topPlant) return

    try {
      await navigator.share({
        title: `Plant Advisor: ${topPlant.plant.common_name}`,
        text: `Found ${topPlant.plant.common_name} (${topPlant.plant.scientific_name}) for my street spot! Score: ${topPlant.score}/6. ${topPlant.reasons[0] || ''}`,
        url: window.location.href,
      })
    } catch (e) {
      if (e.name !== 'AbortError') console.log('Share cancelled')
    }
  }

  if (results.length === 0) {
    return (
      <motion.div
        className="min-h-screen flex items-center justify-center p-4 bg-aurora"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <motion.div className="surface p-8 rounded-2xl text-center max-w-md">
          <Leaf size={64} className="mx-auto text-forest-300 dark:text-forest-700 mb-4" weight="bold" />
          <h2 className="text-heading-lg text-[var(--color-text)] mb-2">No suitable plants found</h2>
          <p className="text-body text-[var(--color-text-muted)] mb-6">
            Try adjusting your answers — perhaps a different plant type or wider spot would work better.
          </p>
          <motion.button
            onClick={onBack}
            className="btn-primary"
            whileTap={{ scale: 0.98 }}
          >
            <CaretLeft size={18} weight="bold" />
            <span>Adjust answers</span>
          </motion.button>
        </motion.div>
      </motion.div>
    )
  }

  return (
    <motion.div
      className="min-h-screen bg-aurora pb-32"
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.06 } }
      }}
    >
      {/* Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <motion.div
          className="absolute top-[-100px] right-[-100px] w-96 h-96 rounded-full bg-forest-300/20 blur-3xl"
          animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 py-8 pb-28">
        {/* Header */}
        <motion.header className="mb-8" variants={{ visible: { transition: { staggerChildren: 0.1 } }}}>
          <motion.div className="flex items-center justify-between mb-4">
            <motion.div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-forest-100/80 dark:bg-forest-900/80 border border-forest-200/50 dark:border-forest-800/50 backdrop-blur-sm">
              <Leaf size={16} className="text-forest-600 dark:text-forest-400" weight="bold" />
              <span className="text-caption font-medium text-forest-700 dark:text-forest-300">Results</span>
            </motion.div>
            <motion.div className="flex items-center gap-2 text-caption text-[var(--color-text-muted)]">
              <Globe size={14} weight="bold" />
              <span>Mumbai</span>
            </motion.div>
          </motion.div>

          <motion.h1 className="text-display-sm gradient-text text-balance">
            Top {results.length} plants for your spot
          </motion.h1>

          <motion.p className="text-body text-[var(--color-text-muted)] mt-2">
            Ranked by native status, low pavement risk, and growth speed. Tap a card for details.
          </motion.p>

          {/* Search summary */}
          <motion.div className="mt-4 flex flex-wrap gap-2" role="list" aria-label="Search criteria">
            {[
              { icon: Ruler, label: getSpotWidthLabel(answers.spot_width) },
              { icon: Sun, label: getSunLabel(answers.sun) },
              { icon: Drop, label: getWaterLabel(answers.water_level) },
              { icon: Leaf, label: answers.type.charAt(0).toUpperCase() + answers.type.slice(1) },
            ].map((item, i) => (
              <motion.span
                key={i}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--color-bg-elevated)]/80 border border-[var(--color-border)]/50 text-caption text-[var(--color-text-muted)] backdrop-blur-sm"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + i * 0.05 }}
              >
                <item.icon size={12} weight="bold" />
                {item.label}
              </motion.span>
            ))}
          </motion.div>
        </motion.header>

        {/* Plant cards */}
        <motion.div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          role="list"
          aria-label="Recommended plants"
        >
          {results.map((result, index) => (
            <PlantCard
              key={result.plant.id}
              plant={result.plant}
              score={result.score}
              reasons={result.reasons}
              index={index}
              selected={selectedPlantId === result.plant.id}
              onSelect={onPlantSelect}
            />
          ))}
        </motion.div>

        {/* Warning banner */}
        <WarningBanner />
      </div>

      {/* Action buttons */}
      <ActionButtons
        onBack={onBack}
        onRestart={onRestart}
        onShare={handleShare}
        selectedPlant={results.find(r => r.plant.id === selectedPlantId)?.plant}
      />
    </motion.div>
  )
}