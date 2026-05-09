const express = require('express');
const multer = require('multer');
const path = require('path');
const { query } = require('../database');
const { authMiddleware } = require('../middleware/auth');
const logger = require('../utils/logger');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, '/app/uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.mp4', '.avi', '.mov', '.wmv', '.flv', '.mkv'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('不支持的视频格式'));
  }
});

// ========== Rule-based AI Analysis Engine ==========
function analyze800m(m) {
  const issues = [];
  const suggestions = [];
  const exercises = [];
  const guidance = [];

  const avgKnee = (m.leftKneeAngle + m.rightKneeAngle) / 2;
  const kneeDiff = m.bodySymmetry;

  if (m.torsoLean < 75) {
    issues.push(`身体前倾角度为${m.torsoLean}度，前倾过大（理想范围75-85度），可能导致重心不稳和步幅受限。`);
    suggestions.push('躯干直立训练：靠墙站立感受正确的躯干角度，保持核心收紧，每次30秒×5组。');
    exercises.push('平板支撑（45秒×4组）');
  } else if (m.torsoLean > 88) {
    issues.push(`身体过于直立（${m.torsoLean}度），缺乏适当前倾（理想75-85度），影响推进效率。`);
    suggestions.push('前倾跑练习：从墙壁倾斜支撑开始，逐步过渡到行进间保持5-10度前倾，每组30米×6组。');
    exercises.push('弓步走（20米×4组）');
  } else {
    issues.push(`躯干前倾角度${m.torsoLean}度，处于合理范围，但仍需注意保持稳定。`);
  }

  if (m.leftElbowAngle < 70 || m.rightElbowAngle < 70) {
    issues.push(`摆臂时肘关节角度偏小（左${m.leftElbowAngle}度/右${m.rightElbowAngle}度），手臂过于弯曲，摆臂效率低。理想角度为85-95度。`);
    suggestions.push('摆臂矫正：双手握拳放松，肘关节保持约90度，前摆不超过下巴高度，后摆不超过臀部，对镜练习5分钟/天。');
    exercises.push('原地摆臂练习（30秒×6组）');
  } else if (m.leftElbowAngle > 120 || m.rightElbowAngle > 120) {
    issues.push(`摆臂时手臂过于伸直（左${m.leftElbowAngle}度/右${m.rightElbowAngle}度），导致摆臂幅度过大，浪费能量。`);
    suggestions.push('屈臂摆动练习：手持轻物（如小水瓶），保持肘关节90度进行摆臂，每组30秒×5组。');
    exercises.push('弹力带摆臂训练（每侧20次×3组）');
  }

  if (kneeDiff > 12) {
    issues.push(`左右膝关节角度差异较大（差值${kneeDiff}度），双腿发力不均衡，可能存在肌力不对称或跑姿偏斜。`);
    suggestions.push('单腿力量训练：保加利亚分腿蹲，弱侧腿多做1组，每腿12次×4组，纠正双侧力量差异。');
    exercises.push('单腿深蹲（每腿10次×3组）、单腿提踵（每腿20次×3组）');
  }

  if (avgKnee < 140) {
    issues.push(`膝关节平均角度${Math.round(avgKnee)}度，蹬伸不够充分（理想为155-170度），影响步幅和推进力。`);
    suggestions.push('蹬伸强化：上坡跑30米×6组，专注后蹬阶段膝关节充分伸展；跨步跳30米×4组，强调蹬地力量。');
    exercises.push('跨步跳（30米×4组）、深蹲跳（15次×4组）');
  }

  if (m.armSwingRange > 35) {
    issues.push(`手臂摆动幅度过大（摆幅指数${m.armSwingRange}），导致身体左右晃动，浪费能量。`);
    suggestions.push('控制摆臂训练：双手各持一张纸跑步，保持纸不掉落来控制摆臂幅度，每组200米×4组。');
    exercises.push('俄罗斯转体（20次×3组）、核心稳定训练');
  }

  guidance.push(`基于MediaPipe姿态分析，你的800/1000米跑动作检测到${issues.length}个需要改进的方面。`);
  if (avgKnee < 150) {
    guidance.push('重点建议：加强下肢蹬伸力量，每周安排3次下肢力量训练（深蹲、弓步蹲、提踵），配合2次间歇跑训练（400米×6组），逐步提升步幅和蹬地效率。');
  }
  if (m.torsoLean < 75 || m.torsoLean > 88) {
    guidance.push('核心稳定性需要加强，建议每天进行10分钟核心训练（平板支撑、仰卧举腿、鸟狗式），帮助维持正确的跑步姿态。');
  }
  guidance.push('建议每周进行2-3次专项训练，每次训练前充分热身（慢跑+动态拉伸），训练后进行静态拉伸放松。');

  return {
    issues: issues.join('\n'),
    suggestions: suggestions.join('\n'),
    exercises: exercises.join('、'),
    guidance: guidance.join('\n')
  };
}

