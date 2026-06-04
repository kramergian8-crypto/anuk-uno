import { useState } from 'react'
import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'

export function HandoverScreen() {
  const { players, currentPlayerIndex, setPhase } = useGameStore()
  const [revealed, setRevealed] = useState(false)
  const player = players[currentPlayerIndex]

  const handleReveal = () => {
    setRevealed(true)
    setTimeout(() => {
      setRevealed(false)
      setPhase('playing')
    }, 800)
  }

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col items-center justify-center p-6">
      <div className="absolute top-[-10%] left-[-10%] w-72 h-72 bg-blue-600/20 rounded-full blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-72 h-72 bg-purple-600/20 rounded-full blur-3xl" />

      <motion.div
        key={currentPlayerIndex}
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200 }}
        className="relative z-10 text-center"
      >
        <div className="w-24 h-24 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-blue-600/40">
          <span className="text-white font-fredoka font-bold text-4xl">{player?.name[0]?.toUpperCase()}</span>
        </div>
        <h2 className="text-gray-400 font-nunito text-xl mb-2">Jetzt ist dran:</h2>
        <h1 className="text-white font-fredoka font-bold text-5xl mb-8">{player?.name}</h1>
        <p className="text-gray-400 font-nunito text-lg mb-10">
          Tippe auf das Schloss um deine Karten zu sehen
        </p>

        <motion.button
          onClick={handleReveal}
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          className={`w-32 h-32 mx-auto flex items-center justify-center rounded-3xl shadow-2xl transition-all ${
            revealed ? 'bg-green-500 shadow-green-600/40' : 'bg-gray-700 shadow-gray-900/40'
          }`}
        >
          <span className="text-7xl">{revealed ? '🔓' : '🔒'}</span>
        </motion.button>
      </motion.div>
    </div>
  )
}
