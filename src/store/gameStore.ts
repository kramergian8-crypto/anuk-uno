import { create } from 'zustand'
import type { Card, CardColor, Difficulty, GameMode, GamePhase, GameState, Player, SpecialRules } from '../types/game'
import { DEFAULT_SPECIAL_RULES } from '../types/game'
import { createDeck, dealHands, getTopCard, isPlayable, shuffle } from '../logic/deck'
import { aiChooseCard, aiChooseColor } from '../logic/ai'

interface GameStore extends GameState {
  setPhase: (p: GamePhase) => void
  setMode: (m: GameMode) => void
  setDifficulty: (d: Difficulty) => void
  toggleSpecialRule: (key: keyof SpecialRules) => void
  startAiGame: (aiCount: number) => void
  startPassGame: (names: string[]) => void
  playCard: (card: Card, playerIndex: number) => void
  drawCard: (playerIndex: number) => void
  chooseColor: (color: CardColor) => void
  callUno: (playerIndex: number) => void
  unoPenalty: (playerIndex: number) => void
  nextTurn: () => void
  goToMenu: () => void
  scheduleAiTurn: (() => void) | undefined
}

function nextIdx(current: number, direction: 1 | -1, count: number, skip = 0): number {
  return ((current + direction * (1 + skip)) % count + count) % count
}

function recheckDeck(state: GameState): { deck: Card[], discardPile: Card[] } {
  let deck = state.deck
  let discardPile = state.discardPile
  if (deck.length < 4) {
    const top = discardPile[discardPile.length - 1]
    deck = shuffle(discardPile.slice(0, -1))
    discardPile = [top]
  }
  return { deck, discardPile }
}

