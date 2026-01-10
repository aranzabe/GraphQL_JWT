import { Router } from 'express';
import {addComentario, comentariosGet, comentariosGetAsignados, comentarioGetAsignadoA} from '../controllers/commentsController.js';
export const router = Router();

router.get('/', comentariosGet);
router.post('/', addComentario);
router.get('/asignados', comentariosGetAsignados);
router.get('/asignados/:id', comentarioGetAsignadoA);

