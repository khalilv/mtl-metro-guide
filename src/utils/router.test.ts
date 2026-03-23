import { describe, it, expect } from 'vitest'
import { findRoute, getLinesForStation, getAllStationNames } from './router'

describe('getAllStationNames', () => {
  it('returns 68 stations', () => {
    expect(getAllStationNames().length).toBe(68)
  })
})

describe('getLinesForStation', () => {
  it('Berri-UQAM is on green, orange and yellow', () => {
    const lines = getLinesForStation('Berri-UQAM')
    expect(lines).toContain('green')
    expect(lines).toContain('orange')
    expect(lines).toContain('yellow')
  })

  it('Angrignon is only on green', () => {
    expect(getLinesForStation('Angrignon')).toEqual(['green'])
  })

  it('Snowdon is on blue and orange', () => {
    const lines = getLinesForStation('Snowdon')
    expect(lines).toContain('blue')
    expect(lines).toContain('orange')
  })
})

describe('findRoute - direct same line', () => {
  it('Angrignon to McGill — green line, no transfer', () => {
    const result = findRoute('Angrignon', 'McGill')
    expect(result).not.toBeNull()
    expect(result!.steps.length).toBe(1)
    expect(result!.steps[0].line).toBe('green')
    expect(result!.steps[0].terminal).toBe('Honoré-Beaugrand')
    expect(result!.steps[0].boardAt).toBe('Angrignon')
  })

  it('Honoré-Beaugrand to Angrignon — green line toward Angrignon terminal', () => {
    const result = findRoute('Honoré-Beaugrand', 'Angrignon')
    expect(result).not.toBeNull()
    expect(result!.steps[0].line).toBe('green')
    expect(result!.steps[0].terminal).toBe('Angrignon')
  })

  it('Côte-Vertu to Montmorency — orange line, no transfer', () => {
    const result = findRoute('Côte-Vertu', 'Montmorency')
    expect(result).not.toBeNull()
    expect(result!.steps.length).toBe(1)
    expect(result!.steps[0].line).toBe('orange')
    expect(result!.steps[0].terminal).toBe('Montmorency')
  })

  it('Snowdon to Saint-Michel — blue line, no transfer', () => {
    const result = findRoute('Snowdon', 'Saint-Michel')
    expect(result).not.toBeNull()
    const blueStep = result!.steps.find(s => s.line === 'blue')
    expect(blueStep).toBeDefined()
  })
})

describe('findRoute - with transfer', () => {
  it('Beaudry to Montmorency — green to orange transfer at Berri-UQAM', () => {
    const result = findRoute('Beaudry', 'Montmorency')
    expect(result).not.toBeNull()
    expect(result!.steps.length).toBe(2)
    expect(result!.steps[0].line).toBe('green')
    expect(result!.steps[0].transferAt).toBe('Berri-UQAM')
    expect(result!.steps[1].line).toBe('orange')
    expect(result!.steps[1].boardAt).toBe('Berri-UQAM')
    expect(result!.steps[1].terminal).toBe('Montmorency')
  })

  it('Angrignon to Montmorency — transfer at Lionel-Groulx or Berri-UQAM', () => {
    const result = findRoute('Angrignon', 'Montmorency')
    expect(result).not.toBeNull()
    expect(result!.steps.length).toBe(2)
    expect(result!.steps[0].line).toBe('green')
    expect(result!.steps[1].line).toBe('orange')
  })

  it('Acadie to Papineau — blue → orange → green, always 3 legs', () => {
    const result = findRoute('Acadie', 'Papineau')
    expect(result).not.toBeNull()
    expect(result!.steps.length).toBe(3)
    expect(result!.steps[0].line).toBe('blue')
    expect(result!.steps[2].line).toBe('green')
  })
})

describe('findRoute - exit cars', () => {
  it('exit cars are populated for a direct route', () => {
    const result = findRoute('Angrignon', 'McGill')
    expect(result!.steps[0].exitCars.length).toBeGreaterThan(0)
    result!.steps[0].exitCars.forEach(ec => {
      expect(ec.car).toBeGreaterThanOrEqual(1)
      expect(ec.car).toBeLessThanOrEqual(9)
    })
  })

  it('exit cars are populated for each step in a transfer route', () => {
    const result = findRoute('Beaudry', 'Montmorency')
    result!.steps.forEach(step => {
      expect(step.exitCars.length).toBeGreaterThan(0)
    })
  })
})

describe('findRoute - edge cases', () => {
  it('same origin and destination returns null', () => {
    expect(findRoute('McGill', 'McGill')).toBeNull()
  })

  it('terminal to adjacent station works', () => {
    const result = findRoute('Angrignon', 'Monk')
    expect(result).not.toBeNull()
    expect(result!.steps.length).toBe(1)
  })

  it('yellow line — Berri-UQAM to Longueuil', () => {
    const result = findRoute('Berri-UQAM', 'Longueuil')
    expect(result).not.toBeNull()
    const yellowStep = result!.steps.find(s => s.line === 'yellow')
    expect(yellowStep).toBeDefined()
  })
})
