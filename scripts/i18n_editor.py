#!/usr/bin/env python3
"""Replace Chinese strings in CustomBankEditorPage sub-editors with t() calls."""
import re

filepath = 'src/pages/CustomBankEditorPage.tsx'
with open(filepath, 'r') as f:
    content = f.read()

# Add UnsupportedEditor component and add useLanguage to all editors
replacements = [
    # Add UnsupportedEditor before getGameTypeHint
    (
        "// ==================== 辅助函数 ====================",
        """function UnsupportedEditor() {
  const { t } = useLanguage()
  return <div className="text-gray-400">{t('editor.unsupported')}</div>
}

// ==================== 辅助函数 ===================="""
    ),
    # QuizEditor
    (
        '/** 知识竞答编辑器 */\nfunction QuizEditor({ question, onChange }: { question: QuizQuestion; onChange: (q: Question) => void }) {\n  const q = question',
        '/** 知识竞答编辑器 */\nfunction QuizEditor({ question, onChange }: { question: QuizQuestion; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'
    ),
    ('        <label className={labelClass}>问题</label>\n        <input\n          type="text"\n          value={q.question}\n          onChange={e => onChange({ ...q, question: e.target.value })}\n          placeholder="输入问题，例如：\'苹果\'的英文是什么？"',
     '        <label className={labelClass}>{t(\'editor.quiz.question\')}</label>\n        <input\n          type="text"\n          value={q.question}\n          onChange={e => onChange({ ...q, question: e.target.value })}\n          placeholder={t(\'editor.quiz.questionPH\')}'),
    ('        <label className={labelClass}>选项（4个）</label>',
     '        <label className={labelClass}>{t(\'editor.quiz.options\')}</label>'),
    ('placeholder={`选项 ${String.fromCharCode(65 + i)}`}\n                className={`${inputClass} ${q.correctIndex === i',
     'placeholder={t(\'editor.quiz.optionPH\').replace(\'{letter}\', String.fromCharCode(65 + i))}\n                className={`${inputClass} ${q.correctIndex === i'),
    ('title="设为正确答案"',
     'title={t(\'editor.quiz.setCorrect\')}'),
    ("点击 ✓ 标记正确答案，当前：选项 {String.fromCharCode(65 + (q.correctIndex ?? 0))}",
     "{t('editor.quiz.correctHint').replace('{letter}', String.fromCharCode(65 + (q.correctIndex ?? 0)))}"),
    ('        <label className={labelClass}>解析（可选）</label>\n        <input\n          type="text"\n          value={q.explanation || \'\'}\n          onChange={e => onChange({ ...q, explanation: e.target.value })}\n          placeholder="答案解析"',
     '        <label className={labelClass}>{t(\'editor.quiz.explanation\')}</label>\n        <input\n          type="text"\n          value={q.explanation || \'\'}\n          onChange={e => onChange({ ...q, explanation: e.target.value })}\n          placeholder={t(\'editor.quiz.explanationPH\')}'),
    # SpinWheelEditor
    ('/** 幸运转盘编辑器 */\nfunction SpinWheelEditor({ question, onChange }: { question: SpinWheelItem; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 幸运转盘编辑器 */\nfunction SpinWheelEditor({ question, onChange }: { question: SpinWheelItem; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    ('        <label className={labelClass}>转盘标签（显示在扇区上）</label>', '        <label className={labelClass}>{t(\'editor.spin.label\')}</label>'),
    ('placeholder="例如：颜色、动物"', 'placeholder={t(\'editor.spin.labelPH\')}'),
    # SpinWheel question/answer
    ('        <label className={labelClass}>问题</label>\n        <input\n          type="text"\n          value={q.question || \'\'}\n          onChange={e => onChange({ ...q, question: e.target.value })}\n          placeholder="转到此项后显示的问题"',
     '        <label className={labelClass}>{t(\'editor.spin.question\')}</label>\n        <input\n          type="text"\n          value={q.question || \'\'}\n          onChange={e => onChange({ ...q, question: e.target.value })}\n          placeholder={t(\'editor.spin.questionPH\')}'),
    ('        <label className={labelClass}>参考答案</label>\n        <input\n          type="text"\n          value={q.answer || \'\'}\n          onChange={e => onChange({ ...q, answer: e.target.value })}\n          placeholder="参考答案"',
     '        <label className={labelClass}>{t(\'editor.spin.answer\')}</label>\n        <input\n          type="text"\n          value={q.answer || \'\'}\n          onChange={e => onChange({ ...q, answer: e.target.value })}\n          placeholder={t(\'editor.spin.answerPH\')}'),
    # WhackAMoleEditor
    ('/** 打地鼠编辑器 */\nfunction WhackAMoleEditor({ question, onChange }: { question: WhackAMoleQuestion; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 打地鼠编辑器 */\nfunction WhackAMoleEditor({ question, onChange }: { question: WhackAMoleQuestion; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    ('<label className={labelClass}>正确答案（要打的地鼠）</label>', '<label className={labelClass}>{t(\'editor.whack.target\')}</label>'),
    ('<label className={labelClass}>干扰项（用逗号分隔，至少3个）</label>', '<label className={labelClass}>{t(\'editor.whack.distractors\')}</label>'),
    ('当前 {(q.distractors || []).length} 个干扰项', "{t('editor.whack.count').replace('{count}', String((q.distractors || []).length))}"),
    # MemoryCardEditor
    ('/** 记忆翻牌编辑器 */\nfunction MemoryCardEditor({ question, onChange }: { question: MemoryCardPair; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 记忆翻牌编辑器 */\nfunction MemoryCardEditor({ question, onChange }: { question: MemoryCardPair; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    ('<label className={labelClass}>卡片正面</label>', '<label className={labelClass}>{t(\'editor.memory.front\')}</label>'),
    ('<label className={labelClass}>卡片配对</label>', '<label className={labelClass}>{t(\'editor.memory.back\')}</label>'),
    # TreasureBoxEditor
    ('/** 开宝箱编辑器 */\nfunction TreasureBoxEditor({ question, onChange }: { question: TreasureBoxQuestion; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 开宝箱编辑器 */\nfunction TreasureBoxEditor({ question, onChange }: { question: TreasureBoxQuestion; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    # TreasureBox labels
    ('<label className={labelClass}>问题</label>\n        <input\n          type="text"\n          value={q.question}\n          onChange={e => onChange({ ...q, question: e.target.value })}\n          placeholder="输入问题"',
     '<label className={labelClass}>{t(\'editor.treasure.question\')}</label>\n        <input\n          type="text"\n          value={q.question}\n          onChange={e => onChange({ ...q, question: e.target.value })}\n          placeholder={t(\'editor.treasure.questionPH\')}'),
    ('<label className={labelClass}>答案</label>\n          <input\n            type="text"\n            value={q.answer}\n            onChange={e => onChange({ ...q, answer: e.target.value })}\n            placeholder="正确答案"',
     '<label className={labelClass}>{t(\'editor.treasure.answer\')}</label>\n          <input\n            type="text"\n            value={q.answer}\n            onChange={e => onChange({ ...q, answer: e.target.value })}\n            placeholder={t(\'editor.treasure.answerPH\')}'),
    ('<label className={labelClass}>提示（可选）</label>\n          <input\n            type="text"\n            value={q.hint || \'\'}\n            onChange={e => onChange({ ...q, hint: e.target.value })}\n            placeholder="给学生的提示"',
     '<label className={labelClass}>{t(\'editor.treasure.hint\')}</label>\n          <input\n            type="text"\n            value={q.hint || \'\'}\n            onChange={e => onChange({ ...q, hint: e.target.value })}\n            placeholder={t(\'editor.treasure.hintPH\')}'),
    ('<label className={labelClass}>分值</label>', '<label className={labelClass}>{t(\'editor.treasure.points\')}</label>'),
    # AnagramEditor
    ('/** 字母排序编辑器 */\nfunction AnagramEditor({ question, onChange }: { question: AnagramQuestion; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 字母排序编辑器 */\nfunction AnagramEditor({ question, onChange }: { question: AnagramQuestion; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    ('<label className={labelClass}>正确单词（学生需要拼出的）</label>', '<label className={labelClass}>{t(\'editor.anagram.word\')}</label>'),
    ('字母会被打乱，学生需要拖拽排出正确顺序', "{t('editor.anagram.desc')}"),
    ('<label className={labelClass}>提示</label>\n        <input\n          type="text"\n          value={q.hint}\n          onChange={e => onChange({ ...q, hint: e.target.value })}\n          placeholder="给学生的提示，例如：一种红色的水果 🍎"',
     '<label className={labelClass}>{t(\'editor.anagram.hint\')}</label>\n        <input\n          type="text"\n          value={q.hint}\n          onChange={e => onChange({ ...q, hint: e.target.value })}\n          placeholder={t(\'editor.anagram.hintPH\')}'),
    # SentenceOrderEditor
    ('/** 句子排序编辑器 */\nfunction SentenceOrderEditor({ question, onChange }: { question: SentenceOrderQuestion; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 句子排序编辑器 */\nfunction SentenceOrderEditor({ question, onChange }: { question: SentenceOrderQuestion; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    ('<label className={labelClass}>正确的词语顺序（用 / 分隔每个词）</label>', '<label className={labelClass}>{t(\'editor.sentence.order\')}</label>'),
    ("预览：{(q.correctOrder || []).length > 0", "{t('editor.sentence.preview')}{(q.correctOrder || []).length > 0"),
    ("            : '（未输入）'}", "            : t('editor.sentence.empty')}"),
    ('<label className={labelClass}>提示（可选）</label>\n        <input\n          type="text"\n          value={q.hint || \'\'}\n          onChange={e => onChange({ ...q, hint: e.target.value })}\n          placeholder="给学生的中文翻译提示"',
     '<label className={labelClass}>{t(\'editor.sentence.hint\')}</label>\n        <input\n          type="text"\n          value={q.hint || \'\'}\n          onChange={e => onChange({ ...q, hint: e.target.value })}\n          placeholder={t(\'editor.sentence.hintPH\')}'),
    # GroupSortEditor
    ('/** 分组归类编辑器 */\nfunction GroupSortEditor({ question, onChange }: { question: GroupSortQuestion; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 分组归类编辑器 */\nfunction GroupSortEditor({ question, onChange }: { question: GroupSortQuestion; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    ('分组 {gi + 1}', "{t('editor.group.num').replace('{n}', String(gi + 1))}"),
    ('删除\n              </button>', "{t('editor.group.delete')}\n              </button>"),
    ('placeholder="该组的项目，用逗号分隔"', "placeholder={t('editor.group.itemsPH')}"),
    ('当前 {group.items.length} 个项目', "{t('editor.group.itemCount').replace('{count}', String(group.items.length))}"),
    ('+ 添加分组\n      </button>', "{t('editor.group.add')}\n      </button>"),
    # TrueFalseEditor
    ('/** 判断正误编辑器 */\nfunction TrueFalseEditor({ question, onChange }: { question: TrueFalseQuestion; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 判断正误编辑器 */\nfunction TrueFalseEditor({ question, onChange }: { question: TrueFalseQuestion; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    ('<label className={labelClass}>陈述句</label>', '<label className={labelClass}>{t(\'editor.truefalse.statement\')}</label>'),
    ('placeholder="例如：地球是太阳系中最大的行星"', "placeholder={t('editor.truefalse.statementPH')}"),
    ('<label className={labelClass}>这个陈述是否正确？</label>', '<label className={labelClass}>{t(\'editor.truefalse.isTrue\')}</label>'),
    ('            ⭕ 正确\n          </button>', "            {t('editor.truefalse.true')}\n          </button>"),
    ('            ❌ 错误\n          </button>', "            {t('editor.truefalse.false')}\n          </button>"),
    ('<label className={labelClass}>解析（可选）</label>\n        <input\n          type="text"\n          value={q.explanation || \'\'}\n          onChange={e => onChange({ ...q, explanation: e.target.value })}\n          placeholder="为什么正确/错误"',
     '<label className={labelClass}>{t(\'editor.truefalse.explanation\')}</label>\n        <input\n          type="text"\n          value={q.explanation || \'\'}\n          onChange={e => onChange({ ...q, explanation: e.target.value })}\n          placeholder={t(\'editor.truefalse.explanationPH\')}'),
    # FillBlankEditor
    ('/** 填空编辑器 */\nfunction FillBlankEditor({ question, onChange }: { question: FillBlankQuestion; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 填空编辑器 */\nfunction FillBlankEditor({ question, onChange }: { question: FillBlankQuestion; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    ('<label className={labelClass}>句子（用 ___ 表示空白处）</label>', '<label className={labelClass}>{t(\'editor.fillblank.sentence\')}</label>'),
    ('<label className={labelClass}>正确答案</label>\n          <input\n            type="text"\n            value={q.answer}\n            onChange={e => onChange({ ...q, answer: e.target.value })}\n            placeholder="goes"',
     '<label className={labelClass}>{t(\'editor.fillblank.answer\')}</label>\n          <input\n            type="text"\n            value={q.answer}\n            onChange={e => onChange({ ...q, answer: e.target.value })}\n            placeholder="goes"'),
    ('<label className={labelClass}>提示（可选）</label>\n          <input\n            type="text"\n            value={q.hint || \'\'}\n            onChange={e => onChange({ ...q, hint: e.target.value })}\n            placeholder="第三人称单数"',
     '<label className={labelClass}>{t(\'editor.fillblank.hint\')}</label>\n          <input\n            type="text"\n            value={q.hint || \'\'}\n            onChange={e => onChange({ ...q, hint: e.target.value })}\n            placeholder={t(\'editor.fillblank.hintPH\')}'),
    # BalloonPopEditor
    ('/** 气球爆破编辑器 */\nfunction BalloonPopEditor({ question, onChange }: { question: BalloonPopQuestion; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 气球爆破编辑器 */\nfunction BalloonPopEditor({ question, onChange }: { question: BalloonPopQuestion; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    ('<label className={labelClass}>问题</label>\n        <input\n          type="text"\n          value={q.question}\n          onChange={e => onChange({ ...q, question: e.target.value })}\n          placeholder="例如：\'红色\'的英文是？"',
     '<label className={labelClass}>{t(\'editor.balloon.question\')}</label>\n        <input\n          type="text"\n          value={q.question}\n          onChange={e => onChange({ ...q, question: e.target.value })}\n          placeholder={t(\'editor.balloon.questionPH\')}'),
    ('<label className={labelClass}>正确答案</label>\n        <input\n          type="text"\n          value={q.correctAnswer}\n          onChange={e => onChange({ ...q, correctAnswer: e.target.value })}',
     '<label className={labelClass}>{t(\'editor.balloon.correct\')}</label>\n        <input\n          type="text"\n          value={q.correctAnswer}\n          onChange={e => onChange({ ...q, correctAnswer: e.target.value })}'),
    ('<label className={labelClass}>错误答案（用逗号分隔，至少3个）</label>\n        <input\n          type="text"\n          value={(q.wrongAnswers || []).join(\', \')}\n          onChange={e => onChange({ ...q, wrongAnswers: e.target.value.split(\',\').map(s => s.trim()).filter(Boolean) })}\n          placeholder="Blue, Green, Yellow"',
     '<label className={labelClass}>{t(\'editor.balloon.wrong\')}</label>\n        <input\n          type="text"\n          value={(q.wrongAnswers || []).join(\', \')}\n          onChange={e => onChange({ ...q, wrongAnswers: e.target.value.split(\',\').map(s => s.trim()).filter(Boolean) })}\n          placeholder="Blue, Green, Yellow"'),
    # MazeChaseEditor
    ('/** 迷宫追逐编辑器 */\nfunction MazeChaseEditor({ question, onChange }: { question: MazeChaseQuestion; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 迷宫追逐编辑器 */\nfunction MazeChaseEditor({ question, onChange }: { question: MazeChaseQuestion; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    ('<label className={labelClass}>问题</label>\n        <input\n          type="text"\n          value={q.question}\n          onChange={e => onChange({ ...q, question: e.target.value })}\n          placeholder="例如：\'猫\'的英文？"',
     '<label className={labelClass}>{t(\'editor.maze.question\')}</label>\n        <input\n          type="text"\n          value={q.question}\n          onChange={e => onChange({ ...q, question: e.target.value })}\n          placeholder={t(\'editor.maze.questionPH\')}'),
    ('<label className={labelClass}>正确答案</label>\n        <input\n          type="text"\n          value={q.correctAnswer}\n          onChange={e => onChange({ ...q, correctAnswer: e.target.value })}\n          placeholder="Cat"',
     '<label className={labelClass}>{t(\'editor.maze.correct\')}</label>\n        <input\n          type="text"\n          value={q.correctAnswer}\n          onChange={e => onChange({ ...q, correctAnswer: e.target.value })}\n          placeholder="Cat"'),
    ('<label className={labelClass}>错误答案（用逗号分隔，至少3个）</label>\n        <input\n          type="text"\n          value={(q.wrongAnswers || []).join(\', \')}\n          onChange={e => onChange({ ...q, wrongAnswers: e.target.value.split(\',\').map(s => s.trim()).filter(Boolean) })}\n          placeholder="Cap, Car, Can"',
     '<label className={labelClass}>{t(\'editor.maze.wrong\')}</label>\n        <input\n          type="text"\n          value={(q.wrongAnswers || []).join(\', \')}\n          onChange={e => onChange({ ...q, wrongAnswers: e.target.value.split(\',\').map(s => s.trim()).filter(Boolean) })}\n          placeholder="Cap, Car, Can"'),
    # HangmanEditor
    ('/** 猜词编辑器 */\nfunction HangmanEditor({ question, onChange }: { question: HangmanQuestion; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 猜词编辑器 */\nfunction HangmanEditor({ question, onChange }: { question: HangmanQuestion; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    ('<label className={labelClass}>单词（学生需要猜出的）</label>', '<label className={labelClass}>{t(\'editor.hangman.word\')}</label>'),
    ('<label className={labelClass}>提示</label>\n        <input\n          type="text"\n          value={q.hint}\n          onChange={e => onChange({ ...q, hint: e.target.value })}\n          placeholder="最大的陆地动物 🐘"',
     '<label className={labelClass}>{t(\'editor.hangman.hint\')}</label>\n        <input\n          type="text"\n          value={q.hint}\n          onChange={e => onChange({ ...q, hint: e.target.value })}\n          placeholder={t(\'editor.hangman.hintPH\')}'),
    ('<label className={labelClass}>类别（可选）</label>\n        <input\n          type="text"\n          value={q.category || \'\'}\n          onChange={e => onChange({ ...q, category: e.target.value })}\n          placeholder="动物"',
     '<label className={labelClass}>{t(\'editor.hangman.category\')}</label>\n        <input\n          type="text"\n          value={q.category || \'\'}\n          onChange={e => onChange({ ...q, category: e.target.value })}\n          placeholder={t(\'editor.hangman.categoryPH\')}'),
    # WordSearchEditor
    ('/** 单词搜索编辑器 */\nfunction WordSearchEditor({ question, onChange }: { question: WordSearchQuestion; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 单词搜索编辑器 */\nfunction WordSearchEditor({ question, onChange }: { question: WordSearchQuestion; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    ('<label className={labelClass}>单词列表（用逗号分隔，建议6-8个）</label>', '<label className={labelClass}>{t(\'editor.wordsearch.words\')}</label>'),
    ('当前 {(q.words || []).length} 个单词', "{t('editor.wordsearch.count').replace('{count}', String((q.words || []).length))}"),
    ('<label className={labelClass}>提示（可选）</label>\n        <input\n          type="text"\n          value={q.hint || \'\'}\n          onChange={e => onChange({ ...q, hint: e.target.value })}\n          placeholder="都是水果哦 🍎"',
     '<label className={labelClass}>{t(\'editor.wordsearch.hint\')}</label>\n        <input\n          type="text"\n          value={q.hint || \'\'}\n          onChange={e => onChange({ ...q, hint: e.target.value })}\n          placeholder={t(\'editor.wordsearch.hintPH\')}'),
    # SpeedMatchEditor
    ('/** 速度配对编辑器 */\nfunction SpeedMatchEditor({ question, onChange }: { question: SpeedMatchQuestion; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 速度配对编辑器 */\nfunction SpeedMatchEditor({ question, onChange }: { question: SpeedMatchQuestion; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    ('<label className={labelClass}>术语</label>', '<label className={labelClass}>{t(\'editor.speed.term\')}</label>'),
    ('<label className={labelClass}>释义/配对</label>', '<label className={labelClass}>{t(\'editor.speed.definition\')}</label>'),
    # BombGameEditor
    ('/** 炸弹拆除编辑器 */\nfunction BombGameEditor({ question, onChange }: { question: BombGameQuestion; onChange: (q: Question) => void }) {\n  const q = question',
     '/** 炸弹拆除编辑器 */\nfunction BombGameEditor({ question, onChange }: { question: BombGameQuestion; onChange: (q: Question) => void }) {\n  const { t } = useLanguage()\n  const q = question'),
    ('<label className={labelClass}>问题</label>\n        <input\n          type="text"\n          value={q.question}\n          onChange={e => onChange({ ...q, question: e.target.value })}\n          placeholder="输入问题"\n          className={inputClass}\n        />\n      </div>\n      <div>\n        <label className={labelClass}>选项（4个）</label>',
     '<label className={labelClass}>{t(\'editor.bomb.question\')}</label>\n        <input\n          type="text"\n          value={q.question}\n          onChange={e => onChange({ ...q, question: e.target.value })}\n          placeholder={t(\'editor.bomb.questionPH\')}\n          className={inputClass}\n        />\n      </div>\n      <div>\n        <label className={labelClass}>{t(\'editor.bomb.options\')}</label>'),
    ('placeholder={`选项 ${String.fromCharCode(65 + i)}`}\n                className={`${inputClass} ${q.correctIndex === i ? \'ring-2 ring-green-500 border-green-500 bg-green-50\' : \'\'}`}\n              />\n              <button\n                onClick={() => onChange({ ...q, correctIndex: i })}\n                className={`absolute right-2 top-1/2 -translate-y-1/2 text-xs px-1.5 py-0.5 rounded transition-all ${\n                  q.correctIndex === i\n                    ? \'bg-green-500 text-white\'\n                    : \'bg-gray-100 text-gray-400 hover:bg-green-100 hover:text-green-600\'\n                }`}\n              >\n                ✓\n              </button>\n            </div>\n          ))}\n        </div>\n      </div>\n      <div>\n        <label className={labelClass}>限时（秒）</label>',
     'placeholder={t(\'editor.quiz.optionPH\').replace(\'{letter}\', String.fromCharCode(65 + i))}\n                className={`${inputClass} ${q.correctIndex === i ? \'ring-2 ring-green-500 border-green-500 bg-green-50\' : \'\'}`}\n              />\n              <button\n                onClick={() => onChange({ ...q, correctIndex: i })}\n                className={`absolute right-2 top-1/2 -translate-y-1/2 text-xs px-1.5 py-0.5 rounded transition-all ${\n                  q.correctIndex === i\n                    ? \'bg-green-500 text-white\'\n                    : \'bg-gray-100 text-gray-400 hover:bg-green-100 hover:text-green-600\'\n                }`}\n              >\n                ✓\n              </button>\n            </div>\n          ))}\n        </div>\n      </div>\n      <div>\n        <label className={labelClass}>{t(\'editor.bomb.time\')}</label>'),
]

count = 0
for old, new in replacements:
    if old in content:
        content = content.replace(old, new, 1)
        count += 1
    else:
        print(f"WARNING: Could not find pattern starting with: {old[:60]}...")

with open(filepath, 'w') as f:
    f.write(content)

print(f"Done! Applied {count}/{len(replacements)} replacements.")
