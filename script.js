// --- 1. CURRICULUM DATA ---
const curriculum = {
    '9': { stream: false, subjects: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Geography', 'History', 'Civics'] },
    '10': { stream: false, subjects: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Geography', 'History', 'Civics'] },
    '11': { stream: true, natural: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'IT'], social: ['Mathematics', 'Geography', 'History', 'Economics', 'English', 'Civics', 'Agricultural Science'] },
    '12': { stream: true, natural: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'IT'], social: ['Mathematics', 'Geography', 'History', 'Economics', 'English', 'Civics', 'Agricultural Science'] }
};

// --- 2. EXAM DATA ---
const examData = [
    {
        question: "What is the value of x in the equation 2x + 5 = 15?",
        bookRef: "Grade 10 Mathematics, Page 45",
        options: ["A) 5", "B) 10", "C) 15", "D) 20"],
        correctAnswer: 0,
        explanation: "Subtract 5 from both sides (2x = 10), then divide by 2 to get x = 5."
    },
    {
        question: "Which of Newton's laws states that 'for every action, there is an equal and opposite reaction'?",
        bookRef: "Grade 9 Physics, Page 112",
        options: ["A) First Law", "B) Second Law", "C) Third Law", "D) Law of Gravity"],
        correctAnswer: 2,
        explanation: "Newton's Third Law of Motion describes action and reaction forces."
    },
    {
        question: "What is the powerhouse of the cell?",
        bookRef: "Grade 10 Biology, Page 30",
        options: ["A) Nucleus", "B) Ribosome", "C) Mitochondria", "D) Chloroplast"],
        correctAnswer: 2,
        explanation: "The mitochondria generate most of the chemical energy needed to power the cell's biochemical reactions."
    }
];

let currentQuestionIndex = 0;
let score = 0;
let userAnswers = []; 
let timerInterval;
let currentGrade = '9';
let currentStream = 'natural';

document.addEventListener('DOMContentLoaded', () => {
    const examTitle = document.getElementById('exam-title-header');
    if (examTitle) initExam();
    
    const examListContainer = document.getElementById('exam-list-container');
    if (examListContainer) renderExams();

    if (document.getElementById('review-list')) loadResults();
    if (document.getElementById('history-list')) loadHistory();
});

function initExam() {
    const urlParams = new URLSearchParams(window.location.search);
    const subject = urlParams.get('subject') || 'General';
    const type = urlParams.get('type') || 'Exam';
    const titleHeader = document.getElementById('exam-title-header');
    if(titleHeader) titleHeader.innerText = `${subject} - ${type.toUpperCase()}`;
    startTimer(900);
    loadQuestion();
}

function loadQuestion() {
    const questionText = document.getElementById('question-text');
    if (!questionText) return;
    const currentData = examData[currentQuestionIndex];
    questionText.innerText = currentData.question;
    document.getElementById('book-ref').innerText = `📖 Reference: ${currentData.bookRef}`;
    document.getElementById('question-counter').innerText = `Question ${currentQuestionIndex + 1} of ${examData.length}`;
    const progressPercentage = (currentQuestionIndex / examData.length) * 100;
    document.getElementById('progress-bar').style.width = `${progressPercentage}%`;

    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';
    currentData.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = option;
        btn.onclick = () => selectAnswer(index, btn);
        optionsContainer.appendChild(btn);
    });

    document.getElementById('prev-btn').disabled = currentQuestionIndex === 0;
    const nextBtn = document.getElementById('next-btn');
    if (currentQuestionIndex === examData.length - 1) {
        nextBtn.innerText = "Finish Exam";
        nextBtn.classList.remove('btn-primary');
        nextBtn.classList.add('btn-register');
    } else {
        nextBtn.innerText = "Next Question";
    }
}

function selectAnswer(selectedIndex, btnElement) {
    const currentData = examData[currentQuestionIndex];
    const allOptions = document.querySelectorAll('.option-btn');
    userAnswers[currentQuestionIndex] = selectedIndex;
    allOptions.forEach(btn => btn.disabled = true);
    if (selectedIndex === currentData.correctAnswer) {
        btnElement.classList.add('correct');
        score++;
    } else {
        btnElement.classList.add('wrong');
        allOptions[currentData.correctAnswer].classList.add('correct');
    }
}

function prevQuestion() { if (currentQuestionIndex > 0) { currentQuestionIndex--; loadQuestion(); } }
function nextQuestion() {
    if (currentQuestionIndex < examData.length - 1) { currentQuestionIndex++; loadQuestion(); } 
    else { clearInterval(timerInterval); finishExam(); }
}

function finishExam() {
    localStorage.setItem('examScore', score);
    localStorage.setItem('totalQuestions', examData.length);
    localStorage.setItem('userAnswers', JSON.stringify(userAnswers));
    let history = JSON.parse(localStorage.getItem('examHistory')) || [];
    history.push({ date: new Date().toLocaleDateString(), score: score, total: examData.length });
    localStorage.setItem('examHistory', JSON.stringify(history));
    window.location.href = 'results.html';
}

