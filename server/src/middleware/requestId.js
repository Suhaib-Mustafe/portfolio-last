import { randomUUID } from 'node:crypto'

export function requestId(req, res, next) {
  const supplied = req.get('X-Request-ID')
  const id = supplied && supplied.length <= 128 ? supplied : randomUUID()
  req.requestId = id
  res.setHeader('X-Request-ID', id)
  next()
}
