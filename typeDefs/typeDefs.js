import { gql } from 'graphql-tag';

const typeDefs = gql`

 type Persona {
    id: Int
    nombre: String
    edad: Int
 }

 type Comentario {
      idU: Int
      comment: String
      likes: Int
      timestamp: String
 }
 
 type ComentarioAsignado {
    _id: String
    comentarios: [Comentario]
}
 

 type Query {
    personas: [Persona]
    persona(pid: Int!): Persona
    comentarios: [Comentario]
    comentariosAsignados: [ComentarioAsignado]
    comentariosAsignadosA(id: Int!): [ComentarioAsignado]
 }

 type Mutation {
    agregarPersona(id:Int!, nombre: String!, edad: Int!): Persona
    eliminarPersona(id: Int!): Boolean
    actualizarPersona(id: Int!, nombre: String, edad: Int): Persona
    agregarComentario(idU: Int!, comment: String!): Comentario
 }`

export default typeDefs
