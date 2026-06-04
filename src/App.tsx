import React from 'react'
import { useGameStore } from './store/gameStore'
import { MainMenu } from './screens/MainMenu'
import { AiSetup } from './screens/AiSetup'
import { PassSetup } from './screens/PassSetup'
import { RulesScreen } from './screens/RulesScreen'
import { GameScreen } from './screens/GameScreen'
import { HandoverScreen } from './screens/HandoverScreen'
import { WinnerScreen } from './screens/WinnerScreen'
import { AnimatePresence, motion } from 'framer-motion'

export default function App() {
  const phase = useGameStore(s => s.phase)

  const screens: Record<string, React.ReactElement> = {
    menu: <MainMenu />,
    'ai-setup': <AiSetup />,
    'pass-setup': <PassSetup />,
    rules: <RulesScreen />,
    playing: <GameScreen />,
    'color-pick': <GameScreen />,
    handover: <HandoverScreen />,
    won: <WinnerScreen />,
  }

  return (
    <div className="max-w-md mx-auto min-h-screen overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={phase}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {screens[phase] ?? <MainMenu />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
