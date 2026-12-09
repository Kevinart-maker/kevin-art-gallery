// Demo stand-ins for Tachy's server actions. Nothing is written anywhere.
export type ClientData = {
  id?: string
  name: string
  email: string
  company: string
  address: string
  rating?: number
}

export async function createClientAction(data: ClientData) {
  return { ...data, id: `demo-${Date.now()}` }
}