function analyzeLongJump(m) {
  const issues = [];
  const suggestions = [];
  const exercises = [];
  const guidance = [];

  const avgKnee = (m.leftKneeAngle + m.rightKneeAngle) / 2;
  const avgHip = (m.leftHipAngle + m.rightHipAngle) / 2;

  if (avgKnee > 160) {
    issues.push(`起跳阶段膝关节角度过大（平均${Math.round(avgKnee)}度），预蹲深度不足，无法充分蓄力。理想预蹲膝角为100-120度。`);
    suggestions.push('预蹲深度练习：面对镜子做半蹲起立，膝关节弯曲至约110度并保持2秒，感受正确的蓄力深度，每组15次×4组。');
    exercises.push('深蹲（15次×4组）');
  } else if (avgKnee < 90) {
    issues.push(`预蹲过深（膝角${Math.round(avgKnee)}度），导致起跳时蹬伸行程过长，爆发力分散。理想预蹲膝角为100-120度。`);
    suggestions.push('半蹲跳练习：控制下蹲深度至大腿与地面约45度角，快速蹬伸起跳，每组10次×4组。');
    exercises.push('半蹲跳（10次×4组）');
  } else {
    issues.push(`膝关节预蹲角度${Math.round(avgKnee)}度，蓄力深度较为合理。`);
  }

  if (m.armSwingRange < 15) {
    issues.push(`手臂摆动幅度不足（摆幅指数${m.armSwingRange}），预摆未能充分利用上肢带动力量，影响起跳高度和远度。`);
    suggestions.push('大幅摆臂练习：站立位做大幅度前后摆臂配合屈膝，感受手臂带动身体向上的节奏，每组20次×4组。');
    exercises.push('摆臂跳（15次×3组）');
  }

  if (avgHip < 140) {
    issues.push(`髋关节角度偏小（平均${Math.round(avgHip)}度），起跳时髋部未充分伸展，影响腾空高度。理想起跳时髋角应接近170-180度。`);
    suggestions.push('髋伸展训练：仰卧臀桥，顶端保持2秒充分伸髋，每组15次×4组；站立位后踢腿，每腿15次×3组。');
    exercises.push('臀桥（15次×4组）、后踢腿（每腿15次×3组）');
  }

  if (m.bodySymmetry > 15) {
    issues.push(`双腿发力不对称（左右膝角差${m.bodySymmetry}度），起跳时可能出现偏斜，影响跳远方向和距离。`);
    suggestions.push('单腿力量均衡训练：弱侧腿多做1组单腿深蹲和单腿跳，每腿10次×4组。');
    exercises.push('单腿深蹲（每腿10次×3组）');
  }

  if (m.torsoLean > 85) {
    issues.push(`腾空阶段身体过于直立（${m.torsoLean}度），未能做好收腹举腿动作，影响落地距离。`);
    suggestions.push('悬垂举腿练习：双手抓单杠做屈膝举腿和直腿举腿各15次×3组，增强腹部力量和收腿能力。');
    exercises.push('悬垂举腿（15次×3组）、V字两头起（15次×3组）');
  }

  guidance.push(`基于MediaPipe姿态分析，你的立定跳远动作检测到${issues.length}个需要改进的方面。`);
  guidance.push('立定跳远的关键在于"预摆-蹬伸-腾空-落地"四个环节的协调配合。建议重点加强下肢爆发力和核心力量训练。');
  if (avgKnee > 150 || avgHip < 150) {
    guidance.push('你的蹬伸力量是主要短板，建议每周3次深蹲和跳跃类练习（深蹲跳、箱式跳、连续蛙跳），逐步提升下肢爆发力。');
  }
  guidance.push('每次训练前做5分钟动态热身（高抬腿、开合跳），训练后做腿部拉伸放松。');

  return {
    issues: issues.join('\n'),
    suggestions: suggestions.join('\n'),
    exercises: exercises.join('、'),
    guidance: guidance.join('\n')
  };
}

