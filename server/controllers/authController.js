const bcrypt = require("bcrypt")

const loginAdmin = async (req,res) => {
    try{
        const {login, password} = req.body;

        if(!login || typeof login !== "string" || !password || typeof password !== "string") {
            return res.status(400).json({
                message: "Nie podano loginu lub hasła"
            })
        }

        if(login !== process.env.ADMIN_LOGIN) {
            return res.status(401).json({
                message: "Podano błędny login lub hasło"
            })
        }

        if(!await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH)) {
            return res.status(401).json({
                message: "Podano błędny login lub hasło"
            })
        }

        await new Promise((resolve, reject) => {
            req.session.regenerate((error) => {
                if(error) {
                    reject(error);
                } else {
                    resolve();
                }
            })
        })

        req.session.userId = login;
        
        await new Promise((resolve, reject) => {
            req.session.save((error) => {
                if(error) {
                    reject(error);
                } else {
                    resolve();
                }
            })
        })

        return res.status(200).json({
                message: "Zalogowano pomyślnie"
            })

    }catch(error) {
        return res.status(500).json({
            message: "Wystąpił błąd, spróbuj jeszcze raz później"
        })
    }
}

const logoutAdmin = (req,res) => {
    req.session.destroy((error) => {
        if(error) {
            return res.status(500).json({
                message: "Wystąpił błąd, spróbuj jeszcze raz później"
            })
        } else {
            res.clearCookie("connect.sid", {
                path: "/"
            })
            return res.status(200).json({
                message: "Wylogowano pomyślnie"
            })
        }
    })
}

module.exports = {
    loginAdmin,
    logoutAdmin
}