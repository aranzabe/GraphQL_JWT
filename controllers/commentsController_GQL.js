
import Comentario from '../models/comentarioMongoose.js'
import UserModel from '../models/usuarioMongoose.js';


export const addComentario = async (idU, comment) => {
    try {
        if (!comment || comment.trim() === "") {
            throw new Error("El comentario no puede estar vacío");
        }

        //Verificar si el usuario existe
        const usuario = await UserModel.findOne({ id: idU });
        if (!usuario) {
            throw new Error("Usuario no encontrado");
        }

        //Crear y guardar el comentario
        const nuevoComentario = new Comentario({
            idU,
            comment,
            likes: 0,
            timestamp: new Date()
        });

        await nuevoComentario.save();
        console.log("Comentario añadido correctamente:", nuevoComentario);

        return nuevoComentario; //GraphQL retorna el comentario creado
    } catch (error) {
        console.error("Error al añadir comentario:", error);
        throw new Error("Error al añadir comentario");
    }
}


export const comentariosGet = async () => {
    try {
        const comentarios = await Comentario.find();
        if (comentarios.length > 0) {
            console.log(comentarios)
            console.log('Listado correcto!');
            return(comentarios);
        } else {
            console.log('No hay registros!');
            return null;
        }
    } catch (error) {
        throw new Error('Error al obtener comentarios!', error);
        // console.error('Error al obtener comentarios:', error);
        // return null;
    }
};

export const comentariosGetAsignados = async () => {
    try {
        const comentariosPorUsuario = await Comentario.aggregate([
            {
                $lookup: {
                    from: 'usuarios',  
                    localField: 'idU',
                    foreignField: 'id',
                    as: 'usuario'
                }
            },
            {
                $unwind: '$usuario'
            },
            {
                //Aseguramos que el timestamp esté en el formato correcto
                $project: {
                    idU: 1,
                    comment: 1,
                    likes: 1,
                    timestamp: { 
                        $dateToString: { 
                            format: "%Y-%m-%dT%H:%M:%S.%LZ", 
                            date: "$timestamp"
                        }
                    },
                    usuario: 1
                }
            },
            {
                $group: {
                    _id: '$usuario.nombre',
                    comentarios: {
                        $push: {
                            idU: '$idU',
                            commentId: '$_id',
                            comment: '$comment',
                            likes: '$likes',
                            timestamp: '$timestamp'
                        }
                    }
                }
            }
        ]);

        console.log(comentariosPorUsuario);
        return(comentariosPorUsuario)

    } catch (error) {
        throw new Error('Error al obtener comentarios por usuario!', error);
        // console.error('Error al obtener comentarios por usuario:', error);
        // return null
    }     
}


export const comentarioGetAsignadoA = async (userId) => {
    try {
        const userIdNum = parseInt(userId)
        const comentariosPorUsuario = await Comentario.aggregate([
            {
                $match: {
                    idU: userIdNum
                }
            },
            {
                $lookup: {
                    from: 'usuarios',  
                    localField: 'idU',
                    foreignField: 'id',
                    as: 'usuario'
                }
            },
            {
                $unwind: '$usuario'
            },
            {
                //Aseguramos que el timestamp esté en el formato correcto
                $project: {
                    idU: 1,
                    comment: 1,
                    likes: 1,
                    timestamp: { 
                        $dateToString: { 
                            format: "%Y-%m-%dT%H:%M:%S.%LZ", 
                            date: "$timestamp"
                        }
                    },
                    usuario: 1
                }
            },
            {
                $group: {
                    _id: '$usuario.nombre',
                    comentarios: {
                        $push: {
                            idU: '$idU',
                            commentId: '$_id',
                            comment: '$comment',
                            likes: '$likes',
                            timestamp: '$timestamp'
                        }
                    }
                }
            }
        ]);

        console.log(comentariosPorUsuario);
        return(comentariosPorUsuario);

    } catch (error) {
        throw new Error('Error al obtener comentarios por usuario!', error);
        // console.error('Error al obtener comentarios por usuario:', error);
        // return null
    }     
}