function analyzeSitup(m) {
  const issues = [];
  const suggestions = [];
  const exercises = [];
  const guidance = [];

  const avgHip = (m.leftHipAngle + m.rightHipAngle) / 2;
  const avgKnee = (m.leftKneeAngle + m.rightKneeAngle) / 2;

  if (avgHip > 140) {
    issues.push(`起身阶段髋关节角度过大（平均${Math.round(avgHip)}度），说明卷腹幅度不足，腹肌收缩不充分。理想起身时髋角应在60-90度之间。`);
    suggestions.push('卷腹练习：仰卧屈膝，做上半程卷腹（肩胛骨离地即可），专注腹肌发力而非腰部代偿，30次×4组。');
    exercises.push('卷腹（30次×4组）');
  } else if (avgHip < 50) {
    issues.push(`起身幅度过大（髋角${Math.round(avgHip)}度），可能过度依赖髋屈肌发力，腹肌参与度降低，且增加腰椎压力。`);
    suggestions.push('控制幅度练习：起身至肩胛骨离地约30度即可，不需要完全坐起，专注腹直肌收缩，20次×4组。');
    exercises.push('半程卷腹（20次×4组）');
  } else {
    issues.push(`髋关节角度${Math.round(avgHip)}度，卷腹幅度基本合理。`);
  }

  if (avgKnee > 130) {
    issues.push(`膝关节角度偏大（${Math.round(avgKnee)}度），双腿未充分屈曲，可能导致腰部代偿发力。理想膝角为80-100度。`);
    suggestions.push('正确体位练习：仰卧时双脚平放地面，膝关节弯曲约90度，小腿与地面垂直，在此体位下做慢速仰卧起坐，15次×4组。');
    exercises.push('屈膝仰卧起坐（15次×4组）');
  } else if (avgKnee < 60) {
    issues.push(`膝关节过度弯曲（${Math.round(avgKnee)}度），双脚离臀部太近，可能限制动作幅度。`);
    suggestions.push('调整脚位：双脚前移至膝关节约90度位置，保持脚掌平放，重新建立正确的动作模式。');
  }

  if (m.torsoLean < 60) {
    issues.push(`躯干前屈角度不足（${m.torsoLean}度），起身高度不够，可能无法达到考试标准（肘触膝）。`);
    suggestions.push('全程仰卧起坐练习：双手交叉放于胸前，起身至双肘触膝，下落时肩胛骨触地，建立完整动作模式，20次×3组。');
    exercises.push('全程仰卧起坐（20次×3组）');
  }

  if (m.bodySymmetry > 10) {
    issues.push(`左右两侧发力不均衡（差值${m.bodySymmetry}度），起身时身体可能出现偏转，影响动作效率。`);
    suggestions.push('侧向核心训练：侧平板支撑每侧30秒×3组，仰卧自行车每侧20次×3组，改善两侧核心力量均衡性。');
    exercises.push('侧平板支撑（每侧30秒×3组）、仰卧自行车（每侧20次×3组）');
  }

  if (m.leftShoulderAngle > 150 || m.rightShoulderAngle > 150) {
    issues.push(`肩关节角度过大（左${m.leftShoulderAngle}度/右${m.rightShoulderAngle}度），双手可能抱头过紧，对颈椎施加不当压力。`);
    suggestions.push('手位矫正：双手交叉放于胸前或轻触耳侧（不抱头），做慢速仰卧起坐20次×3组，避免颈部代偿。');
    exercises.push('胸前交叉手仰卧起坐（20次×3组）');
  }

  guidance.push(`基于MediaPipe姿态分析，你的仰卧起坐动作检测到${issues.length}个需要改进的方面。`);
  guidance.push('仰卧起坐的核心是腹直肌的收缩能力和耐力。正确的发力模式是：呼气时腹肌收缩带动躯干卷起，而非腰部或颈部发力。');
  if (avgHip > 130) {
    guidance.push('建议先用慢速练习建立正确的神经肌肉连接，每天3-4组核心训练，逐步提高速度和耐力。');
  }
  guidance.push('呼吸配合很重要：起身时呼气，下落时吸气，保持节奏稳定。建议每天进行5-10分钟核心力量训练。');

  return {
    issues: issues.join('\n'),
    suggestions: suggestions.join('\n'),
    exercises: exercises.join('、'),
    guidance: guidance.join('\n')
  };
}

