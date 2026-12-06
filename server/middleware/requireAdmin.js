const requireAdmin = (req, res, next) => {
    if(req.session.userId) {
        next();
    } else {
       return res.status(401).json({
        message: "Nie jesteś upoważniony do wykonania tej operacji"
       });
    }
}

module.exports = {
    requireAdmin
}