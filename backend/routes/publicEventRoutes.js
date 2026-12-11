
import express from 'express'

import {
  getPublicEvent,
  registerParticipant,
} from '../controllers/publicEventController.js'

const router = express.Router()

router.get('/:slug', getPublicEvent)

router.post('/:slug/register', registerParticipant)

export default router
