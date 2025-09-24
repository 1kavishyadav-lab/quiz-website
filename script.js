// script.js — simple CSV -> quiz loader + checker

document.addEventListener('DOMContentLoaded', () => {
  const fileInput = document.getElementById('fileInput');
  const quizDiv = document.getElementById('quiz');
  const submitBtn = document.getElementById('submit');
  const resetBtn = document.getElementById('reset');
  const resultDiv = document.getElementById('result');

  let questions = []; // { question, options:[], correctText }

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const rows = parseCSV(ev.target.result);
        loadQuestionsFromRows(rows);
        renderQuiz();
        submitBtn.disabled = false;
        resetBtn.disabled = false;
        resultDiv.textContent = '';
      } catch (err) {
        alert('CSV parse error: ' + err.message);
      }
    };
    reader.readAsText(file, 'UTF-8');
  });

  // Robust-ish CSV parser (handles quoted fields and CRLF)
  function parseCSV(text) {
    const rows = [];
    let cur = '';
    let row = [];
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '"') {
        if (inQuotes && text[i + 1] === '"') { cur += '"'; i++; }
        else { inQuotes = !inQuotes; }
      } else if (ch === ',' && !inQuotes) {
        row.push(cur); cur = '';
      } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
        // handle CRLF
        if (ch === '\r' && text[i + 1] === '\n') { i++; }
        row.push(cur); cur = '';
        // skip totally empty rows
        if (row.length === 1 && row[0].trim() === '') { row = []; continue; }
        rows.push(row); row = [];
      } else {
        cur += ch;
      }
    }
    // final field
    if (cur !== '' || row.length > 0) {
      row.push(cur);
      rows.push(row);
    }
    // trim BOM + whitespace
    return rows.map(r => r.map(f => f.replace(/^\uFEFF/, '').trim()));
  }

  function loadQuestionsFromRows(rows) {
    if (!rows || rows.length < 2) throw new Error('CSV needs header + at least one question row');
    const dataRows = rows.slice(1).filter(r => r.some(cell => cell.trim() !== ''));
    questions = dataRows.map((cols, idx) => {
      if (cols.length < 3) throw new Error(`Row ${idx + 2} needs at least: Question, OneOption, Answer`);
      const question = cols[0];
      const options = cols.slice(1, cols.length - 1);
      const answerRaw = cols[cols.length - 1];
      let correctText = '';

      if (/^\d+$/.test(answerRaw.trim())) {
        const idxAns = Number(answerRaw.trim()) - 1;
        correctText = options[idxAns] !== undefined ? options[idxAns] : answerRaw;
      } else {
        const match = options.find(o => o.trim().toLowerCase() === answerRaw.trim().toLowerCase());
        correctText = match || answerRaw;
      }

      return { question, options, correctText };
    });
  }

  function renderQuiz() {
    quizDiv.innerHTML = '';
    questions.forEach((q, i) => {
      const qDiv = document.createElement('div');
      qDiv.className = 'question';
      qDiv.setAttribute('data-idx', i);

      const qTitle = document.createElement('h3');
      qTitle.textContent = `${i + 1}. ${q.question}`;
      qDiv.appendChild(qTitle);

      const opts = document.createElement('div');
      opts.className = 'options';
      q.options.forEach((opt, j) => {
        const id = `q${i}_opt${j}`;
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = `q${i}`;
        input.value = opt;
        input.id = id;
        label.appendChild(input);
        const span = document.createElement('span');
        span.textContent = ' ' + opt;
        label.appendChild(span);
        opts.appendChild(label);
      });
      qDiv.appendChild(opts);

      const fb = document.createElement('div');
      fb.className = 'feedback';
      qDiv.appendChild(fb);

      quizDiv.appendChild(qDiv);
    });
    // scroll to top of quiz
    quizDiv.scrollIntoView({behavior:'smooth'});
  }

  submitBtn.addEventListener('click', () => {
    if (!questions.length) return;
    let correctCount = 0;
    questions.forEach((q, i) => {
      const selected = document.querySelector(`input[name="q${i}"]:checked`);
      const qDiv = document.querySelector(`.question[data-idx="${i}"]`);
      qDiv.classList.remove('correct','wrong');
      const fb = qDiv.querySelector('.feedback');
      if (!selected) {
        fb.textContent = `No answer selected. Correct: ${q.correctText}`;
        qDiv.classList.add('wrong');
      } else {
        const sel = selected.value.trim();
        if (sel.toLowerCase() === q.correctText.trim().toLowerCase()) {
          correctCount++;
          fb.textContent = 'Correct';
          qDiv.classList.add('correct');
        } else {
          fb.textContent = `Wrong — Correct: ${q.correctText}`;
          qDiv.classList.add('wrong');
        }
      }
      // disable inputs after submit
      qDiv.querySelectorAll('input').forEach(inp => inp.disabled = true);
    });

    resultDiv.textContent = `Score: ${correctCount} / ${questions.length} (${Math.round(100 * correctCount / questions.length)}%)`;
    submitBtn.disabled = true;
  });

  resetBtn.addEventListener('click', () => {
    // re-enable inputs and clear answers
    quizDiv.querySelectorAll('input').forEach(inp => { inp.disabled = false; inp.checked = false; });
    quizDiv.querySelectorAll('.question').forEach(div => {
      div.classList.remove('correct','wrong');
      const fb = div.querySelector('.feedback'); if (fb) fb.textContent = '';
    });
    resultDiv.textContent = '';
    submitBtn.disabled = false;
  });
});
