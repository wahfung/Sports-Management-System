const express = require('express');
const { query } = require('../database');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const logger = require('../utils/logger');

const router = express.Router();

router.get('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { class_name, keyword, page = 1, limit = 20 } = req.query;
    let sql = 'SELECT id, name, class_name, created_at FROM users WHERE role = ?';
    const params = ['student'];

    if (class_name) {
      sql += ' AND class_name = ?';
      params.push(class_name);
    }
    if (keyword) {
      sql += ' AND name LIKE ?';
      params.push(`%${keyword}%`);
    }

    const countSql = sql.replace(
      'SELECT id, name, class_name, created_at',
      'SELECT COUNT(*) as total'
    );
    const countResult = await query(countSql, params);
    const total = countResult[0].total;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const students = await query(sql, params);
    res.json({ success: true, data: students, meta: { total, page: parseInt(page), limit: parseInt(limit) } });
  } catch (error) {
    logger.info(`Get students error: ${error.message}`);
    res.status(500).json({ success: false, error: '获取学生列表失败' });
  }
});

router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM training_records WHERE user_id = ?', [id]);
    await query('DELETE FROM users WHERE id = ? AND role = ?', [id, 'student']);
    logger.info(`Student deleted: id=${id}`);
    res.json({ success: true, data: { message: '删除成功' } });
  } catch (error) {
    logger.info(`Delete student error: ${error.message}`);
    res.status(500).json({ success: false, error: '删除失败' });
  }
});

router.put('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, class_name } = req.body;
    
    if (!name || !class_name) {
      return res.status(400).json({ success: false, error: '姓名和班级不能为空' });
    }

    const result = await query(
      'UPDATE users SET name = ?, class_name = ? WHERE id = ? AND role = ?',
      [name, class_name, id, 'student']
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: '未找到该学生记录' });
    }

    logger.info(`Student updated: id=${id}, name=${name}, class_name=${class_name}`);
    res.json({ success: true, data: { message: '更新成功' } });
  } catch (error) {
    logger.info(`Update student error: ${error.message}`);
    res.status(500).json({ success: false, error: '更新失败' });
  }
});

router.get('/classes', authMiddleware, adminOnly, async (req, res) => {
  try {
    const classes = await query(
      'SELECT DISTINCT class_name FROM users WHERE role = ? ORDER BY class_name',
      ['student']
    );
    res.json({ success: true, data: classes.map(c => c.class_name) });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取班级列表失败' });
  }
});

module.exports = router;
