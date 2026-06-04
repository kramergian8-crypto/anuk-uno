import { motion } from 'framer-motion'
import type { CardColor } from '../types/game'

const COLORS: { color: CardColor; bg: string; label: string }[] = [
  { color: 'red', bg: 'bg-red-500 hover:bg-red-400', label: 'Rot' },
  { color: 'yellow', bg: 'bg-yellow-400 hover:bg-yellow-300', label: 'Gelb' },
  { color: 'green', bg: 'bg-green-500 hover:bg-green-400', label: 'Grün' },
  { color: 'blue', bg: 'bg-blue-500 hover:bg-blue-400', label: 'Blau' },
]

export function ColorPicker({ onPick }: { onPick: (c: CardColor) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-6"
    >
      <div className="bg-gray-900 rounded-3xl p-8 shadow-2xl max-w-xs w-full">
        <p className="text-white font-fredoka text-3xl text-center mb-6">Welche Farbe?</p>
        <div className="grid grid-cols-2 gap-4">
          {COLORS.map(({ color, bg, label }) => (
            <motion.button
              key={color}
              onClick={() => onPick(color)}
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.05 }}
              className={`${bg} rounded-2xl h-20 flex items-center justify-center shadow-lg transition-colors`}
            >
              <span className="text-white font-fredoka font-bold text-2xl">{label}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
