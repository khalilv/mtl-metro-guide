export type Line = 'green' | 'orange' | 'blue' | 'yellow'

export interface ExitCar {
  car: number
  note?: string
}

export interface Direction {
  terminal: string
  elevator_cars: number[]
  exit_cars: ExitCar[]
}

export interface LineData {
  line: Line
  directions: Direction[]
}

export interface Station {
  station: string
  slug: string
  lines: LineData[]
}

export interface RouteStep {
  boardAt: string
  terminal: string
  line: Line
  exitCars: ExitCar[]
  elevatorCars: number[]
  transferAt?: string
}

export interface RouteResult {
  steps: RouteStep[]
  totalSteps: number
}
