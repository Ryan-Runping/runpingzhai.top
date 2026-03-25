import type { QuestionBank } from '../types';

// ==================== 英语题库 ====================

export const englishQuizBanks: QuestionBank[] = [
  {
    id: 'en-primary-vocab-1',
    title: '小学英语基础词汇',
    subject: '英语',
    gradeLevel: '小学',
    gameType: 'quiz',
    description: '涵盖小学1-3年级常见英语词汇',
    questionCount: 10,
    questions: [
      { type: 'quiz', question: '"苹果"的英文是什么？', options: ['Apple', 'Banana', 'Orange', 'Grape'], correctIndex: 0, explanation: 'Apple 是苹果' },
      { type: 'quiz', question: '"猫"的英文是什么？', options: ['Dog', 'Cat', 'Bird', 'Fish'], correctIndex: 1, explanation: 'Cat 是猫' },
      { type: 'quiz', question: '"红色"的英文是什么？', options: ['Blue', 'Green', 'Red', 'Yellow'], correctIndex: 2, explanation: 'Red 是红色' },
      { type: 'quiz', question: '"书"的英文是什么？', options: ['Pen', 'Pencil', 'Ruler', 'Book'], correctIndex: 3, explanation: 'Book 是书' },
      { type: 'quiz', question: '"老师"的英文是什么？', options: ['Teacher', 'Student', 'Doctor', 'Nurse'], correctIndex: 0, explanation: 'Teacher 是老师' },
      { type: 'quiz', question: '"星期一"的英文是什么？', options: ['Sunday', 'Monday', 'Tuesday', 'Wednesday'], correctIndex: 1, explanation: 'Monday 是星期一' },
      { type: 'quiz', question: '"水"的英文是什么？', options: ['Milk', 'Juice', 'Water', 'Tea'], correctIndex: 2, explanation: 'Water 是水' },
      { type: 'quiz', question: '"大"的英文是什么？', options: ['Small', 'Tall', 'Short', 'Big'], correctIndex: 3, explanation: 'Big 是大' },
      { type: 'quiz', question: '"母亲"的英文是什么？', options: ['Mother', 'Father', 'Sister', 'Brother'], correctIndex: 0, explanation: 'Mother 是母亲' },
      { type: 'quiz', question: '"学校"的英文是什么？', options: ['Home', 'School', 'Park', 'Zoo'], correctIndex: 1, explanation: 'School 是学校' },
    ],
  },
  {
    id: 'en-middle-vocab-1',
    title: '初中英语核心词汇',
    subject: '英语',
    gradeLevel: '初中',
    gameType: 'quiz',
    description: '初中7-9年级高频英语词汇测试',
    questionCount: 10,
    questions: [
      { type: 'quiz', question: '"environment" 的中文意思是？', options: ['环境', '娱乐', '设备', '实验'], correctIndex: 0 },
      { type: 'quiz', question: '"encourage" 的中文意思是？', options: ['阻止', '鼓励', '忽视', '破坏'], correctIndex: 1 },
      { type: 'quiz', question: '"although" 的中文意思是？', options: ['因为', '所以', '虽然', '但是'], correctIndex: 2 },
      { type: 'quiz', question: '"experience" 的中文意思是？', options: ['实验', '表达', '期望', '经验'], correctIndex: 3 },
      { type: 'quiz', question: '"communicate" 的中文意思是？', options: ['交流', '竞争', '比较', '完成'], correctIndex: 0 },
      { type: 'quiz', question: '"responsibility" 的中文意思是？', options: ['机会', '责任', '能力', '知识'], correctIndex: 1 },
      { type: 'quiz', question: '"independent" 的中文意思是？', options: ['依赖的', '不同的', '独立的', '重要的'], correctIndex: 2 },
      { type: 'quiz', question: '"government" 的中文意思是？', options: ['环境', '发展', '教育', '政府'], correctIndex: 3 },
      { type: 'quiz', question: '"technology" 的中文意思是？', options: ['技术', '生物', '地理', '历史'], correctIndex: 0 },
      { type: 'quiz', question: '"population" 的中文意思是？', options: ['污染', '人口', '位置', '保护'], correctIndex: 1 },
    ],
  },
  {
    id: 'en-high-vocab-1',
    title: '高中英语高频词汇',
    subject: '英语',
    gradeLevel: '高中',
    gameType: 'quiz',
    description: '高考英语高频词汇精选',
    questionCount: 10,
    questions: [
      { type: 'quiz', question: '"phenomenon" 的中文意思是？', options: ['现象', '哲学', '摄影', '药学'], correctIndex: 0 },
      { type: 'quiz', question: '"consciousness" 的中文意思是？', options: ['结论', '意识', '一致', '后果'], correctIndex: 1 },
      { type: 'quiz', question: '"sophisticated" 的中文意思是？', options: ['简单的', '愚蠢的', '复杂精密的', '普通的'], correctIndex: 2 },
      { type: 'quiz', question: '"unprecedented" 的中文意思是？', options: ['不精确的', '无关紧要的', '不受欢迎的', '前所未有的'], correctIndex: 3 },
      { type: 'quiz', question: '"inevitable" 的中文意思是？', options: ['不可避免的', '看不见的', '难以置信的', '不完整的'], correctIndex: 0 },
      { type: 'quiz', question: '"comprehensive" 的中文意思是？', options: ['有竞争力的', '全面的', '有同情心的', '强制的'], correctIndex: 1 },
      { type: 'quiz', question: '"contemporary" 的中文意思是？', options: ['临时的', '保守的', '当代的', '有争议的'], correctIndex: 2 },
      { type: 'quiz', question: '"significant" 的中文意思是？', options: ['类似的', '简单的', '单一的', '重要的'], correctIndex: 3 },
      { type: 'quiz', question: '"perspective" 的中文意思是？', options: ['观点', '坚持', '说服', '完美'], correctIndex: 0 },
      { type: 'quiz', question: '"sustainability" 的中文意思是？', options: ['敏感性', '可持续性', '适合性', '稳定性'], correctIndex: 1 },
    ],
  },
];

// ==================== 数学题库 ====================

