
const correctAccessCode = "123456";
let hasSubmitted = false;

document.getElementById("loginBtn").addEventListener("click", checkCode);
document.getElementById("submitBtn").addEventListener("click", submitQuiz);

function checkCode() {
  const inputCode = document.getElementById("accessCode").value.trim();
  const loginMessage = document.getElementById("loginMessage");
  if (inputCode !== correctAccessCode) {
    loginMessage.textContent = "Sai mã truy cập!";
    return;
  }
  document.getElementById("loginCard").classList.add("hidden");
  document.getElementById("quizCard").classList.remove("hidden");
  renderQuestions();
}

function renderQuestions() {
  const form = document.getElementById("quizForm");
  form.innerHTML = "";

  questions.forEach((q, index) => {
    const box = document.createElement("div");
    box.className = "question";
    box.dataset.index = index;
    box.dataset.type = q.type;

    box.innerHTML = `
      <div class="question-source">${q.section || "Câu hỏi"}</div>
      <h3>Câu ${q.number}</h3>
      <p>${q.question}</p>
    `;

    if (q.type === "multiple") {
      q.options.forEach((opt) => {
        const label = document.createElement("label");
        label.className = "option";
        label.dataset.value = opt.letter;
        label.innerHTML = `
          <input type="radio" name="q_${index}" value="${opt.letter}" />
          <span>${opt.letter}. ${opt.text}</span>
        `;
        box.appendChild(label);
      });
    }

    if (q.type === "truefalse") {
      if (q.passage) {
        const passage = document.createElement("div");
        passage.className = "passage";
        passage.textContent = q.passage;
        box.appendChild(passage);
      }
      q.statements.forEach((st, stIndex) => {
        const row = document.createElement("div");
        row.className = "statement-row";
        row.dataset.statementIndex = stIndex;
        row.innerHTML = `
          <div><b>${st.label})</b> ${st.text}</div>
          <label class="tf-option" data-value="true">
            <input type="radio" name="q_${index}_${stIndex}" value="true" />
            <span>Đúng</span>
          </label>
          <label class="tf-option" data-value="false">
            <input type="radio" name="q_${index}_${stIndex}" value="false" />
            <span>Sai</span>
          </label>
        `;
        box.appendChild(row);
      });
    }

    if (q.type === "coded") {
      const note = document.createElement("div");
      note.className = "info-note";
      note.textContent = q.instruction || "Nhập mã số đáp án.";
      box.appendChild(note);

      const list = document.createElement("div");
      list.className = "coded-list";
      q.statements.forEach((st) => {
        const item = document.createElement("div");
        item.className = "coded-item";
        item.dataset.digit = st.digit;
        item.innerHTML = `<b>${st.digit}.</b> ${st.text}`;
        list.appendChild(item);
      });
      box.appendChild(list);

      const input = document.createElement("input");
      input.type = "text";
      input.className = "answer-input";
      input.name = `q_${index}`;
      input.placeholder = "Ví dụ: 124";
      box.appendChild(input);
    }

    if (q.type === "short") {
      const input = document.createElement("input");
      input.type = "text";
      input.className = "answer-input";
      input.name = `q_${index}`;
      input.placeholder = q.prompt || "Nhập đáp án";
      box.appendChild(input);

      const note = document.createElement("div");
      note.className = "info-note";
      note.textContent = "Câu này là ô nhập đáp án. Nếu chưa có đáp án trong dữ liệu, web sẽ không chấm tự động.";
      box.appendChild(note);
    }

    form.appendChild(box);
  });
}

function normalizeText(s) {
  return (s || "").toString().trim().replace(/\s+/g, "");
}

function submitQuiz() {
  if (hasSubmitted) return;
  hasSubmitted = true;

  let score = 0;
  let totalGraded = 0;
  let ungraded = 0;

  questions.forEach((q, index) => {
    if (q.type === "multiple") {
      totalGraded++;
      const selected = document.querySelector(`input[name="q_${index}"]:checked`);
      const userAnswer = selected ? selected.value : "";
      if (q.answer && userAnswer === q.answer) score++;
      colorMultiple(index, q.answer, userAnswer);
    }

    if (q.type === "truefalse") {
      q.statements.forEach((st, stIndex) => {
        totalGraded++;
        const selected = document.querySelector(`input[name="q_${index}_${stIndex}"]:checked`);
        const userAnswer = selected ? selected.value === "true" : null;
        if (userAnswer === st.answer) score++;
        colorTrueFalse(index, stIndex, st.answer, userAnswer);
      });
    }

    if (q.type === "coded") {
      totalGraded++;
      const input = document.querySelector(`input[name="q_${index}"]`);
      const userAnswer = normalizeText(input.value);
      const correctAnswer = normalizeText(q.answer);
      if (userAnswer === correctAnswer) score++;
      colorCoded(index, correctAnswer, userAnswer);
    }

    if (q.type === "short") {
      if (q.answer) {
        totalGraded++;
        const input = document.querySelector(`input[name="q_${index}"]`);
        const userAnswer = normalizeText(input.value).toLowerCase();
        const correctAnswer = normalizeText(q.answer).toLowerCase();
        if (userAnswer === correctAnswer) score++;
        if (userAnswer === correctAnswer) input.classList.add("correct-answer");
        else input.classList.add("wrong-answer");
      } else {
        ungraded++;
      }
    }
  });

  disableInputs();
  const studentName = document.getElementById("studentName").value.trim() || "Chưa nhập tên";
  const result = document.getElementById("result");
  result.style.display = "block";
  result.textContent =
    `Họ tên: ${studentName}\n` +
    `Điểm chấm tự động: ${score}/${totalGraded}\n` +
    `Câu chưa chấm tự động: ${ungraded}\n\n` +
    `Màu sắc:\n- Xanh: đúng\n- Đỏ: sai`;
  window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
}

function colorMultiple(index, correct, user) {
  const box = document.querySelector(`.question[data-index="${index}"]`);
  box.querySelectorAll(".option").forEach((opt) => {
    const value = opt.dataset.value;
    const input = opt.querySelector("input");
    if (value === correct) opt.classList.add("correct-answer");
    if (user && value === user && user !== correct) opt.classList.add("wrong-answer");
    if (input.checked) opt.classList.add("selected-answer");
  });
}

function colorTrueFalse(index, stIndex, correct, user) {
  const row = document.querySelector(`.question[data-index="${index}"] .statement-row[data-statement-index="${stIndex}"]`);
  row.querySelectorAll(".tf-option").forEach((opt) => {
    const value = opt.dataset.value === "true";
    const input = opt.querySelector("input");
    if (value === correct) opt.classList.add("correct-answer");
    if (user !== null && value === user && user !== correct) opt.classList.add("wrong-answer");
    if (input.checked) opt.classList.add("selected-answer");
  });
}

function colorCoded(index, correct, user) {
  const box = document.querySelector(`.question[data-index="${index}"]`);
  const input = box.querySelector(`input[name="q_${index}"]`);
  if (user === correct) {
    input.classList.add("correct-answer");
  } else {
    input.classList.add("wrong-answer");
  }
  box.querySelectorAll(".coded-item").forEach((item) => {
    if (correct.includes(item.dataset.digit)) item.classList.add("correct-answer");
  });
}

function disableInputs() {
  document.querySelectorAll("input").forEach((el) => el.disabled = true);
  document.getElementById("submitBtn").disabled = true;
  document.getElementById("submitBtn").textContent = "Đã nộp bài";
}
