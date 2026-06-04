import type { Card, CardColor } from '../types/game'

const COLORS: CardColor[] = ['red', 'yellow', 'green', 'blue']

function uid() {
  return Math.random().toString(36).slice(2, 9)
}

export function createDeck(): Card[] {
  const cards: Card[] = []

  for (const color of COLORS) {
    // 0 once, 1-9 twice
    cards.push({ id: uid(), color, type: 'number', value: 0 })
    for (let n = 1; n <= 9; n++) {
      cards.push({ id: uid(), color, type: 'number', value: n })
      cards.push({ id: uid(), color, type: 'number', value: n })
    }
    // Action cards x2 each
    for (let i = 0; i < 2; i++) {
      cards.push({ id: uid(), color, type: 'skip' })
      cards.push({ id: uid(), color, type: 'reverse' })
      cards.push({ id: uid(), color, type: 'draw2' })
    }
  }

  // Black cards x4 each
  for (let i = 0; i < 4; i++) {
    cards.push({ id: uid(), color: 'black', type: 'wild' })
    cards.push({ id: uid(), color: 'black', type: 'wild4' })
  }

  return cards
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function dealHands(deck: Card[], playerCount: number, cardsEach = 7): { hands: Card[][], remaining: Card[] } {
  const d = [...deck]
  const hands: Card[][] = Array.from({ length: playerCount }, () => [])
  for (let i = 0; i < cardsEach; i++) {
    for (let p = 0; p < playerCount; p++) {
      hands[p].push(d.pop()!)
    }
  }
  return { hands, remaining: d }
}

export function isPlayable(card: Card, topCard: Card, activeColor: CardColor): boolean {
  if (card.color === 'black') return true
  if (card.color === activeColor) return true
  // Same action type (skip, reverse, draw2) — but NOT number, numbers must match by value
  if (card.type !== 'number' && card.type === topCard.type) return true
  // Same number value
  if (card.type === 'number' && topCard.type === 'number' && card.value === topCard.value) return true
  return false
}

export function getTopCard(discard: Card[]): Card {
  return discard[discard.length - 1]
}
