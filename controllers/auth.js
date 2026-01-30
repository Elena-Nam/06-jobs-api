const User = require('../models/User')
const { StatusCodes } = require('http-status-codes')
const {BadRequestError, UnauthenticatedError} = require('../errors')

const register = async(req, res) => {
  try {
    const user = await User.create({...req.body})
    const token = user.createJWT()
    res
      .status(StatusCodes.CREATED)
      .json({ user:{name: user.name}, token })
  } catch (error) {
    console.error('REGISTER ERROR:', error)
    res.status(500).json({ message: error.message })
  }
}

const login = async(req, res) => {
  const {email, password} = req.body
  // 1.Validate input (check empty values)
  if(!email || !password) {
    throw new BadRequestError('Please provide email and password!')
  }
  // 2.Find user (looks up the user by email bc email is the correct unique identifier (not name)).
  const user = await User.findOne({ email })
  if(!user){
    throw new UnauthenticatedError('Invalid credentials')
  }
  // 3.Password comparison via bcrypt (check if plain password matches hashed password)
  const isPasswordCorrect = await user.comparePassword( password )
  if(!isPasswordCorrect) {
    throw new UnauthenticatedError('Invalid credentials')
  }
  // 4.Create token
  const token = user.createJWT()
  // 5.Respond
  res
    .status(StatusCodes.OK)
    .json({ user:{name: user.name}, token })
  }

module.exports = { register, login }