export const mathQuizBanks: QuestionBank[] = [
  {
    id: 'math-primary-calc-1',
    title: '小学口算练习',
    subject: '数学',
    gradeLevel: '小学',
    gameType: 'quiz',
    description: '加减乘除基础口算',
    questionCount: 10,
    questions: [
      { type: 'quiz', question: '25 + 37 = ?', options: ['52', '62', '72', '42'], correctIndex: 1 },
      { type: 'quiz', question: '100 - 46 = ?', options: ['64', '44', '54', '56'], correctIndex: 2 },
      { type: 'quiz', question: '8 × 7 = ?', options: ['54', '56', '48', '63'], correctIndex: 1 },
      { type: 'quiz', question: '72 ÷ 9 = ?', options: ['7', '9', '6', '8'], correctIndex: 3 },
      { type: 'quiz', question: '156 + 244 = ?', options: ['400', '390', '410', '300'], correctIndex: 0 },
      { type: 'quiz', question: '1000 - 375 = ?', options: ['635', '625', '615', '725'], correctIndex: 1 },
      { type: 'quiz', question: '12 × 11 = ?', options: ['121', '122', '132', '142'], correctIndex: 2 },
      { type: 'quiz', question: '144 ÷ 12 = ?', options: ['11', '13', '14', '12'], correctIndex: 3 },
      { type: 'quiz', question: '3.5 + 2.8 = ?', options: ['6.3', '6.2', '5.3', '6.1'], correctIndex: 0 },
      { type: 'quiz', question: '50 × 30 = ?', options: ['1200', '1500', '1800', '1000'], correctIndex: 1 },
    ],
  },
  {
    id: 'math-middle-1',
    title: '初中数学基础',
    subject: '数学',
    gradeLevel: '初中',
    gameType: 'quiz',
    description: '方程、几何、函数基础题',
    questionCount: 10,
    questions: [
      { type: 'quiz', question: '解方程：2x + 5 = 15，x = ?', options: ['5', '10', '7', '3'], correctIndex: 0 },
      { type: 'quiz', question: '(-3) × (-4) = ?', options: ['-12', '12', '-7', '7'], correctIndex: 1 },
      { type: 'quiz', question: '三角形内角和为多少度？', options: ['360°', '270°', '180°', '90°'], correctIndex: 2 },
      { type: 'quiz', question: '圆的面积公式是？', options: ['2πr', 'πd', 'πr', 'πr²'], correctIndex: 3 },
      { type: 'quiz', question: '|−8| = ?', options: ['8', '-8', '0', '±8'], correctIndex: 0 },
      { type: 'quiz', question: '直角三角形中，斜边长5，一直角边长3，另一直角边长？', options: ['3', '4', '2', '6'], correctIndex: 1 },
      { type: 'quiz', question: 'y = 2x + 1，当 x = 3 时，y = ?', options: ['5', '6', '7', '8'], correctIndex: 2 },
      { type: 'quiz', question: '√64 = ?', options: ['6', '7', '9', '8'], correctIndex: 3 },
      { type: 'quiz', question: '一元二次方程 x² - 5x + 6 = 0 的解是？', options: ['x=2, x=3', 'x=1, x=6', 'x=-2, x=-3', 'x=2, x=-3'], correctIndex: 0 },
      { type: 'quiz', question: '等腰三角形两腰相等，如果底角是50°，顶角是多少度？', options: ['50°', '80°', '100°', '60°'], correctIndex: 1 },
    ],
  },
  {
    id: 'math-high-1',
    title: '高中数学精选',
    subject: '数学',
    gradeLevel: '高中',
    gameType: 'quiz',
    description: '函数、三角、数列基础',
    questionCount: 10,
    questions: [
      { type: 'quiz', question: 'sin 30° = ?', options: ['1/2', '√2/2', '√3/2', '1'], correctIndex: 0 },
      { type: 'quiz', question: 'log₂8 = ?', options: ['2', '3', '4', '8'], correctIndex: 1 },
      { type: 'quiz', question: '等差数列 1,4,7,10,... 第10项是？', options: ['25', '27', '28', '31'], correctIndex: 2 },
      { type: 'quiz', question: 'f(x) = x² 的导数 f\'(x) = ?', options: ['x', 'x²', '2x²', '2x'], correctIndex: 3 },
      { type: 'quiz', question: 'cos 60° = ?', options: ['1/2', '√2/2', '√3/2', '0'], correctIndex: 0 },
      { type: 'quiz', question: '等比数列 2,6,18,54,... 的公比是？', options: ['2', '3', '4', '6'], correctIndex: 1 },
      { type: 'quiz', question: 'i² = ?（i为虚数单位）', options: ['1', 'i', '-1', '-i'], correctIndex: 2 },
      { type: 'quiz', question: '集合 A={1,2,3}，B={2,3,4}，A∩B = ?', options: ['{1,2,3,4}', '{1,4}', '{2,3,4}', '{2,3}'], correctIndex: 3 },
      { type: 'quiz', question: 'tan 45° = ?', options: ['1', '0', '√3', '√2'], correctIndex: 0 },
      { type: 'quiz', question: '向量 a=(1,2) 和 b=(3,4) 的点积 a·b = ?', options: ['10', '11', '7', '5'], correctIndex: 1 },
    ],
  },
];

// ==================== 语文题库 ====================

export const chineseQuizBanks: QuestionBank[] = [
  {
    id: 'cn-primary-1',
    title: '小学语文字词',
    subject: '语文',
    gradeLevel: '小学',
    gameType: 'quiz',
    description: '小学常见字词测试',
    questionCount: 10,
    questions: [
      { type: 'quiz', question: '"鸟语花香"形容的是什么季节？', options: ['春天', '夏天', '秋天', '冬天'], correctIndex: 0 },
      { type: 'quiz', question: '"悬崖"的"崖"字读音是？', options: ['ái', 'yá', 'yà', 'āi'], correctIndex: 1 },
      { type: 'quiz', question: '下列哪个是反义词对？', options: ['大小-多少', '高兴-开心', '黑暗-光明', '美丽-漂亮'], correctIndex: 2 },
      { type: 'quiz', question: '"床前明月光"的作者是？', options: ['杜甫', '白居易', '王维', '李白'], correctIndex: 3 },
      { type: 'quiz', question: '"桃红柳绿"描写的是什么？', options: ['春天景色', '夏天景色', '秋天景色', '冬天景色'], correctIndex: 0 },
      { type: 'quiz', question: '"鹅鹅鹅，曲项向天歌"的作者是？', options: ['李白', '骆宾王', '杜甫', '王维'], correctIndex: 1 },
      { type: 'quiz', question: '下列哪个词语书写正确？', options: ['以经', '已今', '已经', '以今'], correctIndex: 2 },
      { type: 'quiz', question: '"一日不见"后面应该接什么？', options: ['三秋之隔', '百日不忘', '千里之遥', '如隔三秋'], correctIndex: 3 },
      { type: 'quiz', question: '"守株待兔"这个故事告诉我们什么道理？', options: ['不能心存侥幸', '要勤劳勇敢', '要互相帮助', '要诚实守信'], correctIndex: 0 },
      { type: 'quiz', question: '"人之初，性本善"出自哪部经典？', options: ['百家姓', '三字经', '千字文', '弟子规'], correctIndex: 1 },
    ],
  },
  {
    id: 'cn-middle-1',
    title: '初中语文古诗词',
    subject: '语文',
    gradeLevel: '初中',
    gameType: 'quiz',
    description: '初中必背古诗词填空',
    questionCount: 10,
    questions: [
      { type: 'quiz', question: '"海内存知己，___"下一句是？', options: ['天涯若比邻', '天涯共此时', '天涯何处无芳草', '天涯沦落人'], correctIndex: 0 },
      { type: 'quiz', question: '"出淤泥而不染，___"下一句是？', options: ['清水出芙蓉', '濯清涟而不妖', '映日荷花别样红', '接天莲叶无穷碧'], correctIndex: 1 },
      { type: 'quiz', question: '"先天下之忧而忧"的作者是？', options: ['欧阳修', '苏轼', '范仲淹', '王安石'], correctIndex: 2 },
      { type: 'quiz', question: '"山重水复疑无路"的下一句是？', options: ['一览众山小', '万紫千红总是春', '春风又绿江南岸', '柳暗花明又一村'], correctIndex: 3 },
      { type: 'quiz', question: '"学而不思则罔，思而不学则殆"出自？', options: ['《论语》', '《孟子》', '《大学》', '《中庸》'], correctIndex: 0 },
      { type: 'quiz', question: '"会当凌绝顶，一览众山小"描写的是？', options: ['华山', '泰山', '黄山', '庐山'], correctIndex: 1 },
      { type: 'quiz', question: '"长风破浪会有时，___"下一句？', options: ['吹面不寒杨柳风', '春风不度玉门关', '直挂云帆济沧海', '风正一帆悬'], correctIndex: 2 },
      { type: 'quiz', question: '"但愿人长久，千里共婵娟"的作者是？', options: ['李白', '杜甫', '白居易', '苏轼'], correctIndex: 3 },
      { type: 'quiz', question: '"醉翁之意不在酒"出自？', options: ['《醉翁亭记》', '《岳阳楼记》', '《桃花源记》', '《小石潭记》'], correctIndex: 0 },
      { type: 'quiz', question: '"知之为知之，不知为不知"出自谁的名言？', options: ['老子', '孔子', '孟子', '庄子'], correctIndex: 1 },
    ],
  },
];

// ==================== 理科题库 ====================

