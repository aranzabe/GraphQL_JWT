import { usuariosGet, usuarioGet, usuariosPost, usuariosPut, usuariosDelete } from '../controllers/userController_GQL.js';
import { addComentario, comentariosGet, comentariosGetAsignados, comentarioGetAsignadoA } from '../controllers/commentsController_GQL.js';

const ROLES = {
  ADMIN: 'Admin',
  USER: 'User'
};

const usuarioTieneRol = (user, rolNecesario) => {
  if (!user || !Array.isArray(user.roles)) {
    return false;
  }

  return user.roles.includes(rolNecesario);
};

const comprobarRol = (context, rolNecesario, mensajeError) => {
  if (!usuarioTieneRol(context.user, rolNecesario)) {
    throw new Error(mensajeError);
  }
};

const resolvers = {
  Query: {
    personas: (_, __, context) => {
      comprobarRol(context, ROLES.ADMIN, 'No tienes permisos para acceder a esta información.');
      return usuariosGet();
    },
    persona: (_, { pid }) => {
      return usuarioGet(pid);
    },
    comentarios: () => comentariosGet(),
    comentariosAsignados: () => comentariosGetAsignados(),
    comentariosAsignadosA: (_, { id }) => comentarioGetAsignadoA(id)
  },
  Mutation: {
    agregarPersona: (_, { id, nombre, edad, tfno }, context) => {
      comprobarRol(context, ROLES.ADMIN, 'No tienes permisos para agregar personas.');
      const nuevaPersona = { id, nombre, edad, tfno };
      return usuariosPost(nuevaPersona);
    },
    eliminarPersona: (_, { id }, context) => {
      comprobarRol(context, ROLES.ADMIN, 'No tienes permisos para eliminar personas.');
      return usuariosDelete(id);
    },
    actualizarPersona: (_, { id, nombre, edad, tfno }, context) => {
      comprobarRol(context, ROLES.ADMIN, 'No tienes permisos para actualizar personas.');
      return usuariosPut(id, { id, nombre, edad, tfno });
    },
    agregarComentario: async (_, { idU, comment }, context) => {
      comprobarRol(context, ROLES.USER, 'Debes estar autenticado y tener rol User para agregar un comentario.');
      return addComentario(idU, comment);
    }
  },
};

export default resolvers;