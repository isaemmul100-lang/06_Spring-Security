import client, { unwrapApiResponse } from './client.js'

async function registerMember(member, { signal } = {}) {
  const response = await client.post('/members', member, { signal, timeout: 10000 })
  return unwrapApiResponse(response)
}

async function loginMember(credentials, { signal } = {}) {
  const response = await client.post('/auth/login', credentials, { signal, timeout: 10000 })
  const data = unwrapApiResponse(response)
  const token = data?.accessToken ?? data?.access_token ?? data?.token
  return { ...data, accessToken: token }
}

export { loginMember, registerMember }