export const scienceQuizBanks: QuestionBank[] = [
  {
    id: 'sci-middle-1',
    title: '初中物理基础',
    subject: '理科',
    gradeLevel: '初中',
    gameType: 'quiz',
    description: '物理基础概念和公式',
    questionCount: 10,
    questions: [
      { type: 'quiz', question: '光在真空中的传播速度约为？', options: ['3×10⁸ m/s', '3×10⁶ m/s', '3×10⁵ m/s', '3×10⁷ m/s'], correctIndex: 0 },
      { type: 'quiz', question: '水的沸点（标准大气压下）是？', options: ['90°C', '100°C', '110°C', '120°C'], correctIndex: 1 },
      { type: 'quiz', question: '牛顿第一定律又称为？', options: ['万有引力定律', '动量守恒定律', '惯性定律', '能量守恒定律'], correctIndex: 2 },
      { type: 'quiz', question: '电流的单位是？', options: ['伏特', '欧姆', '瓦特', '安培'], correctIndex: 3 },
      { type: 'quiz', question: '声音在空气中的传播速度约为？', options: ['340 m/s', '300 m/s', '400 m/s', '240 m/s'], correctIndex: 0 },
      { type: 'quiz', question: '1千瓦时(度)等于多少焦耳？', options: ['3.6×10⁵ J', '3.6×10⁶ J', '3.6×10³ J', '3.6×10⁴ J'], correctIndex: 1 },
      { type: 'quiz', question: '凸透镜对光线有什么作用？', options: ['反射', '折射', '会聚', '发散'], correctIndex: 2 },
      { type: 'quiz', question: '功率的计算公式是？', options: ['P=Fs', 'P=Fv', 'P=mgh', 'P=W/t'], correctIndex: 3 },
      { type: 'quiz', question: '下列哪种材料是导体？', options: ['铜', '塑料', '橡胶', '玻璃'], correctIndex: 0 },
      { type: 'quiz', question: '大气压强随海拔升高如何变化？', options: ['增大', '减小', '不变', '先增后减'], correctIndex: 1 },
    ],
  },
  {
    id: 'sci-high-chem-1',
    title: '高中化学元素周期表',
    subject: '理科',
    gradeLevel: '高中',
    gameType: 'quiz',
    description: '元素周期表基础知识',
    questionCount: 10,
    questions: [
      { type: 'quiz', question: '原子序数为1的元素是？', options: ['氢(H)', '氦(He)', '锂(Li)', '碳(C)'], correctIndex: 0 },
      { type: 'quiz', question: '食盐的化学式是？', options: ['NaOH', 'NaCl', 'Na₂CO₃', 'Na₂SO₄'], correctIndex: 1 },
      { type: 'quiz', question: '氧气的化学式是？', options: ['O', 'O₃', 'O₂', 'OH'], correctIndex: 2 },
      { type: 'quiz', question: 'pH=7的溶液是？', options: ['酸性', '碱性', '弱酸性', '中性'], correctIndex: 3 },
      { type: 'quiz', question: '铁的化学符号是？', options: ['Fe', 'Au', 'Ag', 'Cu'], correctIndex: 0 },
      { type: 'quiz', question: '稀有气体又称为？', options: ['活泼气体', '惰性气体', '可燃气体', '有毒气体'], correctIndex: 1 },
      { type: 'quiz', question: '光合作用的主要产物是？', options: ['二氧化碳和水', '氮气和氧气', '葡萄糖和氧气', '蛋白质和脂肪'], correctIndex: 2 },
      { type: 'quiz', question: '酸和碱反应生成盐和水，这叫什么反应？', options: ['氧化反应', '还原反应', '置换反应', '中和反应'], correctIndex: 3 },
      { type: 'quiz', question: 'CO₂的化学名称是？', options: ['二氧化碳', '一氧化碳', '碳酸', '碳化钙'], correctIndex: 0 },
      { type: 'quiz', question: '金(Au)位于周期表第几周期？', options: ['第5周期', '第6周期', '第4周期', '第7周期'], correctIndex: 1 },
    ],
  },
];

// ==================== 打地鼠题库 ====================

export const whackAMoleBanks: QuestionBank[] = [
  {
    id: 'wam-en-primary-1',
    title: '打地鼠-小学英语动物',
    subject: '英语',
    gradeLevel: '小学',
    gameType: 'whack-a-mole',
    description: '快速识别正确的动物英文单词',
    questionCount: 8,
    questions: [
      { type: 'whack-a-mole', target: 'Cat', distractors: ['Cap', 'Car', 'Can', 'Cab'] },
      { type: 'whack-a-mole', target: 'Dog', distractors: ['Dig', 'Dug', 'Dot', 'Doe'] },
      { type: 'whack-a-mole', target: 'Fish', distractors: ['Fist', 'Dish', 'Wish', 'Figs'] },
      { type: 'whack-a-mole', target: 'Bird', distractors: ['Bind', 'Bite', 'Bred', 'Burn'] },
      { type: 'whack-a-mole', target: 'Bear', distractors: ['Beer', 'Bean', 'Beat', 'Bead'] },
      { type: 'whack-a-mole', target: 'Lion', distractors: ['Line', 'Link', 'Lint', 'Like'] },
      { type: 'whack-a-mole', target: 'Duck', distractors: ['Deck', 'Dick', 'Dock', 'Dusk'] },
      { type: 'whack-a-mole', target: 'Frog', distractors: ['From', 'Fog', 'Flag', 'Free'] },
    ],
  },
  {
    id: 'wam-math-primary-1',
    title: '打地鼠-小学数学速算',
    subject: '数学',
    gradeLevel: '小学',
    gameType: 'whack-a-mole',
    description: '快速点击正确的计算结果',
    questionCount: 8,
    questions: [
      { type: 'whack-a-mole', target: '15', distractors: ['13', '17', '12', '16'] },
      { type: 'whack-a-mole', target: '24', distractors: ['22', '26', '28', '20'] },
      { type: 'whack-a-mole', target: '36', distractors: ['32', '38', '34', '40'] },
      { type: 'whack-a-mole', target: '45', distractors: ['43', '47', '42', '48'] },
      { type: 'whack-a-mole', target: '56', distractors: ['54', '58', '52', '60'] },
      { type: 'whack-a-mole', target: '72', distractors: ['70', '74', '68', '76'] },
      { type: 'whack-a-mole', target: '81', distractors: ['79', '83', '78', '84'] },
      { type: 'whack-a-mole', target: '100', distractors: ['98', '102', '96', '104'] },
    ],
  },
];

// ==================== 记忆翻牌题库 ====================

export const memoryCardBanks: QuestionBank[] = [
  {
    id: 'mc-en-primary-1',
    title: '翻牌配对-小学英语水果',
    subject: '英语',
    gradeLevel: '小学',
    gameType: 'memory-cards',
    description: '水果的中英文配对',
    questionCount: 8,
    questions: [
      { type: 'memory-cards', card1: 'Apple', card2: '苹果' },
      { type: 'memory-cards', card1: 'Banana', card2: '香蕉' },
      { type: 'memory-cards', card1: 'Orange', card2: '橘子' },
      { type: 'memory-cards', card1: 'Grape', card2: '葡萄' },
      { type: 'memory-cards', card1: 'Watermelon', card2: '西瓜' },
      { type: 'memory-cards', card1: 'Strawberry', card2: '草莓' },
      { type: 'memory-cards', card1: 'Peach', card2: '桃子' },
      { type: 'memory-cards', card1: 'Cherry', card2: '樱桃' },
    ],
  },
  {
    id: 'mc-cn-middle-1',
    title: '翻牌配对-初中古诗名句',
    subject: '语文',
    gradeLevel: '初中',
    gameType: 'memory-cards',
    description: '古诗上下句配对',
    questionCount: 8,
    questions: [
      { type: 'memory-cards', card1: '床前明月光', card2: '疑是地上霜' },
      { type: 'memory-cards', card1: '举头望明月', card2: '低头思故乡' },
      { type: 'memory-cards', card1: '春眠不觉晓', card2: '处处闻啼鸟' },
      { type: 'memory-cards', card1: '海内存知己', card2: '天涯若比邻' },
      { type: 'memory-cards', card1: '大漠孤烟直', card2: '长河落日圆' },
      { type: 'memory-cards', card1: '会当凌绝顶', card2: '一览众山小' },
      { type: 'memory-cards', card1: '落霞与孤鹜齐飞', card2: '秋水共长天一色' },
      { type: 'memory-cards', card1: '山重水复疑无路', card2: '柳暗花明又一村' },
    ],
  },
];

// ==================== 幸运转盘题库 ====================

