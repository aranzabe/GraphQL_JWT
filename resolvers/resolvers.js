import { v4 as uuidv4 } from 'uuid';
//const { addPersona, getPersona, removePersonaAt, updatePersonaAt, valores } = require('../database/basededatos.js');
import {usuariosGet, usuarioGet, usuariosPost, usuariosPut, usuariosDelete} from '../controllers/userController_GQL.js';
import {addComentario, comentariosGet, comentariosGetAsignados, comentarioGetAsignadoA} from '../controllers/commentsController_GQL.js';


const resolvers = {
  Query: {
    personas: (_, __, context) => {
      //Solo los usuarios con rol 'profe' pueden acceder
      console.log('Context:', context);
      if (!context.user || !context.user.roles.includes('profe')) {
        throw new Error('No tienes permisos para acceder a esta información.');
      }
      return usuariosGet();
    },
    persona: (_, { pid }, context) => {
      //Similar control de acceso si fuera necesario
      return usuarioGet(pid);
    },
    comentarios: () => comentariosGet(),
    comentariosAsignados: () => comentariosGetAsignados(),
    comentariosAsignadosA: (_, { id }) => comentarioGetAsignadoA(id)
  },
  Mutation: {
    agregarPersona: (_, { id, nombre, edad, tfno }, context) => {
      //Solo los usuarios con rol 'profe' pueden agregar personas
      if (!context.user || !context.user.roles.includes('profe')) {
        throw new Error('No tienes permisos para agregar personas.');
      }
      const nuevaPersona = { id, nombre, edad, tfno };
      const personaAgregada = usuariosPost(nuevaPersona);
      return personaAgregada;
    },
    eliminarPersona: (_, { id }, context) => {
      //Solo los usuarios con rol 'profe' pueden eliminar personas
      if (!context.user || !context.user.roles.includes('profe')) {
        throw new Error('No tienes permisos para eliminar personas.');
      }
      const resp = usuariosDelete(id);
      return resp;
    },
    actualizarPersona: (_, { id, nombre, edad, tfno }, context) => {
      //Solo los usuarios con rol 'profe' pueden actualizar personas
      if (!context.user || !context.user.roles.includes(['profe'])) {
        throw new Error('No tienes permisos para actualizar personas.');
      }
      const resp = usuariosPut(id, { id, nombre, edad, tfno });
      return resp;
    },
    agregarComentario: async (_, { idU, comment }, context) => {
      //Solo los usuarios con rol 'alumno' pueden agregar comentarios.
      console.log(context.user.roles);
      if (!context.user || !context.user.roles.includes('alumno')) {
        throw new Error('Debes estar autenticado para agregar un comentario.');
      }
      const resp = addComentario(idU, comment);
      return resp;
    }
  },
};



export default resolvers;