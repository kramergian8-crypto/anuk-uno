export type CardColor = 'red' | 'yellow' | 'green' | 'blue' | 'black'
export type CardType = 'number' | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild4'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type GameMode = 'vs-ai' | 'pass-and-play'
export type GamePhase = 'menu' | 'ai-setup' | 'pass-setup' | 'rules' | 'handover' | 'playing' | 'color-pick' | 'won'

export interface Card {
  id: string
  color: CardColor
  type: CardType
  value?: number
  chosenColor?: CardColor
}

export interface Player {
  id: string
  name: string
  isAI: boolean
  hand: Card[]
  hasCalledUno: boolean
}

export interface SpecialRules {
  zeroSwap: boolean
  sevenSwap: boolean
  stackDraw2: boolean
  stackDraw4: boolean
  noBluff: boolean
  jumpIn: boolean
  drawUntilPlayable: boolean
  unoPenalty: boolean
  scoreMode: boolean
}

export const DEFAULT_SPECIAL_RULES: SpecialRules = {
  zeroSwap: false,
  sevenSwap: false,
  stackDraw2: false,
  stackDraw4: false,
  noBluff: true,
  jumpIn: false,
  drawUntilPlayable: false,
  unoPenalty: true,
  scoreMode: false,
}

export interface GameState {
  phase: GamePhase
  mode: GameMode
  difficulty: Difficulty
  specialRules: SpecialRules
  players: Player[]
  currentPlayerIndex: number
  direction: 1 | -1
  deck: Card[]
  discardPile: Card[]
  activeColor: CardColor
  drawStack: number
  winner: Player | null
  pendingColorPickCard: Card | null
  message: string
  unoCalled: boolean
}
