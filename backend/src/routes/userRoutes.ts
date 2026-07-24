import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from '../controllers/userController';
import { generateResetToken } from '../controllers/resetPasswordController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { roleMiddleware } from '../middlewares/roleMiddleware';

const router = Router();

router.get('/', authMiddleware, roleMiddleware('admin'), getAllUsers);
router.get('/:id', authMiddleware, roleMiddleware('admin'), getUserById);
router.post('/', authMiddleware, roleMiddleware('admin'), createUser);
router.put('/:id', authMiddleware, roleMiddleware('admin'), updateUser);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deleteUser);
router.post('/:id/reset-password', authMiddleware, roleMiddleware('admin'), generateResetToken);

export default router;
