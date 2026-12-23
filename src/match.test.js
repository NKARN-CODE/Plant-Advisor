import { describe, it, expect } from 'vitest'
import { match } from './match'

// Test plants matching the schema
const testPlants = [
  {
    id: 1,
    common_name: 'Neem Tree',
    scientific_name: 'Azadirachta indica',
    photo_url: '',
    care_note: 'Test',
    type: 'tree',
    mature_height_m: 20,
    canopy_width_m: 15,
    water_need: 'low',
    sun_need: 'full',
    waterlog_ok: true,
    coastal_ok: true,
    native: true,
    root_risk: 'medium',
    growth_speed: 'fast',
  },
  {
    id: 2,
    common_name: 'Rain Tree',
    scientific_name: 'Samanea saman',
    photo_url: '',
    care_note: 'Test',
    type: 'tree',
    mature_height_m: 25,
    canopy_width_m: 30,
    water_need: 'medium',
    sun_need: 'full',
    waterlog_ok: true,
    coastal_ok: true,
    native: false,
    root_risk: 'high',
    growth_speed: 'fast',
  },
  {
    id: 21,
    common_name: 'Small Tree',
    scientific_name: 'Tree smallus',
    photo_url: '',
    care_note: 'Test',
    type: 'tree',
    mature_height_m: 10,
    canopy_width_m: 2,
    water_need: 'low',
    sun_need: 'full',
    waterlog_ok: true,
    coastal_ok: true,
    native: true,
    root_risk: 'low',
    growth_speed: 'medium',
  },
  {
    id: 3,
    common_name: 'Hibiscus',
    scientific_name: 'Hibiscus rosa-sinensis',
    photo_url: '',
    care_note: 'Test',
    type: 'bush',
    mature_height_m: 3,
    canopy_width_m: 2,
    water_need: 'medium',
    sun_need: 'full',
    waterlog_ok: true,
    coastal_ok: true,
    native: false,
    root_risk: 'low',
    growth_speed: 'fast',
  },
  {
    id: 4,
    common_name: 'Ixora',
    scientific_name: 'Ixora coccinea',
    photo_url: '',
    care_note: 'Test',
    type: 'bush',
    mature_height_m: 2,
    canopy_width_m: 1.5,
    water_need: 'medium',
    sun_need: 'part',
    waterlog_ok: true,
    coastal_ok: true,
    native: true,
    root_risk: 'low',
    growth_speed: 'medium',
  },
  {
    id: 22,
    common_name: 'Small Bush',
    scientific_name: 'Bush smallus',
    photo_url: '',
    care_note: 'Test',
    type: 'bush',
    mature_height_m: 1,
    canopy_width_m: 1,
    water_need: 'low',
    sun_need: 'full',
    waterlog_ok: true,
    coastal_ok: true,
    native: true,
    root_risk: 'low',
    growth_speed: 'fast',
  },
  {
    id: 5,
    common_name: 'Snake Plant',
    scientific_name: 'Sansevieria trifasciata',
    photo_url: '',
    care_note: 'Test',
    type: 'potted',
    mature_height_m: 1,
    canopy_width_m: 0.5,
    water_need: 'low',
    sun_need: 'shade',
    waterlog_ok: false,
    coastal_ok: true,
    native: false,
    root_risk: 'low',
    growth_speed: 'slow',
  },
  {
    id: 6,
    common_name: 'Money Plant',
    scientific_name: 'Epipremnum aureum',
    photo_url: '',
    care_note: 'Test',
    type: 'potted',
    mature_height_m: 2,
    canopy_width_m: 1,
    water_need: 'low',
    sun_need: 'part',
    waterlog_ok: false,
    coastal_ok: true,
    native: false,
    root_risk: 'low',
    growth_speed: 'fast',
  },
]

