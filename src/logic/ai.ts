import type { Card, CardColor, Difficulty, Player } from '../types/game'
import { isPlayable } from './deck'

export function aiChooseCard(
  hand: Card[],
  topCard: Card,
  activeColor: CardColor,
  difficulty: Difficulty,
  players: Player[],
  currentIndex: number
): Card | null {
  const playable = hand.filter(c => isPlayable(c, topCard, activeColor))
  if (playable.length === 0) return null

  if (difficulty === 'easy') {
    return playable[Math.floor(Math.random() * playable.length)]
  }

  if (difficulty === 'medium') {
    // Prefer action cards if someone has few cards
    const otherMin = Math.min(...players.filter((_, i) => i !== currentIndex).map(p => p.hand.length))
    if (otherMin <= 3) {
      const action = playable.find(c => c.type === 'skip' || c.type === 'draw2' || c.type === 'wild4' || c.type === 'reverse')
      if (action) return action
    }
    // Prefer matching color to clear hand faster
    const sameColor = playable.filter(c => c.color === activeColor && c.color !== 'black')
    if (sameColor.length > 0) return sameColor[0]
    return playable[0]
  }

  // Hard: strategic
  const otherMin = Math.min(...players.filter((_, i) => i !== currentIndex).map(p => p.hand.length))

  // If someone is winning, attack
  if (otherMin <= 2) {
    const wild4 = playable.find(c => c.type === 'wild4')
    if (wild4) return wild4
    const draw2 = playable.find(c => c.type === 'draw2')
    if (draw2) return draw2
    const skip = playable.find(c => c.type === 'skip')
    if (skip) return skip
  }

  // Prefer numbers to reduce hand value, avoid wasting wilds
  const numbers = playable.filter(c => c.type === 'number')
  if (numbers.length > 0) {
    // Play highest number to reduce score
    return numbers.sort((a, b) => (b.value ?? 0) - (a.value ?? 0))[0]
  }

  // Non-wild actions
  const nonWild = playable.filter(c => c.color !== 'black')
  if (nonWild.length > 0) return nonWild[0]

  return playable[0]
}

export function aiChooseColor(hand: Card[]): CardColor {
  const counts: Record<string, number> = { red: 0, yellow: 0, green: 0, blue: 0 }
  for (const c of hand) {
    if (c.color !== 'black') counts[c.color]++
  }
  return (Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0] as CardColor) || 'red'
}
