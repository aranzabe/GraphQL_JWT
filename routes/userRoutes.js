import { Router } from 'express';
import {usuariosGet, usuarioGet, usuariosPost, usuariosPut, usuariosDelete} from '../controllers/userController.js';
export const router = Router();

import {esMayor, otroMiddleware} from "../middlewares/userMiddlewares.js";

//El segundo parámetro (optativo) son los middlewares.
router.get('/', usuariosGet);
router.get('/:id', usuarioGet);
router.post('/', usuariosPost);
router.put('/:id', usuariosPut);
router.delete('/:id', usuariosDelete);
