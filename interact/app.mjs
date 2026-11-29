import { CATEGORIES, QUIZZES, ENTRY } from "./catalog.mjs";
import { LETTERS, QuizSession } from "./engine.mjs";
import { illustration } from "./illustrations.mjs";
import { ASSETS } from "./assets.mjs";
import { QUESTION_ASSETS } from "./question-assets.mjs";
import { RESULT_ASSETS } from "./result-assets.mjs";
import { makeResultFeatures } from "./result-features.mjs";
import { trackInteraction } from "./interaction-events.mjs";

const root = document.getElementById("play-app");
const status = document.getElementById("play-status");
let category = null;
let session = null;
const startedRuns = new WeakSet();
const completedRuns = new WeakSet();

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function art(name, className, assetKey) {
  const node = el("div", "play-art-wrap");
  const asset = ASSETS[assetKey] || QUESTION_ASSETS[assetKey] || RESULT_ASSETS[assetKey];
  if (asset) {
    const image = el("img", (className || "play-art") + " play-asset");
    image.src = asset.src;
    image.srcset = asset.srcset;
    image.sizes = className?.includes("question-art")
      ? "(max-width: 600px) 160px, 200px"
      : className?.includes("result-art")
      ? "(max-width: 600px) 250px, 280px"
      : className?.includes("hero-art")
      ? "(max-width: 600px) 260px, 340px"
      : "(max-width: 600px) 150px, (max-width: 900px) 190px, 240px";
    image.width = asset.width;
    image.height = asset.height;
    image.alt = "";
    image.setAttribute("aria-hidden", "true");
    image.decoding = "async";
    node.append(image);
  } else {
    node.innerHTML = illustration(name, className);
  }
  return node;
}
function button(text, onClick, secondary = false) {
  const node = el("button", "play-button" + (secondary ? " secondary" : ""), text);
  node.type = "button";
  node.addEventListener("click", onClick);
  return node;
}
function title(text, tag = "h1", className = "play-title") {
  const node = el(tag, className, text);
  node.tabIndex = -1;
  return node;
}
function show(node, focus, announcement) {
  root.replaceChildren(node);
  status.textContent = announcement;
  requestAnimationFrame(() => {
    focus.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  });
}
function categoryTag() {
  const cat = CATEGORIES.find(item => item.id === category);
  return el("p", "play-eyebrow", cat.title);
}
function showCategories() {
  category = null;
  session = null;
  const section = el("section", "play-landing play-enter");
  const heading = title(ENTRY.title);
  section.append(el("p", "play-eyebrow", "Zero’s World"), heading, el("p", "play-lead", ENTRY.subtitle));
  const grid = el("div", "play-category-grid");
  CATEGORIES.forEach(cat => {
    const card = button("", () => { trackInteraction("interaction_category_select", { category: cat.id }); showTopics(cat.id); });
    card.className = "play-category " + cat.id;
    card.append(art(cat.art, undefined, "category:" + cat.id), el("h2", "", cat.title), el("p", "", cat.description), el("span", "play-arrow", "→"));
    grid.append(card);
  });
  section.append(grid);
  show(section, heading, ENTRY.title);
}
function showTopics(id) {
  category = id;
  session = null;
  const cat = CATEGORIES.find(item => item.id === id);
  const section = el("section", "play-topics play-enter");
  section.append(button("← 返回兩大方向", showCategories, true));
  const heading = title(cat.title);
  section.append(heading, el("p", "play-lead", cat.description));
  const grid = el("div", "play-topic-grid");
  QUIZZES.filter(quiz => quiz.category === id).forEach(quiz => {
    const card = button("", () => { session = new QuizSession(quiz); showIntro(); });
    card.className = "play-topic " + id;
    card.append(el("span", "play-number", quiz.number), art(quiz.art, undefined, "cover:" + quiz.id), el("h2", "", quiz.title), el("p", "", quiz.subtitle));
    grid.append(card);
  });
  section.append(grid);
  show(section, heading, cat.title + "，三個主題");
}
function showIntro() {
  const quiz = session.quiz;
  const section = el("section", "play-intro play-enter");
  section.append(button("← 返回主題", () => showTopics(category), true));
  const card = el("div", "play-intro-card " + category);
  const heading = title(quiz.title);
  card.append(categoryTag(), art(quiz.art, "play-art hero-art", "cover:" + quiz.id), heading, el("p", "play-lead", quiz.subtitle));
  if (quiz.openingNote) card.append(el("p", "play-opening-note", quiz.openingNote));
  card.append(el("p", "play-meta", quiz.questions.length + " 題 · " + quiz.results.length + " 種結果"));
  card.append(button(quiz.start, () => {
    if (!startedRuns.has(session)) { startedRuns.add(session); trackInteraction("quiz_start", { quiz_id: quiz.id, category: quiz.category }); }
    showQuestion();
  }));
  section.append(card, el("p", "play-disclaimer", ENTRY.disclaimer));
  show(section, heading, quiz.title + "，" + quiz.questions.length + "題");
}
function showQuestion() {
  const quiz = session.quiz;
  const question = quiz.questions[session.index];
  const section = el("section", "play-question play-enter");
  const top = el("div", "play-question-top");
  top.append(categoryTag(), el("p", "play-meta", quiz.title));
  const count = el("p", "play-count", "第 " + (session.index + 1) + " 題 / 共 " + quiz.questions.length + " 題");
  const progress = el("progress", "play-progress");
  progress.max = quiz.questions.length;
  progress.value = session.index + 1;
  progress.setAttribute("aria-label", "目前題數");
  top.append(count, progress);
  section.append(top);
  const form = el("form", "play-form");
  const fieldset = el("fieldset", "play-fieldset");
  const legend = title("Q" + (session.index + 1) + ". " + question.text, "legend", "play-question-title");
  fieldset.append(legend);
  if (question.note) {
    const note = el("p", "play-question-note", question.note);
    note.id = "question-note";
    fieldset.setAttribute("aria-describedby", note.id);
    fieldset.append(note);
  }
  fieldset.append(art(question.art, "play-art question-art", "question:" + quiz.id + ":q" + (session.index + 1)));
  const options = el("div", "play-options" + (question.layout === "image" ? " image-options" : ""));
  question.options.forEach((text, index) => {
    const letter = LETTERS[index];
    const label = el("label", "play-option" + (session.answers[session.index] === letter ? " selected" : ""));
    const input = el("input");
    input.type = "radio";
    input.name = "answer";
    input.value = letter;
    input.required = true;
    input.checked = session.answers[session.index] === letter;
    label.append(input, el("span", "play-option-letter", letter));
    if (question.layout === "image") label.append(art(question.optionArt[index], "play-art option-art"));
    label.append(el("span", "play-option-text", text), el("span", "play-option-check", "✓"));
    options.append(label);
  });
  fieldset.append(options);
  form.append(fieldset);
  const controls = el("div", "play-controls");
  controls.append(button("← 上一步", () => { if (session.previous()) showQuestion(); else showIntro(); }, true));
  const next = el("button", "play-button", session.index === quiz.questions.length - 1 ? "看我的結果 →" : "下一題 →");
  next.type = "submit";
  next.disabled = !session.answers[session.index];
  controls.append(next);
  const hint = el("p", "play-answer-hint", "選一個最接近你的答案，再繼續。");
  hint.hidden = Boolean(session.answers[session.index]);
  form.append(controls, hint);
  form.addEventListener("change", event => {
    if (event.target.name !== "answer") return;
    session.choose(event.target.value);
    options.querySelectorAll(".play-option").forEach(label => label.classList.toggle("selected", label.querySelector("input").checked));
    next.disabled = false;
    hint.hidden = true;
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!session.answers[session.index]) return;
    if (session.next() === "result") showResult(); else showQuestion();
  });
  section.append(form);
  show(section, legend, quiz.title + "，" + count.textContent);
}
function showResult() {
  const quiz = session.quiz;
  const { result, care } = session.result();
  if (!completedRuns.has(session)) { completedRuns.add(session); trackInteraction("quiz_complete", { quiz_id: quiz.id, category: quiz.category }); }
  const section = el("section", "play-result play-enter");
  const card = el("article", "play-result-card " + category);
  card.id = "result-card";
  const heading = title(result.title);
  const theme = el("div", "play-result-theme");
  theme.append(art(quiz.art, "play-art stamp-art"), el("p", "", quiz.title));
  card.append(theme, art(result.art, "play-art result-art", "result:" + quiz.id + ":" + result.id), heading);
  if (result.identity) card.append(el("p", "play-identity", "身分：" + result.identity));
  card.append(el("p", "play-result-description", result.description));
  if (result.method) {
    const method = el("div", "play-method");
    method.append(el("h2", "", result.method));
    (result.paragraphs || []).forEach(text => method.append(el("p", "", text)));
    if (result.steps) {
      const list = el(result.listStyle === "bullet" ? "ul" : "ol");
      result.steps.forEach(text => list.append(el("li", "", text)));
      method.append(list);
    }
    (result.after || []).forEach(text => method.append(el("p", "", text)));
    card.append(method);
  }
  card.append(el("p", "play-closing", result.closing || quiz.closing));
  if (care) card.append(el("p", "play-care", care));
  card.append(el("p", "play-result-brand", "Zero’s World"));
  const features = makeResultFeatures({ session, result, care, announce: text => { status.textContent = text; } });
  const controls = features.controls;
  controls.append(button("再玩一個", () => showTopics(category)), button("← 返回上一題", showQuestion, true));
  section.append(card, controls, features.share, el("p", "play-disclaimer", ENTRY.disclaimer));
  show(section, heading, quiz.title + "，" + result.title);
}
const selected = new URL(window.location.href).searchParams.get("category");
if (CATEGORIES.some(cat => cat.id === selected)) { trackInteraction("interaction_category_select", { category: selected }); showTopics(selected); } else showCategories();
