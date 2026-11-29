export const LETTERS = "ABCDE";

export function validateAnswers(quiz, answers) {
  if (!Array.isArray(answers) || answers.length !== quiz.questions.length) throw new Error("尚有題目未完成。");
  quiz.questions.forEach((question, index) => {
    const letter = answers[index];
    if (typeof letter !== "string" || !LETTERS.slice(0, question.options.length).includes(letter) || letter.length !== 1) {
      throw new Error("答案不在本題選項內。");
    }
  });
}

export function calculateResult(quiz, answers) {
  validateAnswers(quiz, answers);
  let id;
  let care = null;
  if (quiz.rules.type === "direct") {
    id = answers[quiz.rules.resultQuestion];
    if (quiz.rules.careOptions.includes(answers[quiz.rules.careQuestion])) care = quiz.rules.careText;
  } else if (quiz.rules.type === "majority") {
    const scores = Object.fromEntries(quiz.results.map(result => [result.id, 0]));
    for (const answer of answers) scores[answer] += 1;
    const highest = Math.max(...Object.values(scores));
    const tied = LETTERS.split("").filter(letter => scores[letter] === highest);
    const last = answers[answers.length - 1];
    id = tied.includes(last) ? last : tied[0];
  } else {
    throw new Error("未支援的判定規則。");
  }
  const result = quiz.results.find(item => item.id === id);
  if (!result) throw new Error("找不到對應結果。");
  return { result, care };
}

// One play lives only in this object. No persistence, identifiers or network calls.
export class QuizSession {
  constructor(quiz) {
    this.quiz = quiz;
    this.index = 0;
    this.answers = Array(quiz.questions.length).fill(null);
  }
  choose(letter) {
    const options = this.quiz.questions[this.index].options;
    if (typeof letter !== "string" || letter.length !== 1 || !LETTERS.slice(0, options.length).includes(letter)) throw new Error("無效選項。");
    this.answers[this.index] = letter;
  }
  next() {
    if (!this.answers[this.index]) throw new Error("請先選擇一個答案。");
    if (this.index === this.quiz.questions.length - 1) return "result";
    this.index += 1;
    return "question";
  }
  previous() {
    if (this.index === 0) return false;
    this.index -= 1;
    return true;
  }
  result() { return calculateResult(this.quiz, this.answers); }
}
