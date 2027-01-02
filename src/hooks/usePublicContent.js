import { useContext } from 'react'
import { PublicContentContext } from '../context/PublicContent.js'

export function usePublicContent() {
  return useContext(PublicContentContext)
}
