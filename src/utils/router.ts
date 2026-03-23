import dataset from '../data/metro_dataset.json'
import type { Station, Line, RouteResult, RouteStep } from './types'

const stations: Station[] = dataset.stations as Station[]

// Ordered station lists per line (index = position, used for direction detection)
const LINE_ORDER: Record<Line, string[]> = {
  green: [
    'Angrignon', 'Monk', 'Jolicoeur', 'Verdun', "De l'Église", 'LaSalle',
    'Charlevoix', 'Lionel-Groulx', 'Atwater', 'Guy-Concordia', 'Peel',
    'McGill', 'Place-des-Arts', 'Saint-Laurent', 'Berri-UQAM', 'Beaudry',
    'Papineau', 'Frontenac', 'Préfontaine', 'Joliette', 'Pie-IX', 'Viau',
    'Assomption', 'Cadillac', 'Langelier', 'Radisson', 'Honoré-Beaugrand',
  ],
  orange: [
    'Côte-Vertu', 'Du Collège', 'De la Savane', 'Namur', 'Plamondon',
    'Côte-Sainte-Catherine', 'Snowdon', 'Villa-Maria', 'Vendôme',
    'Place-Saint-Henri', 'Lionel-Groulx', 'Georges-Vanier', "Lucien-L'Allier",
    'Bonaventure', 'Square-Victoria', "Place-d'Armes", 'Champ-de-Mars',
    'Berri-UQAM', 'Sherbrooke', 'Mont-Royal', 'Laurier', 'Rosemont',
    'Beaubien', 'Jean-Talon', 'Jarry', 'Crémazie', 'Sauvé', 'Henri-Bourassa',
    'Cartier', 'De la Concorde', 'Montmorency',
  ],
  blue: [
    'Snowdon', 'Côte-des-Neiges', 'Université-de-Montréal', 'Édouard-Montpetit',
    'Outremont', 'Acadie', 'Parc', 'De Castelnau', 'Jean-Talon',
    'Fabre', "D'Iberville", 'Saint-Michel',
  ],
  yellow: ['Berri-UQAM', 'Jean-Drapeau', 'Longueuil'],
}

// Map station name → Station object
const stationMap = new Map<string, Station>(
  stations.map(s => [s.station, s])
)

// Get all lines a station is on
export function getLinesForStation(name: string): Line[] {
  return stationMap.get(name)?.lines.map(l => l.line) ?? []
}

// Get all station names
export function getAllStationNames(): string[] {
  return stations.map(s => s.station)
}

// Get terminal name for a direction given line + origin index vs destination index
function getTerminal(line: Line, origin: string, destination: string): string | null {
  const order = LINE_ORDER[line]
  const oIdx = order.indexOf(origin)
  const dIdx = order.indexOf(destination)
  if (oIdx === -1 || dIdx === -1) return null
  return dIdx > oIdx ? order[order.length - 1] : order[0]
}

function getDirection(stationName: string, line: Line, terminal: string) {
  const station = stationMap.get(stationName)
  if (!station) return undefined
  const lineData = station.lines.find(l => l.line === line)
  return lineData?.directions.find(d => d.terminal === terminal)
}

function getExitCars(stationName: string, line: Line, terminal: string) {
  return getDirection(stationName, line, terminal)?.exit_cars ?? []
}

function getElevatorCars(stationName: string, line: Line, terminal: string) {
  return getDirection(stationName, line, terminal)?.elevator_cars ?? []
}

// Dijkstra node
interface DNode {
  station: string
  line: Line
  prev: DNode | null
  transfers: number
  stops: number
  // cost = transfers * TRANSFER_PENALTY + stops
  cost: number
}

// A transfer penalty equivalent to more stops than any single line has,
// ensuring we always prefer fewer transfers over fewer stops.
const TRANSFER_PENALTY = 100

function dijkstra(origin: string, destination: string): DNode | null {
  if (origin === destination) return null

  // Simple priority queue using a sorted array (dataset is small enough)
  const visited = new Set<string>()
  const queue: DNode[] = []

  const enqueue = (node: DNode) => {
    queue.push(node)
    queue.sort((a, b) => a.cost - b.cost)
  }

  for (const line of getLinesForStation(origin)) {
    enqueue({ station: origin, line, prev: null, transfers: 0, stops: 0, cost: 0 })
  }

  while (queue.length > 0) {
    const current = queue.shift()!
    const key = `${current.station}:${current.line}`
    if (visited.has(key)) continue
    visited.add(key)

    if (current.station === destination) return current

    const order = LINE_ORDER[current.line]
    const idx = order.indexOf(current.station)
    if (idx === -1) continue

    // Neighbours on same line (both directions)
    for (const next of [order[idx - 1], order[idx + 1]]) {
      if (!next) continue
      const nextKey = `${next}:${current.line}`
      if (!visited.has(nextKey)) {
        const stops = current.stops + 1
        enqueue({
          station: next,
          line: current.line,
          prev: current,
          transfers: current.transfers,
          stops,
          cost: current.transfers * TRANSFER_PENALTY + stops,
        })
      }
    }

    // Transfer to other lines at this station (costs TRANSFER_PENALTY, no extra stop)
    for (const line of getLinesForStation(current.station)) {
      if (line === current.line) continue
      const transferKey = `${current.station}:${line}`
      if (!visited.has(transferKey)) {
        const transfers = current.transfers + 1
        enqueue({
          station: current.station,
          line,
          prev: current,
          transfers,
          stops: current.stops,
          cost: transfers * TRANSFER_PENALTY + current.stops,
        })
      }
    }
  }

  return null
}

function reconstructPath(node: DNode): DNode[] {
  const path: DNode[] = []
  let current: DNode | null = node
  while (current) {
    path.unshift(current)
    current = current.prev
  }
  return path
}

export function findRoute(origin: string, destination: string): RouteResult | null {
  if (origin === destination) return null

  const endNode = dijkstra(origin, destination)
  if (!endNode) return null

  const path = reconstructPath(endNode)

  // Group path into legs — a new leg starts when the line changes
  const steps: RouteStep[] = []
  let legStartIdx = 0

  for (let i = 1; i <= path.length; i++) {
    const isLast = i === path.length
    const lineChanged = !isLast && path[i].line !== path[legStartIdx].line

    if (isLast || lineChanged) {
      const legLine = path[legStartIdx].line
      const boardStation = path[legStartIdx].station
      // Last station in this leg is either i-1 (line changed) or i-1 (end of path)
      const exitStation = path[i - 1].station
      const terminal = getTerminal(legLine, boardStation, exitStation)

      if (terminal) {
        const exitCars = getExitCars(exitStation, legLine, terminal)
        const elevatorCars = getElevatorCars(exitStation, legLine, terminal)
        const step: RouteStep = {
          boardAt: boardStation,
          terminal,
          line: legLine,
          exitCars,
          elevatorCars,
        }
        if (!isLast) step.transferAt = exitStation
        steps.push(step)
      }

      // Next leg starts at the transfer node (path[i]), not path[i-1]
      legStartIdx = i
    }
  }

  return { steps, totalSteps: endNode.stops }
}

// For disambiguation: get lines shared between two stations
export function getRouteOptions(origin: string, destination: string): Line[] {
  const originLines = getLinesForStation(origin)
  const destLines = getLinesForStation(destination)
  return originLines.filter(l => destLines.includes(l))
}
