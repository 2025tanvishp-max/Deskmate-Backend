import { Router } from 'express';
import { createSpace, listSpaces, updateSpace } from '../controllers/spaceController.js';
import { adminOnly, protect } from '../middleware/auth.js';
const router = Router();
router.get('/', listSpaces);
router.post('/', protect, adminOnly, createSpace);
router.patch('/:id', protect, adminOnly, updateSpace);
export default router;