export const spinWheelBanks: QuestionBank[] = [
  {
    id: 'sw-en-primary-1',
    title: '转盘抽题-小学英语',
    subject: '英语',
    gradeLevel: '小学',
    gameType: 'spin-wheel',
    description: '随机抽取英语问题',
    questionCount: 8,
    questions: [
      { type: 'spin-wheel', label: '颜色', question: '说出3种颜色的英文', answer: 'Red, Blue, Green...' },
      { type: 'spin-wheel', label: '动物', question: '说出3种动物的英文', answer: 'Cat, Dog, Bird...' },
      { type: 'spin-wheel', label: '数字', question: '用英文从1数到20', answer: 'One, Two, Three...' },
      { type: 'spin-wheel', label: '食物', question: '说出3种食物的英文', answer: 'Rice, Bread, Noodle...' },
      { type: 'spin-wheel', label: '家庭', question: '说出4个家庭成员的英文', answer: 'Father, Mother, Sister, Brother' },
      { type: 'spin-wheel', label: '星期', question: '说出星期一到星期五的英文', answer: 'Monday, Tuesday...' },
      { type: 'spin-wheel', label: '身体', question: '说出5个身体部位的英文', answer: 'Head, Hand, Foot, Eye, Ear' },
      { type: 'spin-wheel', label: '运动', question: '说出3种运动的英文', answer: 'Basketball, Football, Swimming' },
    ],
  },
  {
    id: 'sw-math-primary-1',
    title: '转盘抽题-小学数学',
    subject: '数学',
    gradeLevel: '小学',
    gameType: 'spin-wheel',
    description: '随机抽取数学挑战',
    questionCount: 8,
    questions: [
      { type: 'spin-wheel', label: '加法', question: '计算：456 + 789 = ?', answer: '1245' },
      { type: 'spin-wheel', label: '减法', question: '计算：1000 - 367 = ?', answer: '633' },
      { type: 'spin-wheel', label: '乘法', question: '计算：25 × 12 = ?', answer: '300' },
      { type: 'spin-wheel', label: '除法', question: '计算：144 ÷ 8 = ?', answer: '18' },
      { type: 'spin-wheel', label: '分数', question: '1/2 + 1/4 = ?', answer: '3/4' },
      { type: 'spin-wheel', label: '面积', question: '长方形长8cm宽5cm，面积是？', answer: '40平方厘米' },
      { type: 'spin-wheel', label: '周长', question: '正方形边长6cm，周长是？', answer: '24厘米' },
      { type: 'spin-wheel', label: '应用', question: '小明有15个苹果，送给同学7个，还剩多少？', answer: '8个' },
    ],
  },
];

// ==================== 开宝箱题库 ====================

export const treasureBoxBanks: QuestionBank[] = [
  {
    id: 'tb-cn-primary-1',
    title: '宝箱探险-小学语文',
    subject: '语文',
    gradeLevel: '小学',
    gameType: 'treasure-box',
    description: '打开宝箱回答语文问题',
    questionCount: 9,
    questions: [
      { type: 'treasure-box', question: '"举世闻名"的"举"是什么意思？', answer: '全', hint: '想想"举国上下"', points: 10 },
      { type: 'treasure-box', question: '补全成语：守株___兔', answer: '待', hint: '等待的意思', points: 10 },
      { type: 'treasure-box', question: '"春风又绿江南岸"中的"绿"是什么词性？', answer: '动词', hint: '使...变绿', points: 20 },
      { type: 'treasure-box', question: '《草》的作者是谁？', answer: '白居易', hint: '"离离原上草"', points: 10 },
      { type: 'treasure-box', question: '补全诗句：两个黄鹂鸣翠柳，___', answer: '一行白鹭上青天', hint: '杜甫的诗', points: 20 },
      { type: 'treasure-box', question: '"不以为然"的"然"是什么意思？', answer: '对的/正确', hint: '不认为是对的', points: 15 },
      { type: 'treasure-box', question: '《西游记》的作者是？', answer: '吴承恩', hint: '明代小说家', points: 10 },
      { type: 'treasure-box', question: '"风声鹤唳"形容什么？', answer: '惊慌害怕', hint: '草木皆兵', points: 15 },
      { type: 'treasure-box', question: '成语"画龙点睛"中"点"了什么？', answer: '眼睛', hint: '最后的关键', points: 10 },
    ],
  },
];

// ==================== 字母排序题库 ====================

export const anagramBanks: QuestionBank[] = [
  {
    id: 'ag-en-primary-1',
    title: '拼写挑战-小学英语',
    subject: '英语',
    gradeLevel: '小学',
    gameType: 'anagram',
    description: '拖拽字母拼出正确单词',
    questionCount: 10,
    questions: [
      { type: 'anagram', word: 'APPLE', hint: '一种红色的水果 🍎' },
      { type: 'anagram', word: 'HAPPY', hint: '高兴的 😊' },
      { type: 'anagram', word: 'WATER', hint: '生命之源 💧' },
      { type: 'anagram', word: 'MUSIC', hint: '美妙的旋律 🎵' },
      { type: 'anagram', word: 'TIGER', hint: '百兽之王的朋友 🐅' },
      { type: 'anagram', word: 'GREEN', hint: '草地的颜色 🟢' },
      { type: 'anagram', word: 'HOUSE', hint: '温暖的家 🏠' },
      { type: 'anagram', word: 'SMILE', hint: '露出你的牙齿 😁' },
      { type: 'anagram', word: 'CLOUD', hint: '天上飘的白色的 ☁️' },
      { type: 'anagram', word: 'HEART', hint: '爱的形状 ❤️' },
    ],
  },
  {
    id: 'ag-en-middle-1',
    title: '拼写挑战-初中英语',
    subject: '英语',
    gradeLevel: '初中',
    gameType: 'anagram',
    description: '初中英语核心词汇拼写',
    questionCount: 10,
    questions: [
      { type: 'anagram', word: 'BEAUTIFUL', hint: '美丽的' },
      { type: 'anagram', word: 'IMPORTANT', hint: '重要的' },
      { type: 'anagram', word: 'DIFFERENT', hint: '不同的' },
      { type: 'anagram', word: 'WONDERFUL', hint: '精彩的' },
      { type: 'anagram', word: 'EDUCATION', hint: '教育' },
      { type: 'anagram', word: 'CELEBRATE', hint: '庆祝' },
      { type: 'anagram', word: 'ADVENTURE', hint: '冒险' },
      { type: 'anagram', word: 'KNOWLEDGE', hint: '知识' },
      { type: 'anagram', word: 'CHALLENGE', hint: '挑战' },
      { type: 'anagram', word: 'TRADITION', hint: '传统' },
    ],
  },
];

// ==================== 句子排序题库 ====================

export const sentenceOrderBanks: QuestionBank[] = [
  {
    id: 'so-en-primary-1',
    title: '句子排序-小学英语',
    subject: '英语',
    gradeLevel: '小学',
    gameType: 'sentence-order',
    description: '将打乱的英文单词排成正确句子',
    questionCount: 8,
    questions: [
      { type: 'sentence-order', correctOrder: ['I', 'like', 'to', 'eat', 'apples'], hint: '我喜欢吃苹果' },
      { type: 'sentence-order', correctOrder: ['She', 'is', 'a', 'good', 'teacher'], hint: '她是一位好老师' },
      { type: 'sentence-order', correctOrder: ['We', 'go', 'to', 'school', 'every', 'day'], hint: '我们每天去上学' },
      { type: 'sentence-order', correctOrder: ['The', 'cat', 'is', 'on', 'the', 'table'], hint: '猫在桌子上' },
      { type: 'sentence-order', correctOrder: ['He', 'can', 'swim', 'very', 'well'], hint: '他游泳游得很好' },
      { type: 'sentence-order', correctOrder: ['My', 'mother', 'cooks', 'delicious', 'food'], hint: '我妈妈做的饭很好吃' },
      { type: 'sentence-order', correctOrder: ['There', 'are', 'many', 'books', 'in', 'the', 'library'], hint: '图书馆里有很多书' },
      { type: 'sentence-order', correctOrder: ['It', 'is', 'a', 'sunny', 'day', 'today'], hint: '今天是个晴天' },
    ],
  },
  {
    id: 'so-cn-primary-1',
    title: '句子排序-小学语文',
    subject: '语文',
    gradeLevel: '小学',
    gameType: 'sentence-order',
    description: '将打乱的词语排成通顺的句子',
    questionCount: 8,
    questions: [
      { type: 'sentence-order', correctOrder: ['小鸟', '在', '树上', '唱歌'] },
      { type: 'sentence-order', correctOrder: ['我', '每天', '都', '认真', '写作业'] },
      { type: 'sentence-order', correctOrder: ['春天', '来了', '花儿', '开了'] },
      { type: 'sentence-order', correctOrder: ['老师', '正在', '教室里', '上课'] },
      { type: 'sentence-order', correctOrder: ['妈妈', '给', '我', '买了', '一本', '新书'] },
      { type: 'sentence-order', correctOrder: ['天上', '的', '星星', '一闪', '一闪', '的'] },
      { type: 'sentence-order', correctOrder: ['小朋友们', '在', '操场上', '快乐地', '玩耍'] },
      { type: 'sentence-order', correctOrder: ['这朵', '花', '开得', '非常', '漂亮'] },
    ],
  },
];

