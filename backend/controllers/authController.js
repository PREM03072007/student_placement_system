import User from '../models/User.js';
import Student from '../models/Student.js';
import Company from '../models/Company.js';
import jwt from 'jsonwebtoken';

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'fallback_secret_key_123456',
    { expiresIn: '30d' }
  );
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  const { name, email, password, role, ...profileDetails } = req.body;

  try {
    // 1. Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // 2. Create base User
    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    // 3. Initialize profile based on Role
    if (role === 'student') {
      const { rollNumber, department, batch, cgpa, backlogs } = profileDetails;
      
      if (!rollNumber || !department || !batch || cgpa === undefined) {
        // Rollback user creation on missing profile data
        await User.findByIdAndDelete(user._id);
        return res.status(400).json({
          success: false,
          message: 'Student profile fields (rollNumber, department, batch, cgpa) are required',
        });
      }

      await Student.create({
        user: user._id,
        rollNumber,
        department,
        batch,
        cgpa,
        backlogs: backlogs || 0,
        skills: [],
        certifications: [],
        projects: [],
      });
    } else if (role === 'hr') {
      const { companyName, website, industry, contactEmail, contactPhone, description } = profileDetails;

      if (!companyName || !contactEmail) {
        // Rollback user creation
        await User.findByIdAndDelete(user._id);
        return res.status(400).json({
          success: false,
          message: 'Company profile fields (companyName, contactEmail) are required',
        });
      }

      await Company.create({
        user: user._id,
        companyName,
        website,
        industry,
        description,
        contactEmail,
        contactPhone,
      });
    }

    // 4. Return token and user profile details
    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isApproved: user.isApproved,
      },
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check for user email
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Check if approved (HR profiles require admin approval)
    if (!user.isApproved) {
      return res.status(403).json({
        success: false,
        message: 'Your HR account is pending approval by the Placement Officer.',
      });
    }

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isApproved: user.isApproved,
      },
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current logged in user details
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let profile = null;
    if (user.role === 'student') {
      profile = await Student.findOne({ user: user._id });
    } else if (user.role === 'hr') {
      profile = await Company.findOne({ user: user._id });
    }

    res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isApproved: user.isApproved,
      },
      profile,
    });
  } catch (error) {
    console.error('getMe Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
