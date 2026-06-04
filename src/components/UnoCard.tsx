import { motion } from 'framer-motion'
import type { Card } from '../types/game'

const COLOR_BG: Record<string, string> = {
  red: 'bg-red-500',
  yellow: 'bg-yellow-400',
  green: 'bg-green-500',
  blue: 'bg-blue-500',
  black: 'bg-gray-900',
}

const COLOR_BORDER: Record<string, string> = {
  red: 'border-red-300',
  yellow: 'border-yellow-200',
  green: 'border-green-300',
  blue: 'border-blue-300',
  black: 'border-gray-600',
}

const COLOR_SHADOW: Record<string, string> = {
  red: 'shadow-red-600/60',
  yellow: 'shadow-yellow-500/60',
  green: 'shadow-green-600/60',
  blue: 'shadow-blue-600/60',
  black: 'shadow-gray-700/60',
}

function CardContent({ card }: { card: Card }) {
  if (card.type === 'number') {
    return <span className="text-white font-fredoka font-bold text-4xl drop-shadow-md leading-none">{card.value}</span>
  }
  if (card.type === 'skip') return <span className="text-white text-4xl">🚫</span>
  if (card.type === 'reverse') return <span className="text-white text-4xl">↩️</span>
  if (card.type === 'draw2') return (
    <div className="flex flex-col items-center leading-none">
      <span className="text-white font-fredoka font-bold text-3xl">+2</span>
    </div>
  )
  if (card.type === 'wild') return (
    <div className="grid grid-cols-2 gap-0.5 w-8 h-8">
      <div className="bg-red-500 rounded-tl-full" />
      <div className="bg-yellow-400 rounded-tr-full" />
      <div className="bg-blue-500 rounded-bl-full" />
      <div className="bg-green-500 rounded-br-full" />
    </div>
  )
  if (card.type === 'wild4') return (
    <div className="flex flex-col items-center">
      <div className="grid grid-cols-2 gap-0.5 w-6 h-6 mb-1">
        <div className="bg-red-500 rounded-tl-full" />
        <div className="bg-yellow-400 rounded-tr-full" />
        <div className="bg-blue-500 rounded-bl-full" />
        <div className="bg-green-500 rounded-br-full" />
      </div>
      <span className="text-white font-fredoka font-bold text-xl leading-none">+4</span>
    </div>
  )
  return null
}

interface Props {
  card: Card
  playable?: boolean
  onClick?: () => void
  small?: boolean
  faceDown?: boolean
}

export function UnoCard({ card, playable, onClick, small, faceDown }: Props) {
  const color = faceDown ? 'black' : card.color
  const size = small ? 'w-14 h-20' : 'w-20 h-28'

  if (faceDown) {
    return (
      <div className={`${size} rounded-2xl bg-gray-900 border-2 border-gray-700 flex items-center justify-center shadow-lg flex-shrink-0`}>
        <div className="w-4/5 h-4/5 rounded-xl border-2 border-gray-600 flex items-center justify-center">
          <span className="text-white font-fredoka font-bold text-xl">UNO</span>
        </div>
      </div>
    )
  }

  return (
    <motion.button
      onClick={onClick ?? undefined}
      disabled={!onClick}
      whileHover={playable && onClick ? { y: -14, scale: 1.08 } : {}}
      whileTap={playable && onClick ? { scale: 0.95 } : {}}
      className={`
        ${size} rounded-2xl ${COLOR_BG[color]} border-4 ${COLOR_BORDER[color]}
        flex items-center justify-center shadow-xl ${COLOR_SHADOW[color]}
        flex-shrink-0 relative overflow-hidden
        ${playable && onClick ? 'cursor-pointer ring-4 ring-white/70 ring-offset-2 ring-offset-transparent' : ''}
        ${!playable ? 'opacity-40' : ''}
        ${!onClick ? 'pointer-events-none cursor-default' : ''}
        transition-all duration-150
      `}
    >
      {/* Oval inner */}
      <div className={`absolute inset-2 rounded-full ${COLOR_BG[color]} opacity-30 rotate-45 scale-150`} />
      <div className="relative z-10 flex items-center justify-center">
        <CardContent card={card} />
      </div>
      {/* Corner values */}
      {card.type === 'number' && (
        <>
          <span className="absolute top-1 left-2 text-white/80 font-fredoka text-xs font-bold">{card.value}</span>
          <span className="absolute bottom-1 right-2 text-white/80 font-fredoka text-xs font-bold rotate-180">{card.value}</span>
        </>
      )}
    </motion.button>
  )
}
