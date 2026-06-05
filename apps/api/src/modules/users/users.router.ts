import { Router } from 'express';
import { listUsers, createUser, updateUser, deleteUser } from './users.controller.js';
import { authGuard, requireRole } from '../../middleware/auth.js';

const router = Router();

// Toutes les routes users nécessitent d'être Admin.
router.use(authGuard, requireRole('ADMIN'));

router.get('/', listUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