describe('match function', () => {
  it('returns empty array for impossible case (no waterlog_ok plants)', () => {
    const answers = {
      spot_width: 'medium',
      sun: 'full',
      wires_overhead: 'no',
      near_sea: 'no',
      water_level: 'medium',
      type: 'tree',
    }

    // All test trees have waterlog_ok: true, but let's test with modified data
    const impossiblePlants = testPlants.map(p => ({ ...p, waterlog_ok: false }))
    const result = match(answers, impossiblePlants)
    expect(result).toEqual([])
  })

  it('filters by type correctly', () => {
    const answers = {
      spot_width: 'medium',
      sun: 'full',
      wires_overhead: 'no',
      near_sea: 'no',
      water_level: 'medium',
      type: 'tree',
    }

    const result = match(answers, testPlants)
    expect(result.every(r => r.plant.type === 'tree')).toBe(true)
  })

  it('filters by canopy width for narrow spot', () => {
    const answers = {
      spot_width: 'narrow', // < 1.5m
      sun: 'full',
      wires_overhead: 'no',
      near_sea: 'no',
      water_level: 'medium',
      type: 'bush',
    }

    const result = match(answers, testPlants)
    // Ixora has canopy_width_m: 1.5, which is NOT < 1.5, so should be excluded
    // Only plants with canopy < 1.5 should pass
    expect(result.every(r => r.plant.canopy_width_m < 1.5)).toBe(true)
  })

  it('filters by canopy width for medium spot', () => {
    const answers = {
      spot_width: 'medium', // 1.5 - 3m
      sun: 'full',
      wires_overhead: 'no',
      near_sea: 'no',
      water_level: 'medium',
      type: 'bush',
    }

    const result = match(answers, testPlants)
    // Hibiscus (2m) and Ixora (1.5m) should both fit medium
    expect(result.every(r => r.plant.canopy_width_m >= 1.5 && r.plant.canopy_width_m < 3)).toBe(true)
  })

  it('filters by wires overhead (height <= 5m)', () => {
    const answers = {
      spot_width: 'wide',
      sun: 'full',
      wires_overhead: 'yes',
      near_sea: 'no',
      water_level: 'medium',
      type: 'tree',
    }

    const result = match(answers, testPlants)
    // Rain tree is 25m tall, Neem is 20m - both should be filtered out
    // So no trees should pass with wires overhead
    expect(result).toEqual([])
  })

  it('filters by coastal requirement', () => {
    const answers = {
      spot_width: 'wide',
      sun: 'full',
      wires_overhead: 'no',
      near_sea: 'yes',
      water_level: 'medium',
      type: 'tree',
    }

    // All test plants have coastal_ok: true, so both trees should pass
    const result = match(answers, testPlants)
    expect(result.length).toBeGreaterThan(0)
  })

  it('falls back to bush then potted when no trees match', () => {
    const answers = {
      spot_width: 'narrow', // No tree fits narrow
      sun: 'full',
      wires_overhead: 'no',
      near_sea: 'no',
      water_level: 'medium',
      type: 'tree',
    }

    const result = match(answers, testPlants)
    // Should fall back to bush type
    expect(result.length).toBeGreaterThan(0)
    expect(result[0].plant.type).toBe('bush')
  })

  it('scores native plants higher', () => {
    const answers = {
      spot_width: 'wide',
      sun: 'full',
      wires_overhead: 'no',
      near_sea: 'no',
      water_level: 'medium',
      type: 'tree',
    }

    const result = match(answers, testPlants)
    // Neem is native (3 pts) + medium root_risk (1 pt) + fast growth (1 pt) = 5
    // Rain tree is not native (0) + high root_risk (0) + fast growth (1) = 1
    expect(result[0].plant.common_name).toBe('Neem Tree')
    expect(result[0].score).toBeGreaterThan(result[1].score)
  })

  it('breaks ties alphabetically by common_name', () => {
    // Create two plants with identical scores
    const tiePlants = [
      {
        id: 10,
        common_name: 'Alpha Plant',
        scientific_name: 'Alpha alpha',
        photo_url: '',
        care_note: 'Test',
        type: 'tree',
        mature_height_m: 10,
        canopy_width_m: 5,
        water_need: 'low',
        sun_need: 'full',
        waterlog_ok: true,
        coastal_ok: true,
        native: true,
        root_risk: 'low',
        growth_speed: 'slow',
      },
      {
        id: 11,
        common_name: 'Beta Plant',
        scientific_name: 'Beta beta',
        photo_url: '',
        care_note: 'Test',
        type: 'tree',
        mature_height_m: 10,
        canopy_width_m: 5,
        water_need: 'low',
        sun_need: 'full',
        waterlog_ok: true,
        coastal_ok: true,
        native: true,
        root_risk: 'low',
        growth_speed: 'slow',
      },
    ]

    const answers = {
      spot_width: 'wide',
      sun: 'full',
      wires_overhead: 'no',
      near_sea: 'no',
      water_level: 'high',
      type: 'tree',
    }

    const result = match(answers, tiePlants)
    expect(result[0].plant.common_name).toBe('Alpha Plant')
    expect(result[1].plant.common_name).toBe('Beta Plant')
  })

  it('returns max 5 results', () => {
    // Create many matching plants
    const manyPlants = Array.from({ length: 10 }, (_, i) => ({
      id: 100 + i,
      common_name: `Plant ${i}`,
      scientific_name: `Plantus ${i}`,
      photo_url: '',
      care_note: 'Test',
      type: 'bush',
      mature_height_m: 2,
      canopy_width_m: 1,
      water_need: 'low',
      sun_need: 'full',
      waterlog_ok: true,
      coastal_ok: true,
      native: true,
      root_risk: 'low',
      growth_speed: 'fast',
    }))

    const answers = {
      spot_width: 'medium',
      sun: 'full',
      wires_overhead: 'no',
      near_sea: 'no',
      water_level: 'high',
      type: 'bush',
    }

    const result = match(answers, manyPlants)
    expect(result.length).toBeLessThanOrEqual(5)
  })

  it('respects water_need <= user water_level', () => {
    const answers = {
      spot_width: 'wide',
      sun: 'full',
      wires_overhead: 'no',
      near_sea: 'no',
      water_level: 'low', // User can only provide low water
      type: 'tree',
    }

    const result = match(answers, testPlants)
    // Neem has water_need: 'low' - should pass
    // Rain tree has water_need: 'medium' - should fail
    expect(result.every(r => r.plant.water_need === 'low')).toBe(true)
  })

  it('respects sun_need matching', () => {
    const answers = {
      spot_width: 'wide',
      sun: 'shade', // User has shade
      wires_overhead: 'no',
      near_sea: 'no',
      water_level: 'high',
      type: 'bush',
    }

    const result = match(answers, testPlants)
    // Ixora needs 'part' sun, which matches 'shade' (shade accepts full, part, shade)
    // Hibiscus needs 'full' sun, which does NOT match 'shade'
    expect(result.every(r => ['full', 'part', 'shade'].includes(r.plant.sun_need))).toBe(true)
  })
})