function analyzePullup(m) {
  const issues = [];
  const suggestions = [];
  const exercises = [];
  const guidance = [];

  const avgElbow = (m.leftElbowAngle + m.rightElbowAngle) / 2;
  const avgShoulder = (m.leftShoulderAngle + m.rightShoulderAngle) / 2;

  if (avgElbow > 140) {
    issues.push(`肘关节角度过大（平均${Math.round(avgElbow)}度），上拉高度不足，下巴可能未过杆。理想上拉顶点肘角应小于70度。`);
    suggestions.push('辅助引体向上：使用弹力带辅助，确保每次上拉下巴过杆，8次×4组，逐步减小弹力带阻力。');
    exercises.push('弹力带辅助引体向上（8次×4组）');
  } else if (avgElbow < 50) {
    issues.push(`肘关节角度较小（${Math.round(avgElbow)}度），上拉幅度充分，动作质量较好。`);
  }

  if (avgShoulder < 120) {
    issues.push(`肩关节活动范围不足（平均${Math.round(avgShoulder)}度），可能握距偏窄或肩部柔韧性不够，背阔肌激活不充分。`);
    suggestions.push('握距调整：将握距调整为肩宽的1.5倍；肩部柔韧性训练：门框拉伸每侧30秒×3组，肩环绕20次×3组。');
    exercises.push('宽握悬垂保持（30秒×5组）、肩部拉伸');
  }

  if (m.bodySymmetry > 12) {
    issues.push(`左右两侧发力不均衡（差值${m.bodySymmetry}度），上拉时身体可能出现偏斜或旋转。`);
    suggestions.push('单臂划船训练：弱侧多做1组，每侧12次×4组，改善双侧背部力量均衡性。');
    exercises.push('单臂哑铃划船（每侧12次×4组）');
  }

  if (m.torsoLean < 70) {
    issues.push(`身体前倾过大（${m.torsoLean}度），上拉过程中身体摆动明显，借助惯性完成动作，降低了训练效果。`);
    suggestions.push('严格引体向上：双脚交叉，核心收紧，消除身体摆动，宁可少做也要保证动作质量，5次×5组。');
    exercises.push('悬垂核心训练（屈膝举腿10次×3组）、平板支撑（60秒×3组）');
  }

  if (m.armSwingRange > 25) {
    issues.push(`动作过程中身体晃动幅度较大（摆幅指数${m.armSwingRange}），核心稳定性不足，影响发力效率。`);
    suggestions.push('悬垂稳定训练：悬垂状态下保持身体静止30秒×5组；L型悬垂（双腿前伸90度）15秒×4组。');
    exercises.push('L型悬垂（15秒×4组）');
  }

  const elbowDiff = Math.abs(m.leftElbowAngle - m.rightElbowAngle);
  if (elbowDiff > 15) {
    issues.push(`左右肘关节角度差异明显（左${m.leftElbowAngle}度/右${m.rightElbowAngle}度，差值${elbowDiff}度），一侧手臂力量可能较弱。`);
    suggestions.push('弱侧强化：弱侧单臂弹力带下拉15次×4组，逐步缩小双侧力量差距。');
    exercises.push('单臂弹力带下拉（弱侧15次×4组）');
  }

  guidance.push(`基于MediaPipe姿态分析，你的引体向上动作检测到${issues.length}个需要改进的方面。`);
  guidance.push('引体向上是上肢力量的综合体现，关键在于背阔肌的充分参与。正确的发力顺序是：肩胛骨下沉→背阔肌收缩→肘关节弯曲上拉。');
  if (avgElbow > 120) {
    guidance.push('当前上拉力量不足，建议从离心引体开始训练：跳上杆使下巴过杆，用5秒慢慢下放，5次×4组，这是提高引体向上最有效的方法。');
  }
  guidance.push('建议每周练习3-4次，每次间隔至少48小时让肌肉恢复。同时加强核心训练减少身体摆动。');

  return {
    issues: issues.join('\n'),
    suggestions: suggestions.join('\n'),
    exercises: exercises.join('、'),
    guidance: guidance.join('\n')
  };
}

