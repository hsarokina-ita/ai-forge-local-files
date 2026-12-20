export type GoalStatus = 'hanna' | 'agent' | 'blocked'

export type Goal = { title: string; status: GoalStatus; note?: string }

export type Goals = { goals: Goal[]; error: string | null }

declare module 'claude-code' {
  interface PluginState {
    personal: { goals: Shaped<Goals> }
  }
}
