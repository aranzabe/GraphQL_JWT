import { response } from 'express';
import UserModel from '../models/usuarioMongoose.js';  
import { generarJWT_Roles } from '../helpers/generate_jwt.js';  //Importamos la función para generar el JWT

export const login = async (req, res = response) => {
    const { id, nombre } = req.body;  //Es un login un poco pichulero. Como he aprovechado el ejemplo de Mongoose (que no tenía pass) el login se hace con id y nombre.

    try {
        const usuario = await UserModel.findOne({ id, nombre }).lean();  //Buscamos por id y nombre

        //Verificamos si el usuario existe...
        if (!usuario) {
            console.log('Usuario no encontrado.');
            return res.status(400).json({ msg: 'Usuario o nombre incorrecto.' });
        }

        //Generamos el JWT con el id y los roles del usuario
        let roles = [];
        if (usuario.roles && usuario.roles.length > 0) {
            for (const rol of usuario.roles) {
                roles.push(rol.desc);
            }
        }
        console.log('Roles del usuario:', roles);
        const token = generarJWT_Roles(usuario.id, roles);

        //Enviamos la respuesta con el usuario y el token
        console.log('Usuario correcto! ' + usuario.nombre);
        res.status(200).json({ usuario, token });

    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: 'Error en el servidor.' });
    }
};
