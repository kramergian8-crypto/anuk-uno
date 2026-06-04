import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { UnoCard } from '../components/UnoCard'
import { ColorPicker } from '../components/ColorPicker'
import { getTopCard, isPlayable } from '../logic/deck'
import type { CardColor } from '../types/game'

const ACTIVE_COLOR_BG: Record<string, string> = {
  red: 'bg-red-500',
  yellow: 'bg-yellow-400',
  green: 'bg-green-500',
  blue: 'bg-blue-500',
  black: 'bg-gray-700',
}

const UNO_SECONDS = 6

function AIHand({ count, name, isActive }: { count: number; name: string; isActive: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-1 px-3 py-2 rounded-2xl transition-all ${isActive ? 'bg-white/10 ring-2 ring-white/30' : ''}`}>
      <div className="flex">
        {Array.from({ length: Math.min(count, 8) }).map((_, i) => (
          <div key={i} className="w-8 h-12 bg-gray-800 border border-gray-700 rounded-lg -ml-2 first:ml-0 flex items-center justify-center">
            <span className="text-gray-600 font-fredoka text-xs font-bold">U</span>
          </div>
        ))}
        {count > 8 && <span className="text-gray-400 font-nunito text-sm ml-1 self-end">+{count - 8}</span>}
      </div>
      <span className={`font-nunito text-sm font-semibold ${isActive ? 'text-white' : 'text-gray-400'}`}>{name} ({count})</span>
    </div>
  )
}

export function GameScreen() {
  const {
    players, currentPlayerIndex, discardPile, deck, activeColor,
    phase, message, mode, direction,
    playCard, drawCard, chooseColor, callUno, goToMenu,
  } = useGameStore()

  const [unoFlash, setUnoFlash] = useState(false)
  const [unoCountdown, setUnoCountdown] = useState(UNO_SECONDS)
  const [unoCalled, setUnoCalled] = useState(false)
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const penaltyAppliedRef = useRef(false)

  const humanPlayer = mode === 'vs-ai' ? players[0] : players[currentPlayerIndex]
  const humanIndex = mode === 'vs-ai' ? 0 : currentPlayerIndex
  const isHumanTurn = currentPlayerIndex === humanIndex
  const topCard = discardPile.length > 0 ? getTopCard(discardPile) : null
  const aiPlayers = mode === 'vs-ai' ? players.slice(1) : []

  // Button nur zeigen wenn: 2 Karten, dran, noch nicht gerufen
  const showUnoBtn = (humanPlayer?.hand.length === 2) && isHumanTurn && !unoCalled

  // Countdown starten wenn Button erscheint, stoppen wenn er verschwindet
  useEffect(() => {
    if (showUnoBtn) {
      penaltyAppliedRef.current = false
      setUnoCountdown(UNO_SECONDS)
      if (countdownRef.current) clearInterval(countdownRef.current)
      countdownRef.current = setInterval(() => {
        setUnoCountdown(prev => {
          if (prev <= 1) {
            clearInterval(countdownRef.current!)
            countdownRef.current = null
            if (!penaltyAppliedRef.current) {
              penaltyAppliedRef.current = true
              useGameStore.getState().unoPenalty(humanIndex)
            }
            return UNO_SECONDS
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (countdownRef.current) { clearInterval(countdownRef.current); countdownRef.current = null }
      setUnoCountdown(UNO_SECONDS)
    }
    return () => { if (countdownRef.current) { clearInterval(countdownRef.current); countdownRef.current = null } }
  }, [showUnoBtn])

  // unoCalled zurücksetzen wenn Bedingungen sich ändern (anderer Zug / andere Kartenanzahl)
  useEffect(() => {
    if (!isHumanTurn || humanPlayer?.hand.length !== 2) {
      setUnoCalled(false)
    }
  }, [isHumanTurn, humanPlayer?.hand.length])

  useEffect(() => {
    const s = useGameStore.getState()
    if (s.mode === 'vs-ai' && s.players[s.currentPlayerIndex]?.isAI) {
      s.scheduleAiTurn?.()
    }
  }, [])

  if (!humanPlayer || !topCard) return null

  const handleUno = () => {
    penaltyAppliedRef.current = true
    if (countdownRef.current) { clearInterval(countdownRef.current); countdownRef.current = null }
    callUno(humanIndex)
    setUnoCalled(true)
    setUnoFlash(true)
    setTimeout(() => setUnoFlash(false), 1500)
  }

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex flex-col select-none">
      {/* Header */}
      <div className="flex items-center justify-between p-3 bg-black/20">
        <button onClick={goToMenu} className="text-gray-500 font-nunito text-sm px-3 py-1 rounded-lg bg-gray-800">
          ✕ Menü
        </button>
        <div className="flex items-center gap-2">
          <div className={`w-5 h-5 rounded-full shadow-md ${ACTIVE_COLOR_BG[activeColor]}`} />
          <span className="text-gray-400 font-nunito text-sm">Aktive Farbe</span>
        </div>
        <span className="text-gray-400 font-nunito text-base">{direction === 1 ? '↻' : '↺'}</span>
      </div>

      {/* AI players */}
      {mode === 'vs-ai' && (
        <div className="flex justify-around px-2 py-3 flex-wrap gap-2">
          {aiPlayers.map((p, i) => (
            <AIHand key={p.id} count={p.hand.length} name={p.name} isActive={currentPlayerIndex === i + 1} />
          ))}
        </div>
      )}

      {/* Pass-and-play player list */}
      {mode === 'pass-and-play' && (
        <div className="flex gap-2 px-3 py-2 overflow-x-auto">
          {players.map((p, i) => (
            <div key={p.id} className={`flex-shrink-0 px-3 py-1 rounded-full font-nunito text-sm font-semibold transition-all ${
              i === currentPlayerIndex ? 'bg-blue-500 text-white' : 'bg-gray-800 text-gray-400'
            }`}>
              {p.name} ({p.hand.length})
            </div>
          ))}
        </div>
      )}

      {/* Message */}
      <AnimatePresence mode="wait">
        {message && (
          <motion.div
            key={message}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mx-4 mt-2 bg-yellow-500/20 border border-yellow-500/40 rounded-xl px-4 py-2 text-center"
          >
            <span className="text-yellow-300 font-nunito font-semibold text-sm">{message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game center */}
      <div className="flex-1 flex items-center justify-center gap-8 px-4">
        {/* Draw pile */}
        <div className="flex flex-col items-center gap-2">
          <motion.div
            whileTap={isHumanTurn ? { scale: 0.93 } : {}}
            onClick={() => isHumanTurn && drawCard(humanIndex)}
            className={isHumanTurn ? 'cursor-pointer' : 'cursor-default opacity-40'}
          >
            <UnoCard card={{ id: 'draw', color: 'black', type: 'wild' }} faceDown />
          </motion.div>
          <span className="text-gray-500 font-nunito text-xs">{deck.length} Karten</span>
        </div>

        {/* Discard pile */}
        <div className="flex flex-col items-center gap-2">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={topCard.id}
              initial={{ scale: 0.6, rotate: -25, opacity: 0 }}
              animate={{ scale: 1, rotate: (Math.random() - 0.5) * 12, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 280, damping: 18 }}
            >
              <UnoCard card={{ ...topCard, color: topCard.chosenColor ?? topCard.color }} />
            </motion.div>
          </AnimatePresence>
          <span className="text-gray-500 font-nunito text-xs">Ablagestapel</span>
        </div>
      </div>

      {/* Turn indicator */}
      <div className="text-center py-2">
        <span className={`font-nunito text-sm font-semibold ${isHumanTurn ? 'text-green-400' : 'text-gray-500'}`}>
          {isHumanTurn
            ? (mode === 'pass-and-play' ? `${humanPlayer.name}, du bist dran!` : 'Du bist dran!')
            : `${players[currentPlayerIndex]?.name} denkt...`}
        </span>
      </div>

      {/* UNO button mit Countdown */}
      <AnimatePresence>
        {showUnoBtn && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="flex flex-col items-center gap-2 mb-2 px-4"
          >
            <button
              onClick={handleUno}
              className="bg-red-500 active:bg-red-600 text-white font-fredoka font-bold text-xl px-10 py-3 rounded-full shadow-lg shadow-red-600/40 animate-bounce"
            >
              🎉 UNO rufen!
            </button>
            {/* Countdown-Balken */}
            <div className="w-48 h-2 bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-red-500 rounded-full"
                initial={{ width: '100%' }}
                animate={{ width: `${(unoCountdown / UNO_SECONDS) * 100}%` }}
                transition={{ duration: 0.8 }}
              />
            </div>
            <span className="text-gray-500 font-nunito text-xs">{unoCountdown}s — sonst +2 Karten!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* UNO Flash-Overlay */}
      <AnimatePresence>
        {unoFlash && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.5 }}
            className="fixed inset-0 flex items-center justify-center z-40 pointer-events-none"
          >
            <div className="bg-red-500 px-12 py-8 rounded-3xl shadow-2xl">
              <p className="text-white font-fredoka font-bold text-7xl">UNO!</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Player hand */}
      <div className="bg-black/30 backdrop-blur-sm pt-3 pb-6 px-2">
        <div className="flex items-end gap-2 overflow-x-auto pb-2 px-2 min-h-[8rem]">
          {humanPlayer.hand.length === 0 ? (
            <p className="text-gray-400 font-nunito text-center w-full">Keine Karten mehr!</p>
          ) : (
            humanPlayer.hand.map(card => {
              const canPlay = isHumanTurn && isPlayable(card, topCard, activeColor)
              return (
                <UnoCard
                  key={card.id}
                  card={card}
                  playable={canPlay}
                  onClick={canPlay ? () => playCard(card, humanIndex) : undefined}
                />
              )
            })
          )}
        </div>
        <div className="text-center mt-1">
          <span className="text-gray-500 font-nunito text-xs">{humanPlayer.hand.length} Karten auf der Hand</span>
        </div>
      </div>

      {/* Color picker overlay */}
      {phase === 'color-pick' && (
        <ColorPicker onPick={(c: CardColor) => chooseColor(c)} />
      )}
    </div>
  )
}
