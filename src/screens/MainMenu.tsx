import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'

export function MainMenu() {
  const setPhase = useGameStore(s => s.setPhase)

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-72 h-72 bg-red-600/20 rounded-full blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-72 h-72 bg-blue-600/20 rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200 }}
        className="relative z-10 text-center mb-12"
      >
        {/* UNO Logo */}
        <div className="inline-flex items-center justify-center w-32 h-32 bg-red-500 rounded-3xl shadow-2xl shadow-red-600/40 mb-6 rotate-[-4deg]">
          <span className="text-white font-fredoka font-bold text-6xl tracking-tight rotate-[4deg]">UNO</span>
        </div>
        <h1 className="text-white font-fredoka font-bold text-5xl">Anuk UNO</h1>
        <p className="text-gray-400 font-nunito text-lg mt-2">Das beste Kartenspiel!</p>
      </motion.div>

      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15, type: 'spring', stiffness: 200 }}
        className="relative z-10 w-full max-w-xs flex flex-col gap-4"
      >
        <button
          onClick={() => setPhase('ai-setup')}
          className="w-full bg-red-500 hover:bg-red-400 active:scale-95 text-white font-fredoka font-bold text-2xl py-5 rounded-2xl shadow-lg shadow-red-600/30 transition-all"
        >
          🤖 Gegen Computer
        </button>
        <button
          onClick={() => setPhase('pass-setup')}
          className="w-full bg-blue-500 hover:bg-blue-400 active:scale-95 text-white font-fredoka font-bold text-2xl py-5 rounded-2xl shadow-lg shadow-blue-600/30 transition-all"
        >
          👨‍👩‍👧 Zusammen spielen
        </button>
        <button
          onClick={() => setPhase('rules')}
          className="w-full bg-gray-700 hover:bg-gray-600 active:scale-95 text-white font-fredoka font-bold text-xl py-4 rounded-2xl transition-all"
        >
          ⚙️ Sonderregeln
        </button>
      </motion.div>

      {/* Decorative cards */}
      <div className="absolute top-8 right-4 rotate-[20deg] opacity-30">
        <div className="w-16 h-24 bg-yellow-400 rounded-xl border-2 border-yellow-200 flex items-center justify-center">
          <span className="text-white font-fredoka font-bold text-2xl">7</span>
        </div>
      </div>
      <div className="absolute bottom-8 left-4 rotate-[-15deg] opacity-30">
        <div className="w-16 h-24 bg-green-500 rounded-xl border-2 border-green-300 flex items-center justify-center">
          <span className="text-2xl">🚫</span>
        </div>
      </div>
    </div>
  )
}
