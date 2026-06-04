import { useState } from 'react'
import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import type { Difficulty } from '../types/game'

const LEVELS: { id: Difficulty; label: string; desc: string; emoji: string; color: string }[] = [
  { id: 'easy', label: 'Einfach', desc: 'Für Kinder', emoji: '😊', color: 'bg-green-500 border-green-300' },
  { id: 'medium', label: 'Mittel', desc: 'Etwas schlauer', emoji: '🤔', color: 'bg-yellow-500 border-yellow-300' },
  { id: 'hard', label: 'Schwer', desc: 'Sehr clever!', emoji: '😈', color: 'bg-red-500 border-red-300' },
]

export function AiSetup() {
  const { difficulty, setDifficulty, startAiGame, setPhase } = useGameStore()
  const [aiCount, setAiCount] = useState(1)

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col p-6">
      <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
        <button onClick={() => setPhase('menu')} className="text-gray-400 font-nunito text-lg mb-6 flex items-center gap-2">
          ← Zurück
        </button>
      </motion.div>

      <motion.h1
        initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}
        className="text-white font-fredoka font-bold text-4xl mb-8"
      >
        Gegen Computer
      </motion.h1>

      {/* Difficulty */}
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }}>
        <p className="text-gray-300 font-nunito font-semibold text-lg mb-3">Schwierigkeit</p>
        <div className="flex flex-col gap-3 mb-8">
          {LEVELS.map(l => (
            <button
              key={l.id}
              onClick={() => setDifficulty(l.id)}
              className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                difficulty === l.id ? l.color + ' shadow-lg' : 'bg-gray-800 border-gray-700 opacity-60'
              }`}
            >
              <span className="text-3xl">{l.emoji}</span>
              <div className="text-left">
                <div className="text-white font-fredoka font-bold text-xl">{l.label}</div>
                <div className="text-white/70 font-nunito text-sm">{l.desc}</div>
              </div>
              {difficulty === l.id && <span className="ml-auto text-white text-xl">✓</span>}
            </button>
          ))}
        </div>
      </motion.div>

      {/* AI count */}
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
        <p className="text-gray-300 font-nunito font-semibold text-lg mb-3">Anzahl Gegner</p>
        <div className="flex gap-3 mb-10">
          {[1, 2, 3].map(n => (
            <button
              key={n}
              onClick={() => setAiCount(n)}
              className={`flex-1 py-4 rounded-2xl font-fredoka font-bold text-2xl transition-all ${
                aiCount === n ? 'bg-red-500 text-white shadow-lg' : 'bg-gray-800 text-gray-400'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.button
        initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => startAiGame(aiCount)}
        className="w-full bg-red-500 hover:bg-red-400 text-white font-fredoka font-bold text-2xl py-5 rounded-2xl shadow-lg shadow-red-600/30 mt-auto"
      >
        Los geht's! 🎮
      </motion.button>
    </div>
  )
}
