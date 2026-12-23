// Plant matching algorithm - pure function, no side effects
// Matches the spec exactly: filter -> score -> sort -> fallback

/**
 * @readonly
 * @enum {string}
 */
export const PLANT_TYPES = Object.freeze(['tree', 'bush', 'potted']);

/**
 * @readonly
 * @enum {string}
 */
export const SPOT_WIDTHS = Object.freeze(['narrow', 'medium', 'wide']);

/**
 * @readonly
 * @enum {string}
 */
export const SUN_LEVELS = Object.freeze(['full', 'part', 'shade']);

/**
 * @readonly
 * @enum {string}
 */
export const WATER_LEVELS = Object.freeze(['low', 'medium', 'high']);

/**
 * @readonly
 * @enum {string}
 */
export const YES_NO = Object.freeze(['yes', 'no']);

/** @typedef {'tree'|'bush'|'potted'} PlantType */
/** @typedef {'narrow'|'medium'|'wide'} SpotWidth */
/** @typedef {'full'|'part'|'shade'} SunLevel */
/** @typedef {'low'|'medium'|'high'} WaterLevel */
/** @typedef {'yes'|'no'} YesNo */

/**
 * @typedef {Object} Plant
 * @property {number} id
 * @property {string} common_name
 * @property {string} scientific_name
 * @property {string} photo_url
 * @property {string} care_note
 * @property {PlantType} type
 * @property {number} mature_height_m
 * @property {number} canopy_width_m
 * @property {'low'|'medium'|'high'} water_need
 * @property {'full'|'part'|'shade'} sun_need
 * @property {boolean} waterlog_ok
 * @property {boolean} coastal_ok
 * @property {boolean} native
 * @property {'low'|'medium'|'high'} root_risk
 * @property {'slow'|'medium'|'fast'} growth_speed
 */

/**
 * @typedef {Object} Answers
 * @property {SpotWidth} spot_width
 * @property {SunLevel} sun
 * @property {YesNo} wires_overhead
 * @property {YesNo} near_sea
 * @property {WaterLevel} water_level
 * @property {PlantType} type
 */

/**
 * @typedef {Object} ScoredPlant
 * @property {Plant} plant
 * @property {number} score
 * @property {string[]} reasons
 */

const WIDTH_LIMITS = Object.freeze({
  narrow: { min: 0, max: 1.5 },
  medium: { min: 1.5, max: 3 },
  wide: { min: 3, max: Infinity },
});

const WATER_ORDER = Object.freeze({ low: 0, medium: 1, high: 2 });
const SUN_MATCH = Object.freeze({
  full: ['full'],
  part: ['full', 'part'],
  shade: ['full', 'part', 'shade'],
});

/**
 * @param {number} canopyWidth
 * @param {SpotWidth} spotWidth
 * @returns {boolean}
 */
function canopyFits(canopyWidth, spotWidth) {
  const { min, max } = WIDTH_LIMITS[spotWidth];
  return canopyWidth >= min && canopyWidth < max;
}

/**
 * @param {'low'|'medium'|'high'} plantWater
 * @param {WaterLevel} userWater
 * @returns {boolean}
 */
function waterNeedOk(plantWater, userWater) {
  return WATER_ORDER[plantWater] <= WATER_ORDER[userWater];
}

/**
 * @param {'full'|'part'|'shade'} plantSun
 * @param {SunLevel} userSun
 * @returns {boolean}
 */
function sunNeedOk(plantSun, userSun) {
  return SUN_MATCH[userSun].includes(plantSun);
}

/**
 * @param {Plant} plant
 * @param {Answers} answers
 * @param {PlantType} type
 * @returns {boolean}
 */
function passesFilter(plant, answers, type) {
  if (plant.type !== type) return false;
  if (!waterNeedOk(plant.water_need, answers.water_level)) return false;
  if (!sunNeedOk(plant.sun_need, answers.sun)) return false;
  if (!plant.waterlog_ok) return false;
  if (!canopyFits(plant.canopy_width_m, answers.spot_width)) return false;
  if (answers.wires_overhead === 'yes' && plant.mature_height_m > 5) return false;
  if (answers.near_sea === 'yes' && !plant.coastal_ok) return false;
  return true;
}

/**
 * @param {Plant} plant
 * @returns {{ score: number, reasons: string[] }}
 */
function scorePlant(plant) {
  let score = 0;
  const reasons = [];

  if (plant.native) {
    score += 3;
    reasons.push('Native to Mumbai');
  }

  switch (plant.root_risk) {
    case 'low':
      score += 2;
      reasons.push('Low pavement risk');
      break;
    case 'medium':
      score += 1;
      reasons.push('Medium pavement risk');
      break;
    case 'high':
      reasons.push('High pavement risk');
      break;
  }

  if (plant.growth_speed === 'fast') {
    score += 1;
    reasons.push('Fast growing');
  }

  return { score, reasons };
}

/**
 * @param {ScoredPlant} a
 * @param {ScoredPlant} b
 * @returns {number}
 */
function byScoreThenName(a, b) {
  if (b.score !== a.score) return b.score - a.score;
  return a.plant.common_name.localeCompare(b.plant.common_name);
}

/**
 * @param {Answers} answers
 * @param {Plant[]} plants
 * @returns {ScoredPlant[]}
 */
export function match(answers, plants) {
  const typeOrder = [...new Set([answers.type, 'bush', 'potted'])];

  for (const type of typeOrder) {
    const kept = plants.filter((p) => passesFilter(p, answers, type));
    if (kept.length > 0) {
      return kept
        .map((p) => {
          const { score, reasons } = scorePlant(p);
          return { plant: p, score, reasons };
        })
        .sort(byScoreThenName)
        .slice(0, 5);
    }
  }

  return [];
}

/**
 * @param {SpotWidth} width
 * @returns {string}
 */
export function getSpotWidthLabel(width) {
  const labels = {
    narrow: 'Narrow (< 1.5 m)',
    medium: 'Medium (1.5–3 m)',
    wide: 'Wide (> 3 m)',
  };
  return labels[width];
}

/**
 * @param {SunLevel} sun
 * @returns {string}
 */
export function getSunLabel(sun) {
  const labels = {
    full: 'Full sun',
    part: 'Part sun',
    shade: 'Shade',
  };
  return labels[sun];
}

/**
 * @param {WaterLevel} level
 * @returns {string}
 */
export function getWaterLabel(level) {
  const labels = {
    low: 'Low (manual watering)',
    medium: 'Medium (occasional rain)',
    high: 'High (monsoon runoff)',
  };
  return labels[level];
}