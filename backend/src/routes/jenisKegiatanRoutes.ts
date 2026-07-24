import { Router } from 'express';
import {
  getAllJenisKegiatan,
  getJenisKegiatanById,
  createJenisKegiatan,
  updateJenisKegiatan,
  deleteJenisKegiatan,
} from '../controllers/jenisKegiatanController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { roleMiddleware } from '../middlewares/roleMiddleware';

const router = Router();

router.get('/', authMiddleware, getAllJenisKegiatan);
router.get('/:id', authMiddleware, getJenisKegiatanById);
router.post('/', authMiddleware, roleMiddleware('admin', 'operator'), createJenisKegiatan);
router.put('/:id', authMiddleware, roleMiddleware('admin', 'operator'), updateJenisKegiatan);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deleteJenisKegiatan);

export default router;
