import * as jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret'

export function signToken(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET) as { id: number; username: string; role: string }
  } catch {
    return null
  }
}

export function getAuthUser(req: Request) {
  const header = req.headers.get('authorization')
  if (!header) return null
  const token = header.replace('Bearer ', '')
  return verifyToken(token)
}
