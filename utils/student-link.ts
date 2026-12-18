import { createHmac } from 'node:crypto'

import { routes } from '../data/routes'
import { requireEnv } from './env'

function base64Url(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url')
}

// Neither the school portal nor any API exposes the student link any more: the backend only sends
// it to the student (WhatsApp through Customer.io). The test signs the token the way the backend
// does (PublicLoanTokenService: HS256 JWT of { email } with iat) and the signup page verifies it
function signStudentToken(email: string): string {
  const header = base64Url({ alg: 'HS256', typ: 'JWT' })
  const payload = base64Url({ email, iat: Math.floor(Date.now() / 1000) })
  const signature = createHmac('sha256', requireEnv('E2E_PORTAL_JWT_SECRET'))
    .update(`${header}.${payload}`)
    .digest('base64url')

  return `${header}.${payload}.${signature}`
}

// The link a student who has not signed up yet receives
export function buildStudentSignupLink(email: string): string {
  return routes.signupWithToken(signStudentToken(email))
}
