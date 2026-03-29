// ==================== 游戏类型定义 ====================

/** 学科 */
export type Subject = '语文' | '数学' | '英语' | '理科';

/** 年级段 */
export type GradeLevel = '小学' | '初中' | '高中';

/** 游戏类型 */
export type GameCategory = '竞技' | '练习' | '趣味';

/** 游戏模板类型 */
export type GameType =
  | 'quiz'           // 知识竞答
  | 'spin-wheel'     // 幸运转盘
  | 'whack-a-mole'   // 打地鼠
  | 'memory-cards'   // 记忆翻牌
  | 'treasure-box'   // 开宝箱
  | 'anagram'        // 字母排序
  | 'sentence-order' // 句子排序
  | 'group-sort'     // 分组归类
  | 'true-false'     // 判断正误
  | 'fill-blank'     // 填空挑战
  | 'balloon-pop'    // 气球爆破
  | 'maze-chase'     // 迷宫追逐
  | 'hangman'        // 猜词游戏
  | 'word-search'    // 单词搜索
  | 'speed-match'    // 速度配对
  | 'bomb-game';     // 炸弹拆除

/** 游戏模板信息 */
export interface GameTemplate {
  id: GameType;
  name: string;
  icon: string;
  description: string;
  category: GameCategory;
  color: string;          // 主题色 (Tailwind class)
  bgGradient: string;     // 背景渐变
  subjects: Subject[];
  gradeLevels: GradeLevel[];
}

/** 题库条目 */
export interface QuestionBank {
  id: string;
  title: string;
  subject: Subject;
  gradeLevel: GradeLevel;
  gameType: GameType;
  description: string;
  questionCount: number;
  questions: Question[];
}

/** 通用题目 */
export type Question =
  | QuizQuestion
  | SpinWheelItem
  | WhackAMoleQuestion
  | MemoryCardPair
  | TreasureBoxQuestion
  | AnagramQuestion
  | SentenceOrderQuestion
  | GroupSortQuestion
  | TrueFalseQuestion
  | FillBlankQuestion
  | BalloonPopQuestion
  | MazeChaseQuestion
  | HangmanQuestion
  | WordSearchQuestion
  | SpeedMatchQuestion
  | BombGameQuestion;

/** 知识竞答题 */
export interface QuizQuestion {
  type: 'quiz';
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

/** 转盘项目 */
export interface SpinWheelItem {
  type: 'spin-wheel';
  label: string;
  question?: string;
  answer?: string;
}

/** 打地鼠题 */
export interface WhackAMoleQuestion {
  type: 'whack-a-mole';
  target: string;         // 正确答案（要打的）
  distractors: string[];  // 干扰项
}

/** 记忆翻牌对 */
export interface MemoryCardPair {
  type: 'memory-cards';
  card1: string;  // 正面
  card2: string;  // 配对
}

/** 开宝箱题 */
export interface TreasureBoxQuestion {
  type: 'treasure-box';
  question: string;
  answer: string;
  hint?: string;
  points: number;
}

/** 字母排序题 */
export interface AnagramQuestion {
  type: 'anagram';
  word: string;      // 正确单词
  hint: string;      // 提示
}

/** 句子排序题 */
export interface SentenceOrderQuestion {
  type: 'sentence-order';
  correctOrder: string[];  // 正确顺序的词
  hint?: string;
}

/** 分组归类题 */
export interface GroupSortQuestion {
  type: 'group-sort';
  groups: {
    name: string;
    items: string[];
  }[];
}

/** 游戏状态 */
export type GameStatus = 'idle' | 'playing' | 'paused' | 'finished';

/** 错题记录 */
export interface WrongAnswer {
  /** 题目文本 / 描述 */
  question: string;
  /** 用户的答案 */
  userAnswer: string;
  /** 正确答案 */
  correctAnswer: string;
  /** 解析说明（如果有） */
  explanation?: string;
}

/** 游戏结算数据 */
export interface GameResult {
  score: number;
  totalQuestions: number;
  correctCount: number;
  timeSpent: number; // 秒
  accuracy: number;  // 百分比
  /** 错题详情列表 */
  wrongAnswers?: WrongAnswer[];
}

/** 判断正误题 */
export interface TrueFalseQuestion {
  type: 'true-false';
  statement: string;
  isTrue: boolean;
  explanation?: string;
}

/** 填空题 */
export interface FillBlankQuestion {
  type: 'fill-blank';
  sentence: string;      // 使用 ___ 表示空位
  answer: string;
  hint?: string;
}

/** 气球爆破题 */
export interface BalloonPopQuestion {
  type: 'balloon-pop';
  question: string;
  correctAnswer: string;
  wrongAnswers: string[];
}

/** 迷宫追逐题 */
export interface MazeChaseQuestion {
  type: 'maze-chase';
  question: string;
  correctAnswer: string;
  wrongAnswers: string[];
}

/** 猜词游戏题 */
export interface HangmanQuestion {
  type: 'hangman';
  word: string;
  hint: string;
  category?: string;
}

/** 单词搜索题 */
export interface WordSearchQuestion {
  type: 'word-search';
  words: string[];
  hint?: string;
}

/** 速度配对题 */
export interface SpeedMatchQuestion {
  type: 'speed-match';
  term: string;
  definition: string;
}

/** 炸弹拆除题 */
export interface BombGameQuestion {
  type: 'bomb-game';
  question: string;
  options: string[];
  correctIndex: number;
  timeLimit: number;     // 秒
}

/** 筛选条件 */
export interface FilterState {
  subject: Subject | '全部';
  gradeLevel: GradeLevel | '全部';
  category: GameCategory | '全部';
  search: string;
}