// ==================== 分组归类题库 ====================

export const groupSortBanks: QuestionBank[] = [
  {
    id: 'gs-en-primary-1',
    title: '分组归类-动物分类',
    subject: '英语',
    gradeLevel: '小学',
    gameType: 'group-sort',
    description: '将动物按类别分组',
    questionCount: 1,
    questions: [
      {
        type: 'group-sort',
        groups: [
          { name: 'Farm Animals 🐄', items: ['Cow', 'Pig', 'Chicken', 'Sheep'] },
          { name: 'Wild Animals 🦁', items: ['Lion', 'Tiger', 'Elephant', 'Monkey'] },
          { name: 'Sea Animals 🐟', items: ['Dolphin', 'Shark', 'Whale', 'Octopus'] },
        ],
      },
    ],
  },
  {
    id: 'gs-sci-middle-1',
    title: '分组归类-物质分类',
    subject: '理科',
    gradeLevel: '初中',
    gameType: 'group-sort',
    description: '将物质按导体和绝缘体分类',
    questionCount: 1,
    questions: [
      {
        type: 'group-sort',
        groups: [
          { name: '导体 ⚡', items: ['铜', '铁', '铝', '盐水'] },
          { name: '绝缘体 🔒', items: ['橡胶', '塑料', '玻璃', '干木头'] },
        ],
      },
    ],
  },
  {
    id: 'gs-cn-primary-1',
    title: '分组归类-词语分类',
    subject: '语文',
    gradeLevel: '小学',
    gameType: 'group-sort',
    description: '将词语按类别分组',
    questionCount: 1,
    questions: [
      {
        type: 'group-sort',
        groups: [
          { name: '颜色 🎨', items: ['红色', '蓝色', '绿色', '黄色'] },
          { name: '动物 🐾', items: ['小猫', '小狗', '金鱼', '兔子'] },
          { name: '水果 🍎', items: ['苹果', '香蕉', '西瓜', '草莓'] },
        ],
      },
    ],
  },
  {
    id: 'gs-math-middle-1',
    title: '分组归类-数学概念',
    subject: '数学',
    gradeLevel: '初中',
    gameType: 'group-sort',
    description: '将数学概念分类',
    questionCount: 1,
    questions: [
      {
        type: 'group-sort',
        groups: [
          { name: '平面图形', items: ['三角形', '正方形', '圆', '梯形'] },
          { name: '立体图形', items: ['球', '圆柱', '圆锥', '正方体'] },
        ],
      },
    ],
  },
];

// ==================== 判断正误题库 ====================

export const trueFalseBanks: QuestionBank[] = [
  {
    id: 'tf-math-primary-1',
    title: '判断正误-小学数学',
    subject: '数学',
    gradeLevel: '小学',
    gameType: 'true-false',
    description: '判断数学陈述是否正确',
    questionCount: 10,
    questions: [
      { type: 'true-false', statement: '3 + 5 = 8', isTrue: true, explanation: '3加5确实等于8' },
      { type: 'true-false', statement: '所有正方形都是长方形', isTrue: true, explanation: '正方形是特殊的长方形' },
      { type: 'true-false', statement: '1千克 = 100克', isTrue: false, explanation: '1千克 = 1000克' },
      { type: 'true-false', statement: '三角形有4条边', isTrue: false, explanation: '三角形有3条边' },
      { type: 'true-false', statement: '偶数都能被2整除', isTrue: true },
      { type: 'true-false', statement: '0是自然数', isTrue: true, explanation: '在中国数学标准中，0是自然数' },
      { type: 'true-false', statement: '圆有无数条对称轴', isTrue: true },
      { type: 'true-false', statement: '5 × 0 = 5', isTrue: false, explanation: '任何数乘以0都等于0' },
      { type: 'true-false', statement: '1小时 = 60分钟', isTrue: true },
      { type: 'true-false', statement: '平行四边形的对角相等', isTrue: true },
    ],
  },
  {
    id: 'tf-sci-middle-1',
    title: '判断正误-初中科学',
    subject: '理科',
    gradeLevel: '初中',
    gameType: 'true-false',
    description: '判断科学常识是否正确',
    questionCount: 10,
    questions: [
      { type: 'true-false', statement: '水的化学式是H2O', isTrue: true },
      { type: 'true-false', statement: '声音可以在真空中传播', isTrue: false, explanation: '声音需要介质传播，不能在真空中传播' },
      { type: 'true-false', statement: '地球是太阳系中最大的行星', isTrue: false, explanation: '木星是太阳系中最大的行星' },
      { type: 'true-false', statement: '光的传播速度比声音快', isTrue: true },
      { type: 'true-false', statement: '铁在潮湿环境中容易生锈', isTrue: true },
      { type: 'true-false', statement: '人体最大的器官是肝脏', isTrue: false, explanation: '人体最大的器官是皮肤' },
      { type: 'true-false', statement: '植物通过光合作用释放氧气', isTrue: true },
      { type: 'true-false', statement: '月球自身会发光', isTrue: false, explanation: '月球反射太阳光' },
      { type: 'true-false', statement: '金属一般是热的良导体', isTrue: true },
      { type: 'true-false', statement: 'DNA的全称是脱氧核糖核酸', isTrue: true },
    ],
  },
  {
    id: 'tf-en-primary-1',
    title: '判断正误-小学英语',
    subject: '英语',
    gradeLevel: '小学',
    gameType: 'true-false',
    description: '判断英语知识是否正确',
    questionCount: 10,
    questions: [
      { type: 'true-false', statement: '"Dog"的意思是"猫"', isTrue: false, explanation: 'Dog是狗，Cat才是猫' },
      { type: 'true-false', statement: '"Monday"是星期一', isTrue: true },
      { type: 'true-false', statement: '英语有26个字母', isTrue: true },
      { type: 'true-false', statement: '"Apple"是一种蔬菜', isTrue: false, explanation: 'Apple是苹果，是水果' },
      { type: 'true-false', statement: '"Thank you"表示感谢', isTrue: true },
      { type: 'true-false', statement: '"She"指的是男性', isTrue: false, explanation: 'She是她，指女性' },
      { type: 'true-false', statement: '"December"是12月', isTrue: true },
      { type: 'true-false', statement: '"Breakfast"是晚餐的意思', isTrue: false, explanation: 'Breakfast是早餐' },
      { type: 'true-false', statement: '"Happy"的意思是开心', isTrue: true },
      { type: 'true-false', statement: '"One hundred"是100', isTrue: true },
    ],
  },
];

// ==================== 填空挑战题库 ====================

