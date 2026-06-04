import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'

function Confetti() {
  const pieces = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    color: ['bg-red-500', 'bg-yellow-400', 'bg-green-500', 'bg-blue-500', 'bg-pink-500', 'bg-purple-500'][i % 6],
    delay: Math.random() * 0.5,
    duration: 2 + Math.random() * 2,
  }))

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {pieces.map(p => (
        <motion.div
          key={p.id}
          className={`absolute w-3 h-3 ${p.color} rounded-sm`}
          initial={{ x: `${p.x}vw`, y: '-10vh', rotate: 0, opacity: 1 }}
          animate={{ y: '110vh', rotate: 720, opacity: 0 }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'linear', repeat: Infinity }}
          style={{ left: 0 }}
        />
      ))}
    </div>
  )
}

export function WinnerScreen() {
  const { winner, goToMenu, players, mode } = useGameStore()
  const isHuman = !winner?.isAI

  const handlePlayAgain = () => {
    const s = useGameStore.getState()
    if (mode === 'vs-ai') {
      s.startAiGame(players.length - 1)
    } else {
      s.startPassGame(players.map(p => p.name))
    }
  }

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col items-center justify-center p-6 overflow-hidden relative">
      <Confetti />

      <motion.div
        initial={{ scale: 0, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
        className="relative z-10 text-center"
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-8xl mb-6"
        >
          {isHuman ? '🏆' : '🤖'}
        </motion.div>

        <h2 className="text-gray-300 font-nunito text-2xl mb-2">
          {isHuman ? 'Gewonnen!' : 'Hat gewonnen!'}
        </h2>
        <h1 className="text-white font-fredoka font-bold text-6xl mb-4">
          {winner?.name}
        </h1>
        <p className="text-yellow-400 font-nunito text-xl mb-12">
          {isHuman ? '🌟 Toll gemacht! 🌟' : 'Aber du schaffst es nächstes Mal!'}
        </p>

        <div className="flex flex-col gap-4 w-full max-w-xs mx-auto">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handlePlayAgain}
            className="w-full bg-red-500 hover:bg-red-400 text-white font-fredoka font-bold text-2xl py-5 rounded-2xl shadow-lg shadow-red-600/30"
          >
            Nochmal spielen!
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={goToMenu}
            className="w-full bg-gray-700 hover:bg-gray-600 text-white font-fredoka font-bold text-xl py-4 rounded-2xl"
          >
            Hauptmenü
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}
