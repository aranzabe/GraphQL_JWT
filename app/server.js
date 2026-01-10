import 'dotenv/config'; 
import express from 'express';
import cors from 'cors';
import mongoose from "mongoose";
mongoose.set('strictQuery', false);
import { ApolloServer } from '@apollo/server';
// import { expressMiddleware } from '@apollo/server/express'
import { expressMiddleware } from '@as-integrations/express4';
import typeDefs from '../typeDefs/typeDefs.js';
import resolvers from '../resolvers/resolvers.js';
import {router as userRoutes} from '../routes/userRoutes.js';
import {router as authRoutes} from '../routes/authRoutes.js';
import {router as commentRoutes} from '../routes/commentsRoutes.js';
import {validarJWT_GQL} from '../middlewares/validarJWT.js'
import kleur from 'kleur';

class Server {

    constructor() {
        this.app = express();
        this.graphQLPath = '/graphql';
        this.authPath     = '/api/auth';
        this.usuariosPath = '/api/usuarios';
        this.comentariosPath = '/api/comentarios';
    

        //Middlewares
        this.middlewares();

        this.conectarMongoose();

        this.routes();

        //Configurar ApolloServer con plugin para errores
        console.log("Configurando Apollo Server...");
        this.serverGraphQL = new ApolloServer({
            typeDefs,
            resolvers,
            plugins: [
                {
                    async requestDidStart() {
                        return {
                            async willSendResponse({ response, errors }) {
                                if (errors) {
                                    response.body.singleResult.errors = errors.map(err => ({
                                        message: err.message
                                    }));
                                }
                            },
                        };
                    },
                },
            ]
            // ,
            // context: async ({ req }) => {
            //     console.log('Token recibido:', req.headers['x-token']);
            //     console.log('Contexto GraphQL: Iniciando validación de JWT');
            //     try {          
            //         const context = await validarJWT_GQL({ req });  // Validamos el token
            //         console.log('Contexto GraphQL: Contexto validado');
            //         return context;
            //     } catch (error) {
            //         console.log('Error en la validación JWT:', error.message);
            //         throw new Error(error.message);  // Si el token no es válido, lanzamos el error
            //     }
            // },
        });
    }


    conectarMongoose() {
       //Para local o remoto (Atlas) comentar / descomentar en .env.
        mongoose.connect(process.env.DB_URL, {
            // useNewUrlParser: true,
            // useUnifiedTopology: true,
            dbName: process.env.DB_DATABASE, //Especificar la base de datos
            //maxPoolSize: 10, //Define el número máximo de conexiones en el pool. Por defecto es 100.
        });
        /*
        Cuando llamas a mongoose.connect(), Mongoose crea una única conexión a MongoDB 
        que actúa como un pool de conexiones interno. Este pool maneja múltiples 
        operaciones simultáneamente sin necesidad de que crees nuevas conexiones manualmente.
        */

        this.db = mongoose.connection;
        this.db.on('error', console.error.bind(console, 'Error de conexión a MongoDB:'));
        this.db.once('open', () => {console.log(kleur.green(`🟢 Conexión exitosa a MongoDB: ${process.env.DB_URL}`));});
    }


    async start() {
        
        await this.serverGraphQL.start();
        console.log("Iniciando servidor Apollo Server GraphQL..."); 
        this.applyGraphQLMiddleware();
        this.listen();
    }   

    middlewares() {
        this.app.use(cors({
            origin: '*',  // O especifica los dominios que deben poder hacer peticiones
            allowedHeaders: ['Content-Type', 'x-token'],  // Asegúrate de que 'x-token' esté permitido
        }));
        this.app.use(express.json());
        //Directorio públco: http://localhost:9090/  --> Habilitamos esto para ver como se cargaría una imagen desde el cliente.
        this.app.use(express.static('public'));
    }

    routes(){
        this.app.use(this.usuariosPath , userRoutes);
        this.app.use(this.comentariosPath , commentRoutes);
        this.app.use(this.authPath, authRoutes)
    }
    
    applyGraphQLMiddleware() {
        this.app.use(
            this.graphQLPath,
            express.json(),  // Asegurar que Express parsea el JSON correctamente
            expressMiddleware(this.serverGraphQL, {
                context: async ({ req }) => {  // Aquí debe ejecutarse el contexto
                    //console.log('Token recibido:', req.headers['x-token']);
                    //console.log('Contexto GraphQL: Iniciando validación de JWT');
                    try {
                        const context = await validarJWT_GQL({ req });
                        console.log('Contexto GraphQL: Contexto validado');
                        return context;
                    } catch (error) {
                        console.log('Error en la validación JWT:', error.message);
                        throw new Error(error.message);
                    }
                },
            })
        );
    }
    

    listen() {
        this.app.listen(process.env.PORT, () => {
            console.log(kleur.green(`🟢 Servidor GraphQL escuchando en: ${process.env.DB_URL_GRAPHQL}:${process.env.PORT}${this.graphQLPath}`));
            console.log(kleur.blue(`🔵 Servidor API Rest usuarios escuchando en: ${process.env.DB_URL_GRAPHQL}:${process.env.PORT}${this.usuariosPath}`));
            console.log(kleur.blue(`🔵 Servidor API Rest comentarios escuchando en: ${process.env.DB_URL_GRAPHQL}:${process.env.PORT}${this.comentariosPath}`));
            console.log(kleur.yellow(`🌎 Página de prueba escuchando en: ${process.env.DB_URL_GRAPHQL}:${process.env.PORT}`));
            console.log(kleur.yellow(`🌎 Login con POST en: ${process.env.DB_URL_GRAPHQL}:${process.env.PORT}${this.authPath}`));
        })
        this.applyGraphQLMiddleware()
    }
}

export {Server} 



/*

Si queremos autenticar con Mongo:
En mongosh:

use admin
db.createUser(
  {
    user: "<nombreUsuario>",
    pwd: "<contraseña>",
    roles: [ { role: "userAdminAnyDatabase", db: "admin" } ]
  }
)

Y en NodeJS:
const mongoose = require('mongoose');

const url = "mongodb://<nombreUsuario>:<contraseña>@localhost:27017/ejemplo";

mongoose.connect(url, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});


*/