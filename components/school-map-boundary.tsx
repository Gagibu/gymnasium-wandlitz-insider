"use client"

import { Component, type ReactNode } from "react"

// Keeps an error inside the school map from taking the whole page down: the rest of the page stays, the map shows a
// short note with a button to try again (mounts the map anew).

interface State {
  error: Error | null
  attempt: number
}

export class SchoolMapBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null, attempt: 0 }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error }
  }

  componentDidCatch(error: Error) {
    console.error("Schulplan:", error)
  }

  render() {
    if (!this.state.error) return <div key={this.state.attempt}>{this.props.children}</div>
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center" role="alert">
        <p className="font-semibold text-foreground">Der Schulplan konnte nicht angezeigt werden.</p>
        <p className="mt-1 text-sm text-muted-foreground">Bitte versuche es noch einmal oder lade die Seite neu.</p>
        <button
          type="button"
          onClick={() => this.setState((s) => ({ error: null, attempt: s.attempt + 1 }))}
          className="mt-4 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Erneut versuchen
        </button>
      </div>
    )
  }
}