function loadResults() {
    const finalScore = parseInt(localStorage.getItem('examScore')) || 0;
    const totalQ = parseInt(localStorage.getItem('totalQuestions')) || examData.length;
    const savedAnswers = JSON.parse(localStorage.getItem('userAnswers')) || [];
    const percentage = Math.round((finalScore / totalQ) * 100);

    document.getElementById('score-percentage').innerText = `${percentage}%`;
    document.getElementById('score-text').innerText = `You scored ${finalScore} out of ${totalQ}`;
    const scoreCircle = document.querySelector('.score-circle');
    let color = percentage >= 50 ? '#10b981' : '#ef4444';
    scoreCircle.style.background = `conic-gradient(${color} ${percentage}%, #1e293b ${percentage}%)`;

    const reviewContainer = document.getElementById('review-list');
    reviewContainer.innerHTML = '';
    examData.forEach((q, index) => {
        const userAnswerIndex = savedAnswers[index];
        const isCorrect = userAnswerIndex === q.correctAnswer;
        const card = document.createElement('div');
        card.className = `review-card ${isCorrect ? 'correct-border' : 'wrong-border'}`;
        let optionsHTML = '';
        q.options.forEach((opt, optIndex) => {
            let optClass = 'neutral';
            if (optIndex === q.correctAnswer) optClass = 'correct-answer';
            else if (optIndex === userAnswerIndex && !isCorrect) optClass = 'user-wrong';
            optionsHTML += `<div class="review-option ${optClass}">${opt}</div>`;
        });
        card.innerHTML = `<h4>${index + 1}. ${q.question}</h4>${optionsHTML}<div class="explanation-box"><strong>Explanation:</strong> ${q.explanation}</div>`;
        reviewContainer.appendChild(card);
    });
}

function loadHistory() {
    const historyList = document.getElementById('history-list');
    if (!historyList) return;
    const history = JSON.parse(localStorage.getItem('examHistory')) || [];
    if (history.length === 0) return; 
    historyList.innerHTML = ''; 
    history.slice(-3).reverse().forEach(record => {
        const item = document.createElement('div');
        item.className = 'history-item';
        item.innerHTML = `<span class="history-date">📅 ${record.date}</span><span class="history-score">${record.score} / ${record.total}</span>`;
        historyList.appendChild(item);
    });
}

function startTimer(duration) {
    let timer = duration, minutes, seconds;
    const timerDisplay = document.getElementById('timer');
    if(!timerDisplay) return; 
    timerInterval = setInterval(function () {
        minutes = parseInt(timer / 60, 10); seconds = parseInt(timer % 60, 10);
        minutes = minutes < 10 ? "0" + minutes : minutes; seconds = seconds < 10 ? "0" + seconds : seconds;
        timerDisplay.textContent = `⏱️ ${minutes}:${seconds}`;
        if (--timer < 0) { clearInterval(timerInterval); finishExam(); }
    }, 1000);
}

function changeGrade(grade, btnElement) {
    currentGrade = grade;
    document.querySelectorAll('.grade-tabs .tab-btn').forEach(btn => btn.classList.remove('active'));
    if (btnElement) btnElement.classList.add('active');
    const streamContainer = document.getElementById('stream-container');
    if (streamContainer) {
        if (curriculum[grade].stream) { streamContainer.style.display = 'flex'; } 
        else { streamContainer.style.display = 'none'; }
    }
    renderExams();
}

function changeStream(stream, btnElement) {
    currentStream = stream;
    document.querySelectorAll('.stream-btn').forEach(btn => btn.classList.remove('active'));
    if (btnElement) btnElement.classList.add('active');
    renderExams();
}

function renderExams() {
    const container = document.getElementById('exam-list-container');
    if (!container) return; 
    container.innerHTML = '';
    let subjectsToRender = [];
    if (currentGrade === '9' || currentGrade === '10') { subjectsToRender = curriculum[currentGrade].subjects; } 
    else { subjectsToRender = curriculum[currentGrade][currentStream]; }
    subjectsToRender.forEach(subject => {
        const subjectCard = document.createElement('div');
        subjectCard.className = 'subject-exam-card';
        subjectCard.innerHTML = `
            <h3>${subject}</h3>
            <div class="exam-types-grid">
                <a href="exam-interface.html?type=quiz&subject=${subject}&grade=${currentGrade}" class="exam-type-btn">📝 Quiz <span>10 Questions</span></a>
                <a href="exam-interface.html?type=mid&subject=${subject}&grade=${currentGrade}" class="exam-type-btn">📊 Mid Exam <span>30 Questions</span></a>
                <a href="exam-interface.html?type=final&subject=${subject}&grade=${currentGrade}" class="exam-type-btn">🏆 Final Exam <span>60 Questions</span></a>
            </div>`;
        container.appendChild(subjectCard);
    });
}

function saveQuestion() {
    const questionText = document.getElementById('question-text');
    if (!questionText) return;
    if (questionText.value.trim() === "") { alert("Please write a question before saving."); return; }
    alert(`✅ Question Saved Successfully!\n\n(Note: In Phase 9, this will save to a real database!)`);
    document.querySelector('.question-form').reset();
}

function clearForm() {
    const form = document.querySelector('.question-form');
    if (form) form.reset();
}

window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        if (window.scrollY > 50) { navbar.style.backgroundColor = '#0a1128'; navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.5)'; } 
        else { navbar.style.backgroundColor = 'rgba(10, 17, 40, 0.85)'; navbar.style.boxShadow = 'none'; }
    }
});
