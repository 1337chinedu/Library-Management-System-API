const userModel = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const sendVerificationEmail = require("../helper/sendEmail")


exports.createUser = async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body;

            if (!firstName || !lastName || !email || !password) {
              return res.status(400).json({
                message:
                  "Please provide firstName, lastName, email, and password.",
              });
            }

        const checkEmail = await userModel.findOne({ email: req.body.email });
        if (checkEmail) {
            return res.status(400).json({
                message: "User with the email already exist.."
            })
        }

           const passwordHash = await bcrypt.hash(req.body.password, 10);


           const verificationCode = Math.floor( 100000 + Math.random() * 900000 ).toString();
           const verificationCodeExpires = new Date(Date.now() + 15 * 60 * 1000);

           const userData = {
             firstName,
             lastName,
             email,
             password: passwordHash,
             verificationCode,
             verificationCodeExpires
           };

        const data = await userModel.create(userData)

        // await sendVerificationEmail(email, firstName, verificationCode);

        try {
          await sendVerificationEmail(email, firstName, verificationCode);
        } catch (emailError) {
          // console.log("Brevo Email Error:", emailError.message);
          return res.status(502).json({
            message:
              "Account created, but verification email could not be sent. Please request another verification email.",
          });
        }

        res.status(201).json({
            message: "User created sucessfully..check your email for verification code!",
        })

    } catch (err) {
        res.status(500).json({
            message: "An unexpected error occured",
            error: err.message
        })
        
    }

}



exports.verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body;

        if (!email || !code) {
          return res.status(400).json({
            message: "Please provide your email and verification code.",
          });
        }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Email not found." });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "Email is already verified." });
    }

    if (user.verificationCode !== code || user.verificationCodeExpires < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired verification code." });
    }

    // Mark verified and clear the temporary code
    user.isVerified = true;

    user.verificationCode = undefined;
    user.verificationCodeExpires = undefined;
    
    await user.save();

    res.status(200).json({ message: "Email verified successfully!" });
  } catch (err) {
    res.status(500).json({ message: "Verification failed", error: err.message });
  }
};



exports.getUser = async (req, res) => {
  try {
    const userId = req.params.id;

    const data = await userModel.findById(userId)

    if (!data) {
      return res.status(404).json({
        message: "User Does not exist.."
      })  
    }

    res.status(200).json({
      message: "USer record retrieved..",
      data
    })
    
  } catch (err) {
    res.status(500).json({ message: "Verification failed", error: err.message });
    
  }
}


exports.getAllUsers = async (req, res) => {
  try {
    const data = await userModel.find()

    res.status(200).json({
      message: "User Records retrieved...",
      data
    })
  } catch (err) {
    res.status(500).json({ message: "Verification failed", error: err.message });
    
  }

}



exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await userModel.findOne( {email} ).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

  
    if (!user.isVerified) {
      return res.status(403).json({ message: "Please verify your email before logging in." });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

  
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" } // Token expires in 1 day
    );

    user.password = undefined;

    res.status(200).json({
      message: "Login successful.",
      token,
      data: user,
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
};
