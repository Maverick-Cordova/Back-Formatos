function requireRoles(...allowedRoles){
    return (req, res, next) => {
        let  roles = req.usuario.rol;

        if (typeof roles === 'string') {
            roles = [roles];
        }

        const ok = roles.some(r => allowedRoles.includes(r));
        if(!ok){
            return res.status(401).json({msg: 'No autorizado'})
        }
        next();
    };
}



export default requireRoles;