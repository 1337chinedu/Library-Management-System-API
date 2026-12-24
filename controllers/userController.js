const userModel = require("../models/userModel");
const bcrypt = require("bcrypt");


exports.createUser = async (req, res) => {
    try {
        const passwordHash = await bcrypt.hash(req.body.password, 10);
        
        const userData = {
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            email: req.body.email,
            password: passwordHash,
        }

        const checkEmail = await userModel.findOne({ email: req.body.email });
        if (checkEmail) {
            return res.status(400).json({
                message: "User with the email already exist.."
            })
        }
        
        const data = await userModel.create(userData)
        res.status(201).json({
            message: "User created sucessfully..",
            data
        })

    } catch (err) {
        res.status(500).json({
            message: "An unexpected error occured",
            error: err.message
        })
        
    }

}