export const fillBlankBanks: QuestionBank[] = [
  {
    id: 'fb-cn-primary-1',
    title: '填空-小学语文成语',
    subject: '语文',
    gradeLevel: '小学',
    gameType: 'fill-blank',
    description: '补全成语中的缺失字',
    questionCount: 10,
    questions: [
      { type: 'fill-blank', sentence: '守株___兔', answer: '待', hint: '等待的意思' },
      { type: 'fill-blank', sentence: '画蛇___足', answer: '添', hint: '多余地增加' },
      { type: 'fill-blank', sentence: '亡羊___牢', answer: '补', hint: '修补的意思' },
      { type: 'fill-blank', sentence: '掩耳___铃', answer: '盗', hint: '偷的意思' },
      { type: 'fill-blank', sentence: '刻舟___剑', answer: '求', hint: '寻找的意思' },
      { type: 'fill-blank', sentence: '一箭双___', answer: '雕', hint: '一种猛禽' },
      { type: 'fill-blank', sentence: '对牛弹___', answer: '琴', hint: '一种乐器' },
      { type: 'fill-blank', sentence: '画龙点___', answer: '睛', hint: '眼睛的一部分' },
      { type: 'fill-blank', sentence: '杯弓蛇___', answer: '影', hint: '光产生的' },
      { type: 'fill-blank', sentence: '叶公好___', answer: '龙', hint: '传说中的神兽' },
    ],
  },
  {
    id: 'fb-en-middle-1',
    title: '填空-初中英语语法',
    subject: '英语',
    gradeLevel: '初中',
    gameType: 'fill-blank',
    description: '填入正确的英语单词',
    questionCount: 10,
    questions: [
      { type: 'fill-blank', sentence: 'She ___ to school every day.', answer: 'goes', hint: '第三人称单数' },
      { type: 'fill-blank', sentence: 'I have ___ finished my homework.', answer: 'already', hint: '表示已经' },
      { type: 'fill-blank', sentence: 'The book is ___ the table.', answer: 'on', hint: '在...上面' },
      { type: 'fill-blank', sentence: 'He is taller ___ his brother.', answer: 'than', hint: '比较级用词' },
      { type: 'fill-blank', sentence: 'We ___ playing basketball now.', answer: 'are', hint: '现在进行时be动词' },
      { type: 'fill-blank', sentence: 'There ___ many students in the classroom.', answer: 'are', hint: '复数形式' },
      { type: 'fill-blank', sentence: 'I would like ___ drink some water.', answer: 'to', hint: '不定式标志' },
      { type: 'fill-blank', sentence: 'She asked me ___ I was from.', answer: 'where', hint: '询问地点' },
      { type: 'fill-blank', sentence: 'This is the ___ beautiful flower I have ever seen.', answer: 'most', hint: '最高级' },
      { type: 'fill-blank', sentence: 'If it ___ tomorrow, we will stay at home.', answer: 'rains', hint: '条件句用一般现在时' },
    ],
  },
  {
    id: 'fb-math-middle-1',
    title: '填空-初中数学公式',
    subject: '数学',
    gradeLevel: '初中',
    gameType: 'fill-blank',
    description: '填入数学公式中的缺失部分',
    questionCount: 8,
    questions: [
      { type: 'fill-blank', sentence: '圆的面积公式：S = π___²', answer: 'r', hint: '半径的英文缩写' },
      { type: 'fill-blank', sentence: '勾股定理：a² + b² = ___²', answer: 'c', hint: '斜边' },
      { type: 'fill-blank', sentence: '速度公式：v = s ÷ ___', answer: 't', hint: '时间的英文缩写' },
      { type: 'fill-blank', sentence: '长方形面积 = 长 × ___', answer: '宽', hint: '另一条边' },
      { type: 'fill-blank', sentence: '三角形内角和 = ___°', answer: '180', hint: '一个平角' },
      { type: 'fill-blank', sentence: '圆的周长 = 2___r', answer: 'π', hint: '圆周率' },
      { type: 'fill-blank', sentence: '(a+b)² = a² + 2ab + ___', answer: 'b²', hint: '完全平方公式' },
      { type: 'fill-blank', sentence: '概率的取值范围是 0 到 ___', answer: '1', hint: '最大概率值' },
    ],
  },
];

// ==================== 气球爆破题库 ====================

export const balloonPopBanks: QuestionBank[] = [
  {
    id: 'bp-en-primary-1',
    title: '气球爆破-小学英语颜色',
    subject: '英语',
    gradeLevel: '小学',
    gameType: 'balloon-pop',
    description: '戳破正确答案的气球',
    questionCount: 8,
    questions: [
      { type: 'balloon-pop', question: '"红色"的英文是？', correctAnswer: 'Red', wrongAnswers: ['Blue', 'Green', 'Yellow'] },
      { type: 'balloon-pop', question: '"蓝色"的英文是？', correctAnswer: 'Blue', wrongAnswers: ['Red', 'Pink', 'Black'] },
      { type: 'balloon-pop', question: '"绿色"的英文是？', correctAnswer: 'Green', wrongAnswers: ['Gray', 'Gold', 'Brown'] },
      { type: 'balloon-pop', question: '"白色"的英文是？', correctAnswer: 'White', wrongAnswers: ['Black', 'Brown', 'Blue'] },
      { type: 'balloon-pop', question: '"紫色"的英文是？', correctAnswer: 'Purple', wrongAnswers: ['Pink', 'Peach', 'Plum'] },
      { type: 'balloon-pop', question: '"橙色"的英文是？', correctAnswer: 'Orange', wrongAnswers: ['Red', 'Yellow', 'Brown'] },
      { type: 'balloon-pop', question: '"黑色"的英文是？', correctAnswer: 'Black', wrongAnswers: ['Blue', 'Brown', 'Gray'] },
      { type: 'balloon-pop', question: '"粉色"的英文是？', correctAnswer: 'Pink', wrongAnswers: ['Purple', 'Peach', 'Red'] },
    ],
  },
  {
    id: 'bp-math-primary-1',
    title: '气球爆破-小学数学速算',
    subject: '数学',
    gradeLevel: '小学',
    gameType: 'balloon-pop',
    description: '快速找到正确的计算结果',
    questionCount: 8,
    questions: [
      { type: 'balloon-pop', question: '7 × 8 = ?', correctAnswer: '56', wrongAnswers: ['54', '48', '63'] },
      { type: 'balloon-pop', question: '125 + 75 = ?', correctAnswer: '200', wrongAnswers: ['190', '210', '180'] },
      { type: 'balloon-pop', question: '1000 - 347 = ?', correctAnswer: '653', wrongAnswers: ['647', '753', '553'] },
      { type: 'balloon-pop', question: '9 × 9 = ?', correctAnswer: '81', wrongAnswers: ['72', '89', '91'] },
      { type: 'balloon-pop', question: '144 ÷ 12 = ?', correctAnswer: '12', wrongAnswers: ['11', '13', '14'] },
      { type: 'balloon-pop', question: '25 × 4 = ?', correctAnswer: '100', wrongAnswers: ['90', '110', '80'] },
      { type: 'balloon-pop', question: '3.5 + 4.5 = ?', correctAnswer: '8', wrongAnswers: ['7', '7.5', '9'] },
      { type: 'balloon-pop', question: '50% of 200 = ?', correctAnswer: '100', wrongAnswers: ['50', '150', '200'] },
    ],
  },
];

// ==================== 迷宫追逐题库 ====================

export const mazeChaseBanks: QuestionBank[] = [
  {
    id: 'mc2-en-primary-1',
    title: '迷宫追逐-小学英语',
    subject: '英语',
    gradeLevel: '小学',
    gameType: 'maze-chase',
    description: '在迷宫中追逐正确答案',
    questionCount: 8,
    questions: [
      { type: 'maze-chase', question: '"猫"的英文？', correctAnswer: 'Cat', wrongAnswers: ['Cap', 'Car', 'Can'] },
      { type: 'maze-chase', question: '"太阳"的英文？', correctAnswer: 'Sun', wrongAnswers: ['Son', 'Sum', 'Run'] },
      { type: 'maze-chase', question: '"快乐"的英文？', correctAnswer: 'Happy', wrongAnswers: ['Angry', 'Sad', 'Tired'] },
      { type: 'maze-chase', question: '"学校"的英文？', correctAnswer: 'School', wrongAnswers: ['Shop', 'Shore', 'Show'] },
      { type: 'maze-chase', question: '"星期天"的英文？', correctAnswer: 'Sunday', wrongAnswers: ['Monday', 'Saturday', 'Friday'] },
      { type: 'maze-chase', question: '"水果"的英文？', correctAnswer: 'Fruit', wrongAnswers: ['Food', 'Foot', 'Fish'] },
      { type: 'maze-chase', question: '"家庭"的英文？', correctAnswer: 'Family', wrongAnswers: ['Friend', 'Funny', 'Famous'] },
      { type: 'maze-chase', question: '"音乐"的英文？', correctAnswer: 'Music', wrongAnswers: ['Movie', 'Match', 'Mouse'] },
    ],
  },
  {
    id: 'mc2-math-primary-1',
    title: '迷宫追逐-数学乘法表',
    subject: '数学',
    gradeLevel: '小学',
    gameType: 'maze-chase',
    description: '追逐正确的乘法结果',
    questionCount: 8,
    questions: [
      { type: 'maze-chase', question: '6 × 7 = ?', correctAnswer: '42', wrongAnswers: ['36', '48', '49'] },
      { type: 'maze-chase', question: '8 × 9 = ?', correctAnswer: '72', wrongAnswers: ['63', '81', '64'] },
      { type: 'maze-chase', question: '5 × 12 = ?', correctAnswer: '60', wrongAnswers: ['55', '65', '50'] },
      { type: 'maze-chase', question: '7 × 7 = ?', correctAnswer: '49', wrongAnswers: ['42', '56', '47'] },
      { type: 'maze-chase', question: '11 × 11 = ?', correctAnswer: '121', wrongAnswers: ['111', '132', '110'] },
      { type: 'maze-chase', question: '9 × 6 = ?', correctAnswer: '54', wrongAnswers: ['48', '56', '63'] },
      { type: 'maze-chase', question: '4 × 8 = ?', correctAnswer: '32', wrongAnswers: ['28', '36', '24'] },
      { type: 'maze-chase', question: '12 × 12 = ?', correctAnswer: '144', wrongAnswers: ['132', '156', '124'] },
    ],
  },
];

