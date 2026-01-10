import jwt from 'jsonwebtoken';
import {response, request} from 'express' //Incorporamos esto aquí porque vamos a añadir elementos a req que sacaremos del token.

export const validarJWT = (req , res , next) => {  //Estas asignaciones son necesarias para almacenar en el request los datos que extraigamos del token.
    const token = req.header('x-token')  //Este nombre será establecido en el cliente también.
    

    if (!token){
        return res.status(401).json({'msg':'No hay token en la petición.'})
    }

    try {
        
        // const {uid} = jwt.verify(token, process.env.SECRETORPRIVATEKEY)
        const {uid, roles} = jwt.verify(token, process.env.SECRETORPRIVATEKEY)
        req.dniToken = uid
        req.roles = roles
        console.log(uid)
        console.log(roles)
        console.log(token)
        next()
        
    }catch(error){
        console.log(error);
        res.status(401).json({'msg':'Token no válido.'})
    }
}

export const validarJWT_GQL = (context) => {
    const token = context.req.headers['x-token'];  //Obtener el token desde la cabecera de la petición
    //console.log('token recibido en validarJWT_GQL:', token); 
    if (!token) {
        throw new Error("No hay token en la solicitud.");
    }

    try {
        //Verificamos el token usando la clave secreta
        const { uid, roles } = jwt.verify(token, process.env.SECRETORPRIVATEKEY); 
        context.user = { uid, roles };  //Guardamos la información del usuario en el contexto
    } catch (error) {
        throw new Error("Token no válido.");
    }
    //console.log('Contexto en validar: ',context)
    return context;  //Retornamos el contexto modificado
};

