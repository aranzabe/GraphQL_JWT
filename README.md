# Apuntes: JWT + GraphQL (DAW2)

## 1. Idea general

En este proyecto se combinan dos cosas:

- **Login REST** para obtener un token JWT.
- **API GraphQL** que usa ese token para saber quién es el usuario y qué rol tiene.

El flujo es:

1. El cliente hace login.
2. El servidor valida usuario y genera un JWT.
3. El cliente guarda el token.
4. El cliente envía el token en cada petición GraphQL.
5. GraphQL valida el token y autoriza según el rol.

## 2. Login y generación del token

Ruta de login:

```http
POST /api/auth/login
Content-Type: application/json

{
  "id": 10,
  "nombre": "Juan"
}
```

El controlador (`controllers/authController.js`) busca el usuario en MongoDB y obtiene sus roles:

```js
let roles = [];
if (usuario.roles && usuario.roles.length > 0) {
    for (const rol of usuario.roles) {
        roles.push(rol.desc);
    }
}
const token = generarJWT_Roles(usuario.id, roles);
```

Si el usuario tiene roles `Admin` y `User`, al token viajará:

```json
["Admin", "User"]
```

## 3. Qué contiene el JWT

La función `generarJWT_Roles` (`helpers/generate_jwt.js`) crea el token:

```js
let token = jwt.sign({ uid, roles }, process.env.SECRETORPRIVATEKEY, {
    expiresIn: '4h'
});
```

Payload del token (datos que viajan dentro):

- `uid`: identificador del usuario.
- `roles`: array de roles, por ejemplo `["Admin", "User"]`.
- `iat`: fecha de emisión (la añade JWT automáticamente).
- `exp`: fecha de expiración (la añade JWT automáticamente).

La firma se hace con `SECRETORPRIVATEKEY` del archivo `.env`. Si cambia la clave, los tokens anteriores dejan de ser válidos.

## 4. Cómo enviar el token a GraphQL

El servidor espera el token en la cabecera:

```http
x-token: <tu_token_jwt>
```

Ejemplo de petición GraphQL:

```http
POST /graphql
Content-Type: application/json
x-token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "query": "query { personas { id nombre edad } }"
}
```

Importante: el nombre de la cabecera debe coincidir con el que lee el servidor (`x-token`).

## 5. Validación del token en GraphQL

En `app/server.js`, Apollo Server recibe un `context` en cada petición:

```js
context: async ({ req }) => {
    const context = await validarJWT_GQL({ req });
    return context;
}
```

`validarJWT_GQL` (`middlewares/validarJWT.js`) hace lo siguiente:

1. Lee `req.headers['x-token']`.
2. Comprueba que existe.
3. Verifica la firma con `jwt.verify(...)`.
4. Extrae `uid` y `roles`.
5. Guarda los datos en `context.user`.

```js
const { uid, roles } = jwt.verify(token, process.env.SECRETORPRIVATEKEY);
context.user = { uid, roles };
```

Si el token no existe o no es válido, se lanza un error y la operación no se ejecuta.

## 6. Autorización por roles en los resolvers

La autenticación responde a "¿quién eres?".
La autorización responde a "¿qué puedes hacer?".

En `resolvers/resolvers.js` se centraliza la comprobación:

```js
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
```

Uso en un resolver:

```js
personas: (_, __, context) => {
  comprobarRol(context, ROLES.ADMIN, 'No tienes permisos para acceder a esta información.');
  return usuariosGet();
}
```

En este ejemplo:

- `personas`, `agregarPersona`, `eliminarPersona`, `actualizarPersona`: requieren rol `Admin`.
- `agregarComentario`: requiere rol `User`.

## 7. Resumen

- El JWT no se "consulta" en cada resolver: se valida una vez y sus datos quedan en `context`.
- `context.user` es la información del usuario autenticado disponible en los resolvers.
- Los roles viajan dentro del token; por eso deben generarse bien en el login.
- No hay que hardcodear comprobaciones repetidas en cada resolver: mejor una función reusable como `comprobarRol`.
- En producción no se debe publicar el `.env` ni tokens reales en el código cliente.

## 8. Errores típicos

- **`No hay token en la solicitud`**: falta la cabecera `x-token`.
- **`Token no válido`**: token caducado, mal copiado o firmado con otra clave.
- **Roles vacíos en el payload**: el usuario no tiene roles en BD o el modelo Mongoose no incluye el campo `roles`.
- **Permisos insuficientes**: el token es válido, pero el rol no coincide con el que exige el resolver.
