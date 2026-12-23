import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import StartScreen from './screens/StartScreen'
import SpotScreen from './screens/SpotScreen'
import ResultScreen from './screens/ResultScreen'
import { match } from './match'
import { fetchPlants } from './supabase'
import { Leaf, ArrowCounterClockwise, Sparkle } from 'phosphor-react'

const SCREENS = {
  START: 'start',
  SPOT: 'spot',
  RESULT: 'result',
}

const INITIAL_ANSWERS = {
  spot_width: '',
  sun: '',
  wires_overhead: '',
  near_sea: '',
  water_level: '',
  type: 'tree',
}

function App() {
  const [screen, setScreen] = useState(SCREENS.START)
  const [photo, setPhoto] = useState(null)
  const [answers, setAnswers] = useState(INITIAL_ANSWERS)
  const [spots, setSpots] = useState([])
  const [hazards, setHazards] = useState('')
  const [selectedSpotIndex, setSelectedSpotIndex] = useState(null)
  const [results, setResults] = useState([])
  const [selectedPlantId, setSelectedPlantId] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [plants, setPlants] = useState([])
  const [plantsLoading, setPlantsLoading] = useState(true)
  const [error, setError] = useState(null)

  // Load plants on mount
  useEffect(() => {
    fetchPlants()
      .then(data => {
        setPlants(data)
        setPlantsLoading(false)
      })
      .catch(err => {
        console.error('Failed to load plants:', err)
        setError('Failed to load plant data')
        setPlantsLoading(false)
      })
  }, [])

  // Analyze photo via API
  const handleAnalyze = useCallback(async () => {
    if (!photo) return

    setAnalyzing(true)
    setError(null)

    try {
      // Resize image to max 1280px longest side
      const resizedBase64 = await resizeImage(photo, 1280)

      // Send to API
      const formData = new FormData()
      const blob = await (await fetch(resizedBase64)).blob()
      formData.append('photo', blob, 'photo.jpg')

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err.error || 'Analysis failed')
      }

      const data = await response.json()

      // Validate response
      if (!data.spots || !Array.isArray(data.spots)) {
        throw new Error('Invalid response from server')
      }

      setSpots(data.spots)
      setHazards(data.hazards || '')
      setSelectedSpotIndex(data.spots.length > 0 ? 0 : null)
      setScreen(SCREENS.SPOT)
    } catch (err) {
      console.error('Analysis error:', err)
      setError(err.message || 'Failed to analyze photo. You can still place spots manually.')
      // Fallback to manual spot placement
      setSpots([])
      setHazards('')
      setSelectedSpotIndex(null)
      setScreen(SCREENS.SPOT)
    } finally {
      setAnalyzing(false)
    }
  }, [photo])

  // Resize image helper
  const resizeImage = (base64, maxDimension) => {
    return new Promise((resolve) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')

        let { width, height } = img
        if (width > height) {
          if (width > maxDimension) {
            height = (height * maxDimension) / width
            width = maxDimension
          }
        } else {
          if (height > maxDimension) {
            width = (width * maxDimension) / height
            height = maxDimension
          }
        }

        canvas.width = width
        canvas.height = height
        ctx.drawImage(img, 0, 0, width, height)

        // Strip EXIF by drawing to new canvas
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }
      img.src = base64
    })
  }

  // Handle spot selection from AI
  const handleSpotSelect = (index) => {
    setSelectedSpotIndex(index)
  }

  // Handle manual spot addition
  const handleSpotAdd = (x, y) => {
    if (spots.length >= 3) return
    const newSpot = {
      x: Math.round(x),
      y: Math.round(y),
      note: 'Your chosen spot',
    }
    setSpots([...spots, newSpot])
    setSelectedSpotIndex(spots.length)
  }

  // Handle spot removal
  const handleSpotRemove = (index) => {
    const newSpots = spots.filter((_, i) => i !== index)
    setSpots(newSpots)
    if (selectedSpotIndex === index) {
      setSelectedSpotIndex(newSpots.length > 0 ? 0 : null)
    } else if (selectedSpotIndex > index) {
      setSelectedSpotIndex(selectedSpotIndex - 1)
    }
  }

  // Proceed to results
  const handleNext = () => {
    if (selectedSpotIndex === null || plantsLoading) return

    const matched = match(answers, plants)
    setResults(matched)
    setSelectedPlantId(matched.length > 0 ? matched[0].plant.id : null)
    setScreen(SCREENS.RESULT)
  }

  // Go back
  const handleBack = () => {
    if (screen === SCREENS.SPOT) {
      setScreen(SCREENS.START)
    } else if (screen === SCREENS.RESULT) {
      setScreen(SCREENS.SPOT)
      setSelectedPlantId(null)
    }
  }

  // Restart everything
  const handleRestart = () => {
    setScreen(SCREENS.START)
    setPhoto(null)
    setAnswers(INITIAL_ANSWERS)
    setSpots([])
    setHazards('')
    setSelectedSpotIndex(null)
    setResults([])
    setSelectedPlantId(null)
    setError(null)
  }

  // Screen transition wrapper
  const renderScreen = () => {
    switch (screen) {
      case SCREENS.START:
        return (
          <StartScreen
            key="start"
            photo={photo}
            answers={answers}
            setPhoto={setPhoto}
            setAnswers={setAnswers}
            onAnalyze={handleAnalyze}
            analyzing={analyzing}
            onReset={handleRestart}
          />
        )
      case SCREENS.SPOT:
        return (
          <SpotScreen
            key="spot"
            photo={photo}
            spots={spots}
            hazards={hazards}
            selectedSpotIndex={selectedSpotIndex}
            onSpotSelect={handleSpotSelect}
            onSpotAdd={handleSpotAdd}
            onSpotRemove={handleSpotRemove}
            onBack={handleBack}
            onNext={handleNext}
            analyzing={analyzing}
          />
        )
      case SCREENS.RESULT:
        return (
          <ResultScreen
            key="result"
            results={results}
            answers={answers}
            onBack={handleBack}
            onRestart={handleRestart}
            selectedPlantId={selectedPlantId}
            onPlantSelect={setSelectedPlantId}
          />
        )
      default:
        return null
    }
  }

  return (
    <motion.div
      className="min-h-screen"
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1 },
      }}
    >
      {/* Global error toast */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="fixed top-4 right-4 z-50 max-w-sm surface p-4 rounded-xl shadow-glow-lg border-l-4 border-red-500"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <span className="text-red-600 dark:text-red-400" style={{ fontSize: '10px' }}>!</span>
              </div>
              <div className="flex-1">
                <p className="text-body-sm text-red-800 dark:text-red-200 font-medium">Oops</p>
                <p className="text-body-sm text-red-700 dark:text-red-300 mt-0.5">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="flex-shrink-0 text-red-500 hover:text-red-700"
                aria-label="Dismiss"
              >
                <ArrowCounterClockwise size={18} weight="bold" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading overlay for plants */}
      <AnimatePresence>
        {plantsLoading && screen === SCREENS.START && (
          <motion.div
            className="fixed inset-0 z-40 flex items-center justify-center bg-[var(--color-bg)]/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div className="surface p-8 rounded-2xl text-center max-w-sm mx-4">
              <motion.div
                className="loader-organic mx-auto mb-4"
                style={{ borderColor: 'rgba(0, 255, 136, 0.3)', borderTopColor: '#00ff88', borderRightColor: '#00d47e' }}
              />
              <h3 className="text-heading-md text-[var(--color-text)] mb-2">Loading plant database…</h3>
              <p className="text-body-sm text-[var(--color-text-muted)]">Fetching 50 Mumbai-suitable plants</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main screen with transitions */}
      <AnimatePresence mode="wait">
        {renderScreen()}
      </AnimatePresence>

      {/* Floating action hint on start screen */}
      {screen === SCREENS.START && !photo && (
        <motion.div
          className="fixed bottom-6 right-6 z-10"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ scale: [1, 1.05, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <motion.button
            className="btn-glow p-4 rounded-2xl shadow-glow-lg"
            onClick={() => {}}
            disabled
            aria-hidden="true"
          >
            <Sparkle size={24} weight="bold" />
          </motion.button>
        </motion.div>
      )}
    </motion.div>
  )
}

export default App