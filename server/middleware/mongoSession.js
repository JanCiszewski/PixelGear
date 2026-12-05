const session = require("express-session");
const {MongoStore} = require("connect-mongo");

const sess = session({
    secret: process.env.SESSION_SECRET,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
    },
    saveUninitialized: false,
    resave: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI
    })
})

module.exports = sess;