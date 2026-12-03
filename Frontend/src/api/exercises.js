import { apiRequest } from './client.js'
import { DEFAULT_EXERCISES } from '../data/exercises.js'

export { DEFAULT_EXERCISES }

function filterLocalExercises({ muscleGroup, equipment, search } = {}) {
  let filtered = [...DEFAULT_EXERCISES]
  if (muscleGroup) {
    filtered = filtered.filter(
      (e) => e.primaryMuscle === muscleGroup || e.secondaryMuscles?.includes(muscleGroup)
    )
  }
  if (equipment) {
    filtered = filtered.filter((e) => e.equipment === equipment)
  }
  if (search) {
    const q = search.toLowerCase()
    filtered = filtered.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        (e.description && e.description.toLowerCase().includes(q)) ||
        (e.primaryMuscle && e.primaryMuscle.toLowerCase().includes(q))
    )
  }
  return filtered
}

export const exercisesApi = {
  getLocalExercises(filters = {}) {
    return { data: filterLocalExercises(filters), source: 'catalog' }
  },

  async getExercises({ muscleGroup, equipment, search } = {}) {
    const params = new URLSearchParams()
    if (muscleGroup) params.append('muscleGroup', muscleGroup)
    if (equipment) params.append('equipment', equipment)
    if (search) params.append('search', search)

    const queryString = params.toString()
    const endpoint = queryString ? `/api/exercises/search?${queryString}` : '/api/exercises'

    try {
      const data = await apiRequest(endpoint)
      if (Array.isArray(data) && data.length > 0) {
        return { data, source: 'backend' }
      }
    } catch (err) {
      console.warn('Backend exercise query failed, falling back to local library:', err.message)
    }

    return this.getLocalExercises({ muscleGroup, equipment, search })
  },

  async getExerciseById(id) {
    try {
      const data = await apiRequest(`/api/exercises/${id}`)
      if (data) return data
    } catch {
      // Fallback to local catalog
    }
    return DEFAULT_EXERCISES.find((e) => String(e.id) === String(id)) || null
  },
}