// ==================== 猜词游戏题库 ====================

export const hangmanBanks: QuestionBank[] = [
  {
    id: 'hm-en-primary-1',
    title: '猜词-小学英语动物',
    subject: '英语',
    gradeLevel: '小学',
    gameType: 'hangman',
    description: '猜出隐藏的动物英文单词',
    questionCount: 8,
    questions: [
      { type: 'hangman', word: 'ELEPHANT', hint: '最大的陆地动物 🐘', category: '动物' },
      { type: 'hangman', word: 'GIRAFFE', hint: '脖子最长的动物 🦒', category: '动物' },
      { type: 'hangman', word: 'DOLPHIN', hint: '海洋中最聪明的动物 🐬', category: '动物' },
      { type: 'hangman', word: 'PENGUIN', hint: '不会飞的黑白小鸟 🐧', category: '动物' },
      { type: 'hangman', word: 'BUTTERFLY', hint: '花丛中飞舞的美丽昆虫 🦋', category: '动物' },
      { type: 'hangman', word: 'CROCODILE', hint: '河里的大嘴巴 🐊', category: '动物' },
      { type: 'hangman', word: 'KANGAROO', hint: '有口袋的跳跳动物 🦘', category: '动物' },
      { type: 'hangman', word: 'DINOSAUR', hint: '已灭绝的远古巨兽 🦕', category: '动物' },
    ],
  },
  {
    id: 'hm-cn-middle-1',
    title: '猜词-初中语文成语',
    subject: '语文',
    gradeLevel: '初中',
    gameType: 'hangman',
    description: '猜出四字成语（拼音首字母）',
    questionCount: 8,
    questions: [
      { type: 'hangman', word: 'SBDG', hint: '形容数量极少 (四字成语首字母)', category: '成语' },
      { type: 'hangman', word: 'HLHQ', hint: '形容春天万物复苏 (四字成语首字母)', category: '成语' },
      { type: 'hangman', word: 'YLLM', hint: '比喻在困境中看到希望 (四字成语首字母)', category: '成语' },
      { type: 'hangman', word: 'WFBT', hint: '形容景色非常美丽 (四字成语首字母)', category: '成语' },
      { type: 'hangman', word: 'RXGD', hint: '形容人非常多 (四字成语首字母)', category: '成语' },
      { type: 'hangman', word: 'QFWB', hint: '形容变化很大 (四字成语首字母)', category: '成语' },
      { type: 'hangman', word: 'YRDX', hint: '形容雨过天晴 (四字成语首字母)', category: '成语' },
      { type: 'hangman', word: 'BSWQ', hint: '形容知识渊博 (四字成语首字母)', category: '成语' },
    ],
  },
  {
    id: 'hm-en-middle-1',
    title: '猜词-初中英语学科词汇',
    subject: '英语',
    gradeLevel: '初中',
    gameType: 'hangman',
    description: '猜出学科相关英文单词',
    questionCount: 8,
    questions: [
      { type: 'hangman', word: 'SCIENCE', hint: '探索自然规律的学科 🔬', category: '学科' },
      { type: 'hangman', word: 'HISTORY', hint: '研究过去发生的事 📜', category: '学科' },
      { type: 'hangman', word: 'GEOGRAPHY', hint: '研究地球和环境 🌍', category: '学科' },
      { type: 'hangman', word: 'MATHEMATICS', hint: '和数字打交道 🔢', category: '学科' },
      { type: 'hangman', word: 'LITERATURE', hint: '阅读名著和诗歌 📚', category: '学科' },
      { type: 'hangman', word: 'CHEMISTRY', hint: '研究物质变化 ⚗️', category: '学科' },
      { type: 'hangman', word: 'PHYSICS', hint: '研究力和运动 🎯', category: '学科' },
      { type: 'hangman', word: 'BIOLOGY', hint: '研究生命和生物 🧬', category: '学科' },
    ],
  },
];

// ==================== 单词搜索题库 ====================

export const wordSearchBanks: QuestionBank[] = [
  {
    id: 'ws-en-primary-1',
    title: '单词搜索-小学英语水果',
    subject: '英语',
    gradeLevel: '小学',
    gameType: 'word-search',
    description: '在字母矩阵中找出水果单词',
    questionCount: 1,
    questions: [
      { type: 'word-search', words: ['APPLE', 'BANANA', 'GRAPE', 'MANGO', 'PEACH', 'LEMON'], hint: '都是水果哦 🍎' },
    ],
  },
  {
    id: 'ws-en-primary-2',
    title: '单词搜索-小学英语动物',
    subject: '英语',
    gradeLevel: '小学',
    gameType: 'word-search',
    description: '在字母矩阵中找出动物单词',
    questionCount: 1,
    questions: [
      { type: 'word-search', words: ['CAT', 'DOG', 'BIRD', 'FISH', 'BEAR', 'LION', 'DUCK'], hint: '都是动物哦 🐾' },
    ],
  },
  {
    id: 'ws-en-middle-1',
    title: '单词搜索-初中英语学科',
    subject: '英语',
    gradeLevel: '初中',
    gameType: 'word-search',
    description: '在字母矩阵中找出学科单词',
    questionCount: 1,
    questions: [
      { type: 'word-search', words: ['MATH', 'MUSIC', 'ART', 'SPORT', 'ENGLISH', 'SCIENCE'], hint: '都是学科哦 📚' },
    ],
  },
];

// ==================== 速度配对题库 ====================

export const speedMatchBanks: QuestionBank[] = [
  {
    id: 'sm-en-primary-1',
    title: '速度配对-小学英语反义词',
    subject: '英语',
    gradeLevel: '小学',
    gameType: 'speed-match',
    description: '快速判断英语反义词配对',
    questionCount: 10,
    questions: [
      { type: 'speed-match', term: 'Big', definition: '大的' },
      { type: 'speed-match', term: 'Small', definition: '小的' },
      { type: 'speed-match', term: 'Hot', definition: '热的' },
      { type: 'speed-match', term: 'Cold', definition: '冷的' },
      { type: 'speed-match', term: 'Fast', definition: '快的' },
      { type: 'speed-match', term: 'Slow', definition: '慢的' },
      { type: 'speed-match', term: 'Happy', definition: '开心的' },
      { type: 'speed-match', term: 'Sad', definition: '悲伤的' },
      { type: 'speed-match', term: 'Old', definition: '老的' },
      { type: 'speed-match', term: 'Young', definition: '年轻的' },
    ],
  },
  {
    id: 'sm-sci-middle-1',
    title: '速度配对-初中化学元素',
    subject: '理科',
    gradeLevel: '初中',
    gameType: 'speed-match',
    description: '快速匹配化学元素符号和名称',
    questionCount: 10,
    questions: [
      { type: 'speed-match', term: 'H', definition: '氢' },
      { type: 'speed-match', term: 'O', definition: '氧' },
      { type: 'speed-match', term: 'C', definition: '碳' },
      { type: 'speed-match', term: 'N', definition: '氮' },
      { type: 'speed-match', term: 'Fe', definition: '铁' },
      { type: 'speed-match', term: 'Cu', definition: '铜' },
      { type: 'speed-match', term: 'Au', definition: '金' },
      { type: 'speed-match', term: 'Ag', definition: '银' },
      { type: 'speed-match', term: 'Na', definition: '钠' },
      { type: 'speed-match', term: 'Ca', definition: '钙' },
    ],
  },
  {
    id: 'sm-cn-primary-1',
    title: '速度配对-小学语文近义词',
    subject: '语文',
    gradeLevel: '小学',
    gameType: 'speed-match',
    description: '快速匹配近义词',
    questionCount: 10,
    questions: [
      { type: 'speed-match', term: '美丽', definition: '漂亮' },
      { type: 'speed-match', term: '高兴', definition: '快乐' },
      { type: 'speed-match', term: '聪明', definition: '智慧' },
      { type: 'speed-match', term: '勇敢', definition: '英勇' },
      { type: 'speed-match', term: '困难', definition: '艰难' },
      { type: 'speed-match', term: '安静', definition: '宁静' },
      { type: 'speed-match', term: '温暖', definition: '温和' },
      { type: 'speed-match', term: '帮助', definition: '援助' },
      { type: 'speed-match', term: '著名', definition: '有名' },
      { type: 'speed-match', term: '忽然', definition: '突然' },
    ],
  },
];

