const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);

// ─── Validation helpers ───────────────────────────────────────────
const validateEmail = (email) =>
  /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(email);

const validatePhone = (phone) =>
  /^(\+91[\s\-]?)?[6-9]\d{9}$/.test(phone.replace(/\s/g, ''));

const validatePassword = (pwd) => {
  const errors = [];
  if (pwd.length < 8)        errors.push('at least 8 characters');
  if (!/[A-Z]/.test(pwd))    errors.push('one uppercase letter');
  if (!/[a-z]/.test(pwd))    errors.push('one lowercase letter');
  if (!/[0-9]/.test(pwd))    errors.push('one number');
  return errors;
};

// ─── Register Citizen ─────────────────────────────────────────────
exports.registerUser = wrap(async (req, res) => {
  const { name, email, phone, password } = req.body;

  const missing = [];
  if (!name)     missing.push('name');
  if (!email)    missing.push('email');
  if (!phone)    missing.push('phone');
  if (!password) missing.push('password');
  if (missing.length) return res.status(400).json({ success: false, message: `Missing required fields: ${missing.join(', ')}` });

  if (!validateEmail(email))
    return res.status(400).json({ success: false, message: 'Invalid email address format' });
  if (!validatePhone(phone))
    return res.status(400).json({ success: false, message: 'Invalid phone number. Must be a valid 10-digit Indian mobile number (starts with 6–9)' });

  const pwdErrors = validatePassword(password);
  if (pwdErrors.length)
    return res.status(400).json({ success: false, message: `Password must contain: ${pwdErrors.join(', ')}` });

  if (await User.findOne({ email }))
    return res.status(409).json({ success: false, message: 'This email is already registered' });

  if (await User.findOne({ phone: { $regex: phone.replace(/\D/g,'') } }))
    return res.status(409).json({ success: false, message: 'This phone number is already registered' });

  const user = await User.create({ name: name.trim(), email: email.toLowerCase(), phone, password, role: 'user' });
  const token = generateToken(user._id);
  res.status(201).json({ success: true, token, user });
});

// ─── Register Admin ───────────────────────────────────────────────
exports.registerAdmin = wrap(async (req, res) => {
  const { name, email, phone, password, department, employeeId, inviteCode } = req.body;

  // Validate invite code
  if (!inviteCode || inviteCode !== process.env.ADMIN_INVITE_CODE)
    return res.status(403).json({ success: false, message: 'Invalid or missing admin invite code' });

  const missing = [];
  if (!name)       missing.push('name');
  if (!email)      missing.push('email');
  if (!phone)      missing.push('phone');
  if (!password)   missing.push('password');
  if (!department) missing.push('department');
  if (missing.length) return res.status(400).json({ success: false, message: `Missing required fields: ${missing.join(', ')}` });

  if (!validateEmail(email))
    return res.status(400).json({ success: false, message: 'Invalid email address format' });
  if (!validatePhone(phone))
    return res.status(400).json({ success: false, message: 'Invalid phone number. Must be a valid 10-digit Indian mobile number (starts with 6–9)' });

  const pwdErrors = validatePassword(password);
  if (pwdErrors.length)
    return res.status(400).json({ success: false, message: `Password must contain: ${pwdErrors.join(', ')}` });

  if (await User.findOne({ email }))
    return res.status(409).json({ success: false, message: 'This email is already registered' });

  const user = await User.create({
    name: name.trim(), email: email.toLowerCase(), phone, password,
    role: 'admin', department: department.trim(), employeeId: employeeId?.trim(),
  });

  const token = generateToken(user._id);
  res.status(201).json({ success: true, token, user });
});

// ─── Login (both roles) ───────────────────────────────────────────
exports.login = wrap(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  if (!validateEmail(email))
    return res.status(400).json({ success: false, message: 'Invalid email format' });

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password)))
    return res.status(401).json({ success: false, message: 'Incorrect email or password' });
  if (!user.isActive)
    return res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact support.' });

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user._id);
  res.json({ success: true, token, user });
});

// ─── Get current user ─────────────────────────────────────────────
exports.getMe = wrap(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, user });
});

// ─── Update profile ───────────────────────────────────────────────
exports.updateProfile = wrap(async (req, res) => {
  const { name, phone } = req.body;
  if (phone && !validatePhone(phone))
    return res.status(400).json({ success: false, message: 'Invalid phone number format' });
  const user = await User.findByIdAndUpdate(
    req.user._id, { name, phone }, { new: true, runValidators: true }
  );
  res.json({ success: true, user });
});

// ─── Change password ──────────────────────────────────────────────
exports.changePassword = wrap(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword)))
    return res.status(400).json({ success: false, message: 'Current password is incorrect' });
  const errors = validatePassword(newPassword);
  if (errors.length)
    return res.status(400).json({ success: false, message: `New password must contain: ${errors.join(', ')}` });
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password changed successfully' });
});