export const useGameStore = create<GameStore>((set, get) => ({
  phase: 'menu',
  mode: 'vs-ai',
  difficulty: 'easy',
  specialRules: { ...DEFAULT_SPECIAL_RULES },
  players: [],
  currentPlayerIndex: 0,
  direction: 1,
  deck: [],
  discardPile: [],
  activeColor: 'red',
  drawStack: 0,
  winner: null,
  pendingColorPickCard: null,
  message: '',
  unoCalled: false,

  setPhase: (phase) => set({ phase }),
  setMode: (mode) => set({ mode }),
  setDifficulty: (difficulty) => set({ difficulty }),
  toggleSpecialRule: (key) => set(s => ({ specialRules: { ...s.specialRules, [key]: !s.specialRules[key] } })),
  goToMenu: () => set({ phase: 'menu', winner: null, players: [], drawStack: 0, pendingColorPickCard: null }),

  startAiGame: (aiCount) => {
    const deck = shuffle(createDeck())
    const names = ['Du', 'Robo-Max', 'Clever-Lisa', 'Turbo-Tom']
    const count = 1 + aiCount
    const { hands, remaining } = dealHands(deck, count)

    // Find first non-black start card
    let startIdx = remaining.length - 1
    while (remaining[startIdx]?.color === 'black') startIdx--
    const startCard = remaining.splice(startIdx, 1)[0]

    const players: Player[] = names.slice(0, count).map((name, i) => ({
      id: `p${i}`, name, isAI: i !== 0, hand: hands[i], hasCalledUno: false,
    }))

    set({
      phase: 'playing', mode: 'vs-ai', players,
      deck: remaining, discardPile: [startCard],
      activeColor: startCard.color as CardColor,
      currentPlayerIndex: 0, direction: 1,
      drawStack: 0, winner: null, pendingColorPickCard: null, unoCalled: false,
      message: 'Du bist dran!',
    })
  },

  startPassGame: (names) => {
    const deck = shuffle(createDeck())
    const { hands, remaining } = dealHands(deck, names.length)

    let startIdx = remaining.length - 1
    while (remaining[startIdx]?.color === 'black') startIdx--
    const startCard = remaining.splice(startIdx, 1)[0]

    const players: Player[] = names.map((name, i) => ({
      id: `p${i}`, name, isAI: false, hand: hands[i], hasCalledUno: false,
    }))

    set({
      phase: 'handover', mode: 'pass-and-play', players,
      deck: remaining, discardPile: [startCard],
      activeColor: startCard.color as CardColor,
      currentPlayerIndex: 0, direction: 1,
      drawStack: 0, winner: null, pendingColorPickCard: null, unoCalled: false,
      message: '',
    })
  },

  playCard: (card, playerIndex) => {
    const s = get()
    if (s.currentPlayerIndex !== playerIndex) return
    const topCard = getTopCard(s.discardPile)
    if (!isPlayable(card, topCard, s.activeColor)) return

    const players = s.players.map(p => ({ ...p, hand: [...p.hand] }))
    const player = players[playerIndex]
    player.hand = player.hand.filter(c => c.id !== card.id)

    // Check win
    if (player.hand.length === 0) {
      set({ players, discardPile: [...s.discardPile, card], phase: 'won', winner: player })
      return
    }

    // UNO check
    if (player.hand.length === 1) {
      player.hasCalledUno = false
    }

    let { deck, discardPile } = recheckDeck({ ...s, discardPile: [...s.discardPile, card] })
    discardPile = [...discardPile]

    // Wild cards: open color picker
    if (card.type === 'wild' || card.type === 'wild4') {
      if (s.mode === 'vs-ai' && playerIndex !== 0) {
        const chosenColor = aiChooseColor(player.hand)
        card = { ...card, chosenColor }
        discardPile[discardPile.length - 1] = card
        const ni = nextIdx(playerIndex, s.direction, players.length, card.type === 'wild4' ? 1 : 0)
        if (card.type === 'wild4') {
          const drawPlayers = players.map(p => ({ ...p }))
          const targetPlayer = drawPlayers[nextIdx(playerIndex, s.direction, players.length)]
          for (let i = 0; i < 4; i++) targetPlayer.hand.push(deck.pop()!)
          set({ players: drawPlayers, deck, discardPile, activeColor: chosenColor, currentPlayerIndex: ni, message: `${targetPlayer.name} zieht 4!` })
        } else {
          set({ players, deck, discardPile, activeColor: chosenColor, currentPlayerIndex: ni, message: '' })
        }
        get().scheduleAiTurn?.()
        return
      }
      set({ players, deck, discardPile, pendingColorPickCard: card, phase: 'color-pick' })
      return
    }

    // Apply effects
    let skip = 0
    let extraDraw = 0
    let newDirection = s.direction
    let drawTarget = -1
    let message = ''

    if (card.type === 'skip') {
      skip = 1
      const skipped = players[nextIdx(playerIndex, s.direction, players.length)]
      message = `${skipped.name} wird gesperrt!`
    }
    if (card.type === 'reverse') {
      newDirection = (s.direction * -1) as 1 | -1
      message = 'Richtung gewechselt!'
      if (players.length === 2) skip = 1
    }
    if (card.type === 'draw2') {
      const stackTotal = s.specialRules.stackDraw2 ? s.drawStack + 2 : 2
      drawTarget = nextIdx(playerIndex, newDirection, players.length)
      extraDraw = stackTotal
      skip = 1
      message = `${players[drawTarget].name} zieht ${extraDraw}!`
    }

    // Special rules: 0 swap
    if (card.type === 'number' && card.value === 0 && s.specialRules.zeroSwap) {
      const nextP = players[nextIdx(playerIndex, newDirection, players.length)]
      const tmp = player.hand
      player.hand = nextP.hand
      nextP.hand = tmp
      message = `${player.name} und ${nextP.name} tauschen Karten!`
    }

    if (extraDraw > 0 && drawTarget >= 0) {
      for (let i = 0; i < extraDraw; i++) {
        if (deck.length === 0) {
          const reshuffled = recheckDeck({ ...s, deck, discardPile })
          deck = reshuffled.deck
          discardPile = reshuffled.discardPile
        }
        players[drawTarget].hand.push(deck.pop()!)
      }
    }

    const ni = nextIdx(playerIndex, newDirection, players.length, skip)
    set({ players, deck, discardPile, direction: newDirection, currentPlayerIndex: ni, activeColor: card.color, drawStack: 0, message, unoCalled: false })

    if (s.mode === 'vs-ai' && players[ni].isAI) {
      get().scheduleAiTurn?.()
    } else if (s.mode === 'pass-and-play') {
      set({ phase: 'handover' })
    }
  },

  drawCard: (playerIndex) => {
    const s = get()
    if (s.currentPlayerIndex !== playerIndex) return
    const { deck, discardPile } = recheckDeck(s)
    const card = deck[deck.length - 1]
    const newDeck = deck.slice(0, -1)
    const players = s.players.map(p => ({ ...p, hand: [...p.hand] }))
    players[playerIndex].hand.push(card)

    const topCard = getTopCard(discardPile)
    const ni = nextIdx(playerIndex, s.direction, players.length)

    if (!isPlayable(card, topCard, s.activeColor) || s.specialRules.drawUntilPlayable === false) {
      set({ players, deck: newDeck, discardPile, currentPlayerIndex: ni, message: '' })
      if (s.mode === 'pass-and-play') set({ phase: 'handover' })
      else if (players[ni].isAI) get().scheduleAiTurn?.()
    } else {
      set({ players, deck: newDeck, discardPile, message: 'Karte gezogen — du kannst sie spielen!' })
    }
  },

  chooseColor: (color) => {
    const s = get()
    const card = s.pendingColorPickCard
    if (!card) return
    const finalCard = { ...card, chosenColor: color }
    const discardPile = [...s.discardPile.slice(0, -1), finalCard]

    let skip = 0
    let extraDraw = 0
    let drawTarget = -1
    let message = ''
    let { deck } = s
    const players = s.players.map(p => ({ ...p, hand: [...p.hand] }))

    if (card.type === 'wild4') {
      drawTarget = nextIdx(s.currentPlayerIndex, s.direction, players.length)
      extraDraw = 4
      skip = 1
      message = `${players[drawTarget].name} zieht 4!`
      for (let i = 0; i < extraDraw; i++) players[drawTarget].hand.push(deck.pop()!)
    }

    const ni = nextIdx(s.currentPlayerIndex, s.direction, players.length, skip)
    set({ players, deck, discardPile, activeColor: color, pendingColorPickCard: null, phase: 'playing', currentPlayerIndex: ni, message })

    if (s.mode === 'pass-and-play') set({ phase: 'handover' })
    else if (players[ni].isAI) get().scheduleAiTurn?.()
  },

  callUno: (playerIndex) => {
    const s = get()
    const players = s.players.map(p => ({ ...p }))
    players[playerIndex].hasCalledUno = true
    set({ players, unoCalled: true })
  },

  unoPenalty: (playerIndex) => {
    const s = get()
    const { deck, discardPile } = recheckDeck(s)
    const newDeck = [...deck]
    const players = s.players.map(p => ({ ...p, hand: [...p.hand] }))
    players[playerIndex].hand.push(newDeck.pop()!)
    players[playerIndex].hand.push(newDeck.pop()!)
    set({ players, deck: newDeck, discardPile, message: '⚠️ UNO vergessen! +2 Karten!' })
  },

  nextTurn: () => {
    // Used for pass-and-play to show next player's handover screen
    set({ phase: 'handover' })
  },

  scheduleAiTurn: undefined as unknown as (() => void) | undefined,
}))

// Attach AI scheduler after store creation
const store = useGameStore
let aiTimer: ReturnType<typeof setTimeout> | null = null

function scheduleAiTurn() {
  if (aiTimer) clearTimeout(aiTimer)
  const s = store.getState()
  const player = s.players[s.currentPlayerIndex]
  if (!player?.isAI) return

  const delay = s.difficulty === 'easy' ? 900 : s.difficulty === 'medium' ? 1300 : 1800

  aiTimer = setTimeout(() => {
    const st = store.getState()
    const p = st.players[st.currentPlayerIndex]
    if (!p?.isAI || st.phase !== 'playing') return

    const topCard = getTopCard(st.discardPile)
    const card = aiChooseCard(p.hand, topCard, st.activeColor, st.difficulty, st.players, st.currentPlayerIndex)

    if (card) {
      store.getState().playCard(card, st.currentPlayerIndex)
    } else {
      store.getState().drawCard(st.currentPlayerIndex)
    }
  }, delay)
}

useGameStore.setState({ scheduleAiTurn })
