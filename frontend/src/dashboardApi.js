import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000',
  timeout: 30000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('urban-parcel-token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export async function getImages() {
  const response = await api.get('/api/images')
  return response.data
}

export async function uploadImage(file) {
  const form = new FormData()
  form.append('file', file)
  const response = await api.post('/api/images/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}

export async function processImage(imageId) {
  const response = await api.post(`/api/images/${imageId}/process`)
  return response.data
}

export async function getGeoJson(imageId) {
  const response = await api.get(`/api/images/${imageId}/geojson`)
  return response.data
}

export async function getImageFile(imageId) {
  const response = await api.get(`/api/images/${imageId}/file`, {
    responseType: 'blob',
  })
  return response.data
}

export async function createReport() {
  const response = await api.post('/api/reports')
  return response.data
}

export async function downloadReport(reportId) {
  const response = await api.get(`/api/reports/${reportId}/download`, {
    responseType: 'blob',
  })
  return response.data
}

export async function getReports() {
  const response = await api.get('/api/reports')
  return response.data
}

export async function getProjects() {
  const response = await api.get('/api/projects')
  return response.data
}

export async function createProject(name) {
  const response = await api.post('/api/projects', { name })
  return response.data
}

export async function getHealth() {
  const response = await api.get('/api/health')
  return response.data
}

export async function registerUser(email, password) {
  const response = await api.post('/api/auth/register', { email, password })
  return response.data
}

export async function loginUser(email, password) {
  const response = await api.post('/api/auth/login', { email, password })
  return response.data
}

export async function getMe() {
  const response = await api.get('/api/auth/me')
  return response.data
}

export async function setGeoreference(imageId, corners) {
  const response = await api.post(`/api/images/${imageId}/georeference`, { corners })
  return response.data
}

export async function compareImages(beforeId, afterId) {
  const response = await api.post('/api/images/compare', { before_id: beforeId, after_id: afterId })
  return response.data
}
