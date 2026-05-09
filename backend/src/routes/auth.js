const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { query } = require('../database');
const { authMiddleware, JWT_SECRET } = require('../middleware/auth');
const logger = require('../utils/logger');

const router = express.Router();

function getErrors(req) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return errors.array()[0].msg;
  return null;
}

router.post('/register', [
  body('name').trim().notEmpty().withMessage('姓名不能为空'),
  body('class_name').trim().notEmpty().withMessage('班级不能为空'),
  body('password').isLength({ min: 6 }).withMessage('密码至少6位')
], async (req, res) => {
  try {
    const err = getErrors(req);
    if (err) return res.status(400).json({ success: false, error: err });

    const { name, class_name, password } = req.body;
    const existing = await query(
      'SELECT id FROM users WHERE name = ? AND class_name = ?', [name, class_name]
    );
    if (existing.length > 0) {
      return res.status(400).json({ success: false, error: '该姓名和班级已注册' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const result = await query(
      'INSERT INTO users (name, class_name, password, role) VALUES (?, ?, ?, ?)',
      [name, class_name, hashed, 'student']
    );
    logger.info(`Student registered: ${name}, class: ${class_name}`);
    res.json({ success: true, data: { id: result.insertId, name, class_name } });
  } catch (error) {
    logger.info(`Register error: ${error.message}`);
    res.status(500).json({ success: false, error: '注册失败' });
  }
});

router.post('/login', [
  body('name').trim().notEmpty().withMessage('请输入用户名'),
  body('password').notEmpty().withMessage('请输入密码')
], async (req, res) => {
  try {
    const err = getErrors(req);
    if (err) return res.status(400).json({ success: false, error: err });

    const { name, password } = req.body;
    const users = await query('SELECT * FROM users WHERE name = ?', [name]);
    if (users.length === 0) {
      return res.status(401).json({ success: false, error: '用户名或密码错误' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: '用户名或密码错误' });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, role: user.role, class_name: user.class_name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    logger.info(`User logged in: ${user.name} (${user.role})`);
    res.json({
      success: true,
      data: {
        token,
        user: { id: user.id, name: user.name, role: user.role, class_name: user.class_name }
      }
    });
  } catch (error) {
    logger.info(`Login error: ${error.message}`);
    res.status(500).json({ success: false, error: '登录失败' });
  }
});

router.put('/password', authMiddleware, [
  body('oldPassword').notEmpty().withMessage('请输入原密码'),
  body('newPassword').isLength({ min: 6 }).withMessage('新密码至少6位')
], async (req, res) => {
  try {
    const err = getErrors(req);
    if (err) return res.status(400).json({ success: false, error: err });

    const { oldPassword, newPassword } = req.body;
    const users = await query('SELECT password FROM users WHERE id = ?', [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({ success: false, error: '用户不存在' });
    }

    const isMatch = await bcrypt.compare(oldPassword, users[0].password);
    if (!isMatch) {
      return res.status(400).json({ success: false, error: '原密码错误' });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await query('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);
    logger.info(`Password changed: user ${req.user.name}`);
    res.json({ success: true, data: { message: '密码修改成功' } });
  } catch (error) {
    logger.info(`Password change error: ${error.message}`);
    res.status(500).json({ success: false, error: '修改密码失败' });
  }
});

module.exports = router;
