import { Router } from 'express';
import { authGuard, requireRole } from '../../middleware/auth.js';
import {
  listProjects, getProject, createProject, updateProject, deleteProject,
  addMember, removeMember,
} from './projects.controller.js';

const router = Router();
router.use(authGuard);

router.get('/',    listProjects);
router.get('/:id', getProject);
router.post('/',   requireRole('ADMIN', 'MANAGER'), createProject);
router.put('/:id', requireRole('ADMIN', 'MANAGER'), updateProject);
router.delete('/:id', requireRole('ADMIN'), deleteProject);

router.post('/:id/members',          requireRole('ADMIN', 'MANAGER'), addMember);
router.delete('/:id/members/:userId', requireRole('ADMIN', 'MANAGER'), removeMember);

export default router;
