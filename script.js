function loadCSV() {
  fetch("sample.csv")
    .then(response => response.text())
    .then(data => {
      const rows = data.split("\n").slice(1); // skip header
      const quizContainer = document.getElementById("quiz");

      quizContainer.innerHTML = ""; // clear old quiz
      rows.forEach((row, index) => {
        if (row.trim() === "") return; // skip empty lines
        const [question, opt1, opt2, opt3, opt4, answer] = row.split(",");

        let qDiv = document.createElement("div");
        qDiv.innerHTML = `
          <p><b>Q${index + 1}:</b> ${question}</p>
          <label><input type="radio" name="q${index}" value="${opt1}"> ${opt1}</label><br>
          <label><input type="radio" name="q${index}" value="${opt2}"> ${opt2}</label><br>
          <label><input type="radio" name="q${index}" value="${opt3}"> ${opt3}</label><br>
          <label><input type="radio" name="q${index}" value="${opt4}"> ${opt4}</label><br>
        `;
        quizContainer.appendChild(qDiv);

        // save correct answer
        qDiv.dataset.answer = answer.trim();
      });

      let submitBtn = document.createElement("button");
      submitBtn.textContent = "Submit";
      submitBtn.onclick = checkAnswers;
      quizContainer.appendChild(submitBtn);
    });
}

function checkAnswers() {
  let quizContainer = document.getElementById("quiz");
  let questions = quizContainer.querySelectorAll("div");
  let score = 0;

  questions.forEach((qDiv) => {
    let selected = qDiv.querySelector("input:checked");
    if (selected && selected.value === qDiv.dataset.answer) {
      score++;
      qDiv.style.background = "#c8f7c5"; // green
    } else {
      qDiv.style.background = "#f7c5c5"; // red
    }
  });

  let result = document.createElement("p");
  result.innerHTML = `<b>Score: ${score}/${questions.length}</b>`;
  quizContainer.appendChild(result);
}

// load automatically when page opens
window.onload = loadCSV;
