
export const esProfe = (req, res, next) => {
    if (!req.roles.includes('profe')){ //Hacemos una comprobación rutinaria de si se ha establecido.
        return res.status(500).json({'msg':'No es posible el acceso como profesor.'})
    }
    console.log(req.dniToken + " accediendo como profesor...")
    next()
}

export const esAlumno = (req, res, next) => {
    console.log(req.roles)
    if (!req.roles.includes('alumno')){ //Hacemos una comprobación rutinaria de si se ha establecido.
        return res.status(500).json({'msg':'No es posible el acceso como alumno.'})
    }
    console.log(req.dniToken + " accediendo como alumno...")
    next()
}
