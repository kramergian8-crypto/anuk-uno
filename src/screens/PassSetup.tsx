import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/gameStore'

export function PassSetup() {
  const { startPassGame, setPhase } = useGameStore()
  const [names, setNames] = useState<string[]>(['', ''])
  const updateName = (i: number, val: string) => {
    const n = [...names]
    n[i] = val
    setNames(n)
  }

  const removePlayer = (i: number) => {
    if (names.length > 2) setNames(names.filter((_, idx) => idx !== i))
  }

  const canStart = names.filter(n => n.trim()).length >= 2

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col p-6">
      <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
        <button onClick={() => setPhase('menu')} className="text-gray-400 font-nunito text-lg mb-6 flex items-center gap-2">
          ← Zurück
        </button>
      </motion.div>

      <motion.h1
        initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}
        className="text-white font-fredoka font-bold text-4xl mb-2"
      >
        Spieler eingeben
      </motion.h1>
      <p className="text-gray-400 font-nunito mb-8">Mindestens 2, maximal 10 Spieler</p>

      {/* Player list */}
      <div className="flex flex-col gap-3 mb-6">
        <AnimatePresence>
          {names.map((name, i) => (
            <motion.div
              key={i}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 20, opacity: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white font-fredoka font-bold">{i + 1}</span>
              </div>
              <input
                value={name}
                onChange={e => updateName(i, e.target.value)}
                placeholder={`Spieler ${i + 1}`}
                maxLength={12}
                className="flex-1 bg-gray-800 text-white font-nunito text-lg px-4 py-3 rounded-xl border-2 border-gray-700 focus:border-blue-500 outline-none"
              />
              {names.length > 2 && (
                <button onClick={() => removePlayer(i)} className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center text-gray-400">
                  ✕
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {names.length < 10 && (
        <button
          onClick={() => setNames([...names, ''])}
          className="flex items-center gap-3 text-blue-400 font-nunito font-semibold text-lg py-3 mb-8"
        >
          <span className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-xl">+</span>
          Spieler hinzufügen
        </button>
      )}

      <div className="mt-auto">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => canStart && startPassGame(names.filter(n => n.trim()))}
          className={`w-full font-fredoka font-bold text-2xl py-5 rounded-2xl shadow-lg transition-all ${
            canStart ? 'bg-blue-500 hover:bg-blue-400 text-white shadow-blue-600/30' : 'bg-gray-700 text-gray-500 cursor-not-allowed'
          }`}
        >
          Spiel starten! 🎮
        </motion.button>
      </div>
    </div>
  )
}
