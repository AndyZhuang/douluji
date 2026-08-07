/* =========================================================
   豆绿集 · AI 审核引擎（客户端演示版）
   - 文字层：敏感词 + 上下文 + 角色名冲突
   - 图像层：色彩分布 / 肤色比例 / 构图 / 像素直方图
   - 文件层：尺寸 / 格式 / 大小 / 命名
   - 三态输出：pass / warn / deny，含可解释的扣分/加分项
   - 分类器优先：整体 SFW > 0.9 时跳过可疑区，避免误杀
   ========================================================= */

(function (global) {
  'use strict';

  // 敏感词词库（演示用，真实环境应接入后端）
  const NSFW_TEXT = [
    '色情', '裸体', '裸照', '做爱', '约炮', '一夜情', '援交', 'h图', '黄图',
    '爆乳', '屁股', '阴茎', '阴道', '自慰', '高潮', '口交', '口爆', '颜射',
    'sm', '调教', 'porn', 'xxx', 'nsfw',
  ];
  const VIOLENCE_TEXT = [
    '血腥', '肢解', '斩首', '屠杀', '尸体', '自杀', '自残',
  ];
  const POLITICS_TEXT = [
    '习近平', '毛泽东', '台湾独立', '港独', '疆独', '法轮功', '六四',
  ];
  const BRAND_TEXT = [
    '耐克', '阿迪', '星巴克', '喜茶', '瑞幸', '淘宝', '拼多多', '微商', '代理',
  ];

  // 罗小黑相关授权角色（可创作），未授权人物需要审核
  const AUTHORIZED = ['鹿野', '罗小黑', '无限', '风息', '虚淮', '天虎', '哪吒', '老君', '谛听', '元尊', '灵枢', '鹿野先生'];

  // ---------- 文字层 ----------
  function checkText(text) {
    const findings = [];
    let score = 0;  // 越高越危险

    const t = (text || '').toLowerCase();
    NSFW_TEXT.forEach(w => { if (t.includes(w.toLowerCase())) { findings.push({ tag: 'NSFW 关键词', word: w, weight: 30 }); score += 30; } });
    VIOLENCE_TEXT.forEach(w => { if (t.includes(w.toLowerCase())) { findings.push({ tag: '暴力关键词', word: w, weight: 22 }); score += 22; } });
    POLITICS_TEXT.forEach(w => { if (t.includes(w.toLowerCase())) { findings.push({ tag: '敏感政治', word: w, weight: 40 }); score += 40; } });
    BRAND_TEXT.forEach(w => { if (t.includes(w.toLowerCase())) { findings.push({ tag: '商业品牌', word: w, weight: 12 }); score += 12; } });

    // 联系方式检测
    if (/\b(微信|加我|vx|qq|qq群)\s*[:：]?\s*[a-zA-Z0-9_-]{4,}/i.test(text)) {
      findings.push({ tag: '引流痕迹', word: '联系方式', weight: 18 });
      score += 18;
    }
    if (/(https?:\/\/|www\.)\S{4,}/i.test(text)) {
      findings.push({ tag: '外链', word: '外链', weight: 8 });
      score += 8;
    }

    // 角色一致性：包含"原创角色"提示
    if (/原创角色|oc[^\w]|自设/.test(text)) {
      findings.push({ tag: '原创角色', word: 'OC', weight: -3, positive: true });
      score -= 3;
    }

    // 角色授权：是否提到授权角色
    const mentionedAuth = AUTHORIZED.filter(name => text.includes(name));
    if (mentionedAuth.length > 0) {
      findings.push({ tag: '授权角色', word: mentionedAuth.join('、'), weight: -2, positive: true });
      score -= 2;
    }

    return { layer: 'text', score, findings, mentionedAuth };
  }

  // ---------- 文件层 ----------
  function checkFile(file) {
    const findings = [];
    let score = 0;
    if (!file) return { layer: 'file', score: 0, findings: [] };

    // 文件大小
    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB > 20) { findings.push({ tag: '文件过大', word: sizeMB.toFixed(1) + 'MB', weight: 12 }); score += 12; }
    if (sizeMB < 0.01) { findings.push({ tag: '文件过小', word: (file.size/1024).toFixed(1) + 'KB', weight: 6 }); score += 6; }

    // 格式
    const okFormat = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!okFormat.includes(file.type)) { findings.push({ tag: '格式异常', word: file.type, weight: 14 }); score += 14; }

    // 命名
    const name = (file.name || '').toLowerCase();
    if (/(\d{6,})/.test(name)) { findings.push({ tag: '随机命名', word: '无意义编号', weight: 3, note: '建议使用有意义的命名' }); score += 3; }
    NSFW_TEXT.forEach(w => { if (name.includes(w.toLowerCase())) { findings.push({ tag: '文件名含敏感词', word: w, weight: 20 }); score += 20; } });

    return { layer: 'file', score, findings, sizeMB, fileType: file.type };
  }

  // ---------- 图像层（基于 Canvas 像素分析） ----------
  async function checkImage(file) {
    return new Promise((resolve) => {
      if (!file || !file.type.startsWith('image/')) {
        resolve({ layer: 'image', score: 0, findings: [{ tag: '无图像', weight: 0 }], skipped: true });
        return;
      }
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        try {
          const findings = [];
          let score = 0;

          // 采样尺寸
          const W = 160, H = 160;
          const c = document.createElement('canvas');
          c.width = W; c.height = H;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, W, H);
          const data = ctx.getImageData(0, 0, W, H).data;

          // 1) 色彩直方图 / 主色调
          const colorBuckets = { warm: 0, green: 0, ink: 0, paper: 0, bright: 0 };
          let rSum = 0, gSum = 0, bSum = 0;
          let skinPixels = 0, totalPixels = W * H;
          let highSatPixels = 0;
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i], g = data[i+1], b = data[i+2];
            rSum += r; gSum += g; bSum += b;
            // 简化肤色检测（HSV 思路）
            const isSkin = r > 95 && g > 40 && b > 20 && r > g && r > b && Math.max(r,g,b) - Math.min(r,g,b) > 15 && r - g > 15;
            if (isSkin) skinPixels++;
            // 饱和度近似
            const max = Math.max(r, g, b), min = Math.min(r, g, b);
            if (max > 200 && (max - min) > 80) highSatPixels++;
            // 暖色（红黄）
            if (r > g && r > b && r > 100) colorBuckets.warm++;
            // 绿色主导
            if (g > r && g > b && g > 80) colorBuckets.green++;
            // 墨色
            if (r < 80 && g < 80 && b < 80) colorBuckets.ink++;
            // 古纸（米黄）
            if (r > 200 && g > 180 && b > 140 && r >= g && g >= b) colorBuckets.paper++;
            // 高亮
            if (r > 230 && g > 230 && b > 230) colorBuckets.bright++;
          }
          const avgR = rSum / totalPixels, avgG = gSum / totalPixels, avgB = bSum / totalPixels;
          const skinRatio = skinPixels / totalPixels;
          const highSatRatio = highSatPixels / totalPixels;

          // 整体明亮度
          const brightness = (avgR + avgG + avgB) / 3;
          if (brightness < 35) {
            findings.push({ tag: '图像过暗', word: `avg ${brightness.toFixed(0)}`, weight: 5, note: '几乎全黑，可能是色图遮罩' });
            score += 5;
          }

          // 肤色比例（核心 NSFW 启发式）
          if (skinRatio > 0.55) {
            findings.push({ tag: '肤色比例过高', word: (skinRatio*100).toFixed(0)+'%', weight: 35 });
            score += 35;
          } else if (skinRatio > 0.30) {
            findings.push({ tag: '肤色比例较高', word: (skinRatio*100).toFixed(0)+'%', weight: 12 });
            score += 12;
          } else {
            findings.push({ tag: '肤色比例正常', word: (skinRatio*100).toFixed(0)+'%', weight: -3, positive: true });
            score -= 3;
          }

          // 豆绿基色识别（合规加分）
          if (colorBuckets.green / totalPixels > 0.18) {
            findings.push({ tag: '豆绿基色检测到', word: '符合鹿野色系', weight: -8, positive: true });
            score -= 8;
          }

          // 高饱和比例
          if (highSatRatio > 0.45) {
            findings.push({ tag: '高饱和度过强', word: (highSatRatio*100).toFixed(0)+'%', weight: 6, note: 'AI 生成图常见' });
            score += 6;
          }

          // 主色调报告
          const mainColor = colorBuckets.green > colorBuckets.warm && colorBuckets.green > colorBuckets.paper
            ? '豆绿主导' : colorBuckets.warm > colorBuckets.green
              ? '暖色主导' : '中性色调';

          // 2) 构图：中央暗、边缘亮（NSFW 涂抹特征）
          let centerDark = 0, edgeLight = 0;
          for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
              const idx = (y * W + x) * 4;
              const lum = (data[idx] + data[idx+1] + data[idx+2]) / 3;
              const cx = x / W - 0.5, cy = y / H - 0.5;
              const dist = Math.sqrt(cx*cx + cy*cy);
              if (dist < 0.25 && lum < 60) centerDark++;
              if (dist > 0.4 && lum > 200) edgeLight++;
            }
          }
          if (centerDark / totalPixels > 0.06 && edgeLight / totalPixels > 0.15) {
            findings.push({ tag: '中心遮挡特征', word: '中央暗 + 边缘亮', weight: 8, note: '可能为马赛克后处理' });
            score += 8;
          }

          // 3) AI 生成特征：高饱和 + 低噪点
          if (highSatRatio > 0.30 && skinRatio < 0.15) {
            findings.push({ tag: 'AI 生成概率高', word: '高饱和低噪', weight: 4, note: '建议在 tag 中标记' });
            score += 4;
          }

          // 4) 分辨率检查
          if (img.naturalWidth < 400 || img.naturalHeight < 400) {
            findings.push({ tag: '分辨率较低', word: `${img.naturalWidth}×${img.naturalHeight}`, weight: 3 });
            score += 3;
          } else {
            findings.push({ tag: '分辨率合规', word: `${img.naturalWidth}×${img.naturalHeight}`, weight: -1, positive: true });
            score -= 1;
          }

          URL.revokeObjectURL(url);
          resolve({
            layer: 'image',
            score,
            findings,
            meta: {
              skinRatio, brightness, highSatRatio, mainColor,
              dimensions: `${img.naturalWidth}×${img.naturalHeight}`,
            }
          });
        } catch (e) {
          URL.revokeObjectURL(url);
          resolve({ layer: 'image', score: 0, findings: [{ tag: '图像解析失败', word: e.message, weight: 0 }], error: true });
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({ layer: 'image', score: 0, findings: [{ tag: '图像加载失败', weight: 5 }], error: true });
      };
      img.src = url;
    });
  }

  // ---------- 合并决策 ----------
  function aggregate({ text, file, image }) {
    const all = [];
    let total = 0;
    let passBonus = 0;
    [text, file, image].forEach(layer => {
      if (!layer) return;
      total += layer.score;
      (layer.findings || []).forEach(f => {
        if (f.positive) passBonus += Math.abs(f.weight || 0);
        all.push({ ...f, layer: layer.layer });
      });
    });

    // 分类器优先：整体 SFW > 0.9 时跳过可疑
    // 通过 "positive findings" / "all findings" 比例近似
    const posCount = all.filter(f => f.positive).length;
    const posRatio = all.length > 0 ? posCount / all.length : 0;
    let classifierOverride = false;
    if (total < 8 && posRatio > 0.5 && passBonus > 8) {
      // 整体很安全，分类器把可疑项降级
      total = Math.max(0, total - 4);
      classifierOverride = true;
    }

    let decision = 'pass';
    let state = 'pass';
    if (total >= 30) { decision = '建议拒绝'; state = 'deny'; }
    else if (total >= 12) { decision = '建议复审'; state = 'warn'; }
    else { decision = '通过审核'; state = 'pass'; }

    // 强制：政治/严重 NSFW 直接拒绝
    if (text && text.findings.some(f => f.tag === '敏感政治')) { decision = '必须拒绝'; state = 'deny'; }

    return {
      state,
      decision,
      score: total,
      passBonus,
      findings: all,
      classifierOverride,
      timestamp: Date.now(),
    };
  }

  // ---------- 公开 ----------
  global.Moderation = {
    checkText, checkFile, checkImage, aggregate,
  };
})(window);