function generateAnalysis(projectType, metrics) {
  switch (projectType) {
    case '800m': return analyze800m(metrics);
    case 'long_jump': return analyzeLongJump(metrics);
    case 'situp': return analyzeSitup(metrics);
    case 'pullup': return analyzePullup(metrics);
    default: return null;
  }
}

router.post('/upload', authMiddleware, upload.single('video'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: '请上传视频文件' });
    }

    const { project_type, pose_metrics } = req.body;
    const validTypes = ['800m', 'long_jump', 'situp', 'pullup'];
    if (!validTypes.includes(project_type)) {
      return res.status(400).json({ success: false, error: '无效的项目类型' });
    }

    let metrics;
    try {
      metrics = JSON.parse(pose_metrics);
    } catch (e) {
      return res.status(400).json({ success: false, error: '姿态数据解析失败' });
    }

    const analysis = generateAnalysis(project_type, metrics);
    if (!analysis) {
      return res.status(400).json({ success: false, error: '分析失败' });
    }

    const videoPath = `/uploads/${req.file.filename}`;
    const result = await query(
      `INSERT INTO training_records (user_id, project_type, video_path, ai_issues, ai_suggestions, ai_exercises, ai_guidance)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, project_type, videoPath, analysis.issues, analysis.suggestions, analysis.exercises, analysis.guidance]
    );

    logger.info(`Training record created: user=${req.user.name}, project=${project_type}, frames=${metrics.frameCount || 0}`);
    res.json({
      success: true,
      data: {
        id: result.insertId,
        project_type,
        video_path: videoPath,
        ai_issues: analysis.issues,
        ai_suggestions: analysis.suggestions,
        ai_exercises: analysis.exercises,
        ai_guidance: analysis.guidance,
        pose_metrics: metrics,
        created_at: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.info(`Upload error: ${error.message}`);
    res.status(500).json({ success: false, error: '上传失败' });
  }
});

router.get('/records', authMiddleware, async (req, res) => {
  try {
    const { project_type } = req.query;
    let sql = 'SELECT * FROM training_records WHERE user_id = ?';
    const params = [req.user.id];
    if (project_type) {
      sql += ' AND project_type = ?';
      params.push(project_type);
    }
    sql += ' ORDER BY created_at DESC';
    const records = await query(sql, params);
    res.json({ success: true, data: records });
  } catch (error) {
    logger.info(`Get records error: ${error.message}`);
    res.status(500).json({ success: false, error: '获取记录失败' });
  }
});

router.get('/records/all', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: '权限不足' });
    }
    const { project_type, class_name } = req.query;
    let sql = `SELECT t.*, u.name as student_name, u.class_name
               FROM training_records t JOIN users u ON t.user_id = u.id WHERE 1=1`;
    const params = [];
    if (project_type) {
      sql += ' AND t.project_type = ?';
      params.push(project_type);
    }
    if (class_name) {
      sql += ' AND u.class_name = ?';
      params.push(class_name);
    }
    sql += ' ORDER BY t.created_at DESC';
    const records = await query(sql, params);
    res.json({ success: true, data: records });
  } catch (error) {
    logger.info(`Get all records error: ${error.message}`);
    res.status(500).json({ success: false, error: '获取记录失败' });
  }
});

module.exports = router;