// ==================== 炸弹拆除题库 ====================

export const bombGameBanks: QuestionBank[] = [
  {
    id: 'bg-en-middle-1',
    title: '炸弹拆除-初中英语',
    subject: '英语',
    gradeLevel: '初中',
    gameType: 'bomb-game',
    description: '限时答题拆除英语炸弹',
    questionCount: 10,
    questions: [
      { type: 'bomb-game', question: '"environment"的意思是？', options: ['环境', '娱乐', '设备', '实验'], correctIndex: 0, timeLimit: 15 },
      { type: 'bomb-game', question: '过去式 "go" → ?', options: ['goed', 'went', 'gone', 'goes'], correctIndex: 1, timeLimit: 12 },
      { type: 'bomb-game', question: '"She ___ TV now." 填什么？', options: ['watches', 'watched', 'is watching', 'watch'], correctIndex: 2, timeLimit: 12 },
      { type: 'bomb-game', question: '"Beautiful"的反义词？', options: ['Pretty', 'Handsome', 'Nice', 'Ugly'], correctIndex: 3, timeLimit: 10 },
      { type: 'bomb-game', question: '"Congratulations"的意思？', options: ['恭喜', '抱歉', '谢谢', '再见'], correctIndex: 0, timeLimit: 10 },
      { type: 'bomb-game', question: '"I ___ to school yesterday."', options: ['go', 'walked', 'walking', 'walks'], correctIndex: 1, timeLimit: 12 },
      { type: 'bomb-game', question: '"knowledge"的意思是？', options: ['力量', '速度', '知识', '勇气'], correctIndex: 2, timeLimit: 10 },
      { type: 'bomb-game', question: '复数形式 "child" → ?', options: ['childs', 'childes', 'childen', 'children'], correctIndex: 3, timeLimit: 12 },
      { type: 'bomb-game', question: '"temperature"的意思？', options: ['温度', '天气', '季节', '气候'], correctIndex: 0, timeLimit: 10 },
      { type: 'bomb-game', question: '"She is ___ than her sister."', options: ['tall', 'taller', 'tallest', 'more tall'], correctIndex: 1, timeLimit: 12 },
    ],
  },
  {
    id: 'bg-math-primary-1',
    title: '炸弹拆除-小学数学',
    subject: '数学',
    gradeLevel: '小学',
    gameType: 'bomb-game',
    description: '限时答题拆除数学炸弹',
    questionCount: 10,
    questions: [
      { type: 'bomb-game', question: '99 + 88 = ?', options: ['187', '177', '197', '167'], correctIndex: 0, timeLimit: 10 },
      { type: 'bomb-game', question: '12 × 12 = ?', options: ['124', '144', '132', '156'], correctIndex: 1, timeLimit: 10 },
      { type: 'bomb-game', question: '1000 - 456 = ?', options: ['554', '444', '544', '654'], correctIndex: 2, timeLimit: 12 },
      { type: 'bomb-game', question: '72 ÷ 8 = ?', options: ['7', '8', '10', '9'], correctIndex: 3, timeLimit: 10 },
      { type: 'bomb-game', question: '25 × 8 = ?', options: ['200', '180', '220', '160'], correctIndex: 0, timeLimit: 10 },
      { type: 'bomb-game', question: '3.14 × 2 ≈ ?', options: ['5.28', '6.28', '4.28', '7.28'], correctIndex: 1, timeLimit: 12 },
      { type: 'bomb-game', question: '50% = 几分之几？', options: ['1/3', '1/4', '1/2', '2/3'], correctIndex: 2, timeLimit: 10 },
      { type: 'bomb-game', question: '2的10次方 = ?', options: ['512', '256', '128', '1024'], correctIndex: 3, timeLimit: 15 },
      { type: 'bomb-game', question: '三角形有几个顶点？', options: ['3', '4', '2', '5'], correctIndex: 0, timeLimit: 8 },
      { type: 'bomb-game', question: '1米 = 多少厘米？', options: ['10', '100', '1000', '50'], correctIndex: 1, timeLimit: 8 },
    ],
  },
  {
    id: 'bg-sci-high-1',
    title: '炸弹拆除-高中理科',
    subject: '理科',
    gradeLevel: '高中',
    gameType: 'bomb-game',
    description: '限时答题拆除理科炸弹',
    questionCount: 8,
    questions: [
      { type: 'bomb-game', question: '光速约为多少 m/s？', options: ['3×10⁸', '3×10⁶', '3×10⁵', '3×10⁷'], correctIndex: 0, timeLimit: 10 },
      { type: 'bomb-game', question: 'DNA双螺旋结构发现者？', options: ['达尔文', '沃森和克里克', '孟德尔', '牛顿'], correctIndex: 1, timeLimit: 12 },
      { type: 'bomb-game', question: '万有引力常数用什么字母表示？', options: ['F', 'g', 'G', 'M'], correctIndex: 2, timeLimit: 10 },
      { type: 'bomb-game', question: '原子序数最大的天然元素？', options: ['铅', '钍', '镭', '铀'], correctIndex: 3, timeLimit: 15 },
      { type: 'bomb-game', question: '阿伏伽德罗常数约为？', options: ['6.02×10²³', '6.02×10²²', '3.14×10²³', '1.6×10⁻¹⁹'], correctIndex: 0, timeLimit: 12 },
      { type: 'bomb-game', question: 'E = mc² 中 c 代表什么？', options: ['质量', '光速', '能量', '距离'], correctIndex: 1, timeLimit: 10 },
      { type: 'bomb-game', question: '人体细胞有多少对染色体？', options: ['22', '24', '23', '46'], correctIndex: 2, timeLimit: 10 },
      { type: 'bomb-game', question: '电子的电荷量约为？', options: ['1.6×10⁻¹⁸C', '1.6×10⁻²⁰C', '9.1×10⁻³¹C', '1.6×10⁻¹⁹C'], correctIndex: 3, timeLimit: 12 },
    ],
  },
];

// ==================== 汇总导出 ====================

import { getCustomBanks } from '../utils/customBankStorage';

/** 预置题库 */
export const builtinQuestionBanks: QuestionBank[] = [
  ...englishQuizBanks,
  ...mathQuizBanks,
  ...chineseQuizBanks,
  ...scienceQuizBanks,
  ...whackAMoleBanks,
  ...memoryCardBanks,
  ...spinWheelBanks,
  ...treasureBoxBanks,
  ...anagramBanks,
  ...sentenceOrderBanks,
  ...groupSortBanks,
  ...trueFalseBanks,
  ...fillBlankBanks,
  ...balloonPopBanks,
  ...mazeChaseBanks,
  ...hangmanBanks,
  ...wordSearchBanks,
  ...speedMatchBanks,
  ...bombGameBanks,
];

/** 所有题库（预置 + 自定义），保留旧名兼容 */
export const allQuestionBanks: QuestionBank[] = builtinQuestionBanks;

/** 获取所有题库（预置 + 自定义），每次调用读取最新 localStorage */
export function getAllBanks(): QuestionBank[] {
  return [...builtinQuestionBanks, ...getCustomBanks()];
}

/** 根据游戏类型获取题库（含自定义） */
export function getQuestionBanksByGameType(gameType: string): QuestionBank[] {
  return getAllBanks().filter(bank => bank.gameType === gameType);
}

/** 根据 ID 获取单个题库（含自定义） */
export function getQuestionBankById(bankId: string): QuestionBank | undefined {
  return getAllBanks().find(bank => bank.id === bankId);
}

/** 根据筛选条件获取题库（含自定义） */
export function filterQuestionBanks(
  gameType: string,
  subject?: string,
  gradeLevel?: string
): QuestionBank[] {
  return getAllBanks().filter(bank => {
    if (bank.gameType !== gameType) return false;
    if (subject && subject !== '全部' && bank.subject !== subject) return false;
    if (gradeLevel && gradeLevel !== '全部' && bank.gradeLevel !== gradeLevel) return false;
    return true;
  });
}
