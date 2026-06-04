import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import type { SpecialRules } from '../types/game'

const RULE_LIST: { key: keyof SpecialRules; label: string; desc: string; emoji: string }[] = [
  { key: 'zeroSwap', emoji: '0️⃣', label: 'Null-Tausch', desc: 'Wer eine 0 spielt, tauscht mit dem nächsten Spieler' },
  { key: 'sevenSwap', emoji: '7️⃣', label: 'Sieben-Tausch', desc: 'Wer eine 7 spielt, darf Karten tauschen' },
  { key: 'stackDraw2', emoji: '📚', label: '+2 Stapeln', desc: '+2 kann mit einem weiteren +2 gekontert werden' },
  { key: 'stackDraw4', emoji: '🃏', label: '+4 Stapeln', desc: '+4 kann mit einem +4 gekontert werden' },
  { key: 'noBluff', emoji: '🎭', label: 'Kein Bluff bei +4', desc: '+4 nur spielen wenn keine passende Karte vorhanden' },
  { key: 'jumpIn', emoji: '⚡', label: 'Sprung-In', desc: 'Gleiche Karte? Sofort spielen – auch außer der Reihe!' },
  { key: 'drawUntilPlayable', emoji: '🃏', label: 'Ziehen bis spielbar', desc: 'Karten ziehen bis eine spielbare dabei ist' },
  { key: 'unoPenalty', emoji: '⚠️', label: 'UNO-Strafe', desc: 'UNO vergessen? 2 Strafkarten ziehen!' },
  { key: 'scoreMode', emoji: '🏆', label: 'Punkte zählen', desc: 'Punkte pro Runde – wer 500 erreicht gewinnt das Spiel' },
]

export function RulesScreen() {
  const { specialRules, toggleSpecialRule, setPhase } = useGameStore()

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
        Sonderregeln
      </motion.h1>
      <p className="text-gray-400 font-nunito mb-8">Tippe um eine Regel an/auszuschalten</p>

      <div className="flex flex-col gap-3">
        {RULE_LIST.map(({ key, label, desc, emoji }, i) => (
          <motion.button
            key={key}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.05 * i }}
            onClick={() => toggleSpecialRule(key)}
            className={`flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all ${
              specialRules[key]
                ? 'bg-green-600/20 border-green-500'
                : 'bg-gray-800 border-gray-700'
            }`}
          >
            <span className="text-3xl flex-shrink-0">{emoji}</span>
            <div className="flex-1">
              <div className={`font-fredoka font-bold text-lg ${specialRules[key] ? 'text-green-400' : 'text-gray-300'}`}>{label}</div>
              <div className="text-gray-500 font-nunito text-sm">{desc}</div>
            </div>
            <div className={`w-12 h-7 rounded-full transition-all flex items-center px-1 flex-shrink-0 ${specialRules[key] ? 'bg-green-500 justify-end' : 'bg-gray-600 justify-start'}`}>
              <div className="w-5 h-5 bg-white rounded-full shadow-md" />
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
