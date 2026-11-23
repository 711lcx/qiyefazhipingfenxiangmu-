import indicatorData from './indicator-data.json'

export const industries = Object.entries(indicatorData).map(([value, item]) => ({
  value,
  label: item.name
}))

export function getIndustryIndicators(industry) {
  const industryConfig = indicatorData[industry]
  if (!industryConfig) return []

  return industryConfig.primaries.map((primary, primaryIndex) => ({
    id: `${industry}-primary-${primaryIndex + 1}`,
    name: primary.name,
    weight: primary.weight,
    children: primary.secondaries.map((secondary, secondaryIndex) => ({
      id: `${industry}-primary-${primaryIndex + 1}-secondary-${secondaryIndex + 1}`,
      name: secondary.name,
      weight: secondary.weight,
      relativeWeight: secondary.weight / primary.weight,
      children: secondary.items.map((item, itemIndex) => ({
        id: `${industry}-primary-${primaryIndex + 1}-secondary-${secondaryIndex + 1}-item-${itemIndex + 1}`,
        name: item.name,
        weight: item.weight,
        relativeWeight: item.weight / secondary.weight
      }))
    }))
  }))
}
