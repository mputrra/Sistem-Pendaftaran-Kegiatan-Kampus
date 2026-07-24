import { Router } from 'express';
import {
  getAllPeserta,
  getPesertaById,
  createPeserta,
  updatePeserta,
  deletePeserta,
} from '../controllers/pesertaController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { roleMiddleware } from '../middlewares/roleMiddleware';

const router = Router();

router.get('/', authMiddleware, getAllPeserta);
router.get('/:id', authMiddleware, getPesertaById);
router.post('/', authMiddleware, roleMiddleware('admin', 'operator'), createPeserta);
router.put('/:id', authMiddleware, roleMiddleware('admin', 'operator'), updatePeserta);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deletePeserta);

export default router;
