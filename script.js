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
// ==========================================
// BIOLOGY GRADE 9 - UNIT 1 QUESTION BANK
// ==========================================
const biologyUnit1Bank = [
    {
        question: "Which of the following best describes the relationship between biology and technology?",
        a: "Technology is a branch of biology.",
        b: "Biology provides the principles, and technology provides the tools to apply them.",
        c: "They are completely independent fields of study.",
        d: "Biology only uses old technology to study ancient fossils.",
        correct: "Option B",
        reference: "Grade 9 Biology, Unit 1: Introduction to Biology"
    },
    {
        question: "A scientist discovers a new organism in a deep-sea vent. To determine if it is truly 'alive,' which characteristic is the most definitive?",
        a: "It moves in response to light.",
        b: "It is made of cells.",
        c: "It produces waste gases.",
        d: "It is composed of complex molecules.",
        correct: "Option B",
        reference: "Grade 9 Biology, Unit 1: Characteristics of Life"
    },
    {
        question: "Which sequence correctly represents the levels of biological organization from simplest to most complex?",
        a: "Cell → Tissue → Organ → Organ System → Organism",
        b: "Tissue → Cell → Organism → Organ System → Organ",
        c: "Organ → Organ System → Tissue → Cell → Organism",
        d: "Cell → Organ → Tissue → Organism → Organ System",
        correct: "Option A",
        reference: "Grade 9 Biology, Unit 1: Levels of Organization"
    },
    {
        question: "A student observes a plant cell and an animal cell under a microscope. What is the primary reason the plant cell maintains a rigid, box-like shape while the animal cell is round?",
        a: "The plant cell has a larger nucleus.",
        b: "The plant cell contains chloroplasts.",
        c: "The plant cell has a rigid cell wall made of cellulose.",
        d: "The animal cell lacks a cell membrane.",
        correct: "Option C",
        reference: "Grade 9 Biology, Unit 1: Cell Structure"
    },
    {
        question: "Which biological tool would be most appropriate to observe the detailed structure of a mitochondrion inside a cell?",
        a: "Hand lens",
        b: "Light microscope",
        c: "Electron microscope",
        d: "Magnifying glass",
        correct: "Option C",
        reference: "Grade 9 Biology, Unit 1: Tools of Biology"
    },
    {
        question: "In an experiment testing how sunlight affects plant growth, what is the dependent variable?",
        a: "The amount of sunlight.",
        b: "The type of soil used.",
        c: "The height of the plant.",
        d: "The amount of water given.",
        correct: "Option C",
        reference: "Grade 9 Biology, Unit 1: The Scientific Method"
    },
    {
        question: "Why is a control group essential in a scientific experiment?",
        a: "To ensure the experiment is completed quickly.",
        b: "To provide a baseline for comparison to see the effect of the independent variable.",
        c: "To prove the hypothesis is correct.",
        d: "To test multiple variables at the same time.",
        correct: "Option B",
        reference: "Grade 9 Biology, Unit 1: Experimental Design"
    },
    {
        question: "Which of the following is an example of an organ system?",
        a: "The heart",
        b: "Muscle tissue",
        c: "A red blood cell",
        d: "The circulatory system",
        correct: "Option D",
        reference: "Grade 9 Biology, Unit 1: Levels of Organization"
    },
    {
        question: "A researcher wants to test a new fertilizer on corn. Which setup represents a valid controlled experiment?",
        a: "Group A gets fertilizer and full sun; Group B gets no fertilizer and full shade.",
        b: "Group A gets fertilizer and full sun; Group B gets no fertilizer and full sun.",
        c: "Group A gets fertilizer; Group B gets double the water.",
        d: "Group A gets fertilizer and is measured at noon; Group B gets no fertilizer and is measured at night.",
        correct: "Option B",
        reference: "Grade 9 Biology, Unit 1: Experimental Design"
    },
    {
        question: "The statement 'If a plant receives more than 6 hours of sunlight a day, then it will grow taller' is an example of:",
        a: "A scientific law.",
        b: "A theory.",
        c: "A hypothesis.",
        d: "An observation.",
        correct: "Option C",
        reference: "Grade 9 Biology, Unit 1: The Scientific Method"
    },
    {
        question: "Which characteristic of life is demonstrated when a sunflower turns its head to face the sun?",
        a: "Reproduction",
        b: "Homeostasis",
        c: "Response to stimuli",
        d: "Evolution",
        correct: "Option C",
        reference: "Grade 9 Biology, Unit 1: Characteristics of Life"
    },
    {
        question: "Sweating when you are hot is an example of which life process?",
        a: "Excretion",
        b: "Maintaining homeostasis",
        c: "Cellular respiration",
        d: "Growth",
        correct: "Option B",
        reference: "Grade 9 Biology, Unit 1: Characteristics of Life"
    },
    {
        question: "What is the primary function of the cell membrane?",
        a: "To produce energy for the cell.",
        b: "To control what enters and leaves the cell.",
        c: "To store genetic information.",
        d: "To provide a rigid structure for the cell.",
        correct: "Option B",
        reference: "Grade 9 Biology, Unit 1: Cell Structure"
    },
    {
        question: "Which of the following is NOT a characteristic of all living things?",
        a: "The ability to reproduce.",
        b: "The ability to move from place to place.",
        c: "The ability to grow and develop.",
        d: "The ability to obtain and use energy.",
        correct: "Option B",
        reference: "Grade 9 Biology, Unit 1: Characteristics of Life"
    },
    {
        question: "A scientist uses a light microscope with an ocular lens of 10x and an objective lens of 40x. What is the total magnification?",
        a: "50x",
        b: "400x",
        c: "4x",
        d: "1000x",
        correct: "Option B",
        reference: "Grade 9 Biology, Unit 1: Tools of Biology"
    },
    {
        question: "If you are examining a specimen under a microscope and the image is too dark, what should you adjust?",
        a: "The coarse adjustment knob.",
        b: "The diaphragm.",
        c: "The stage clips.",
        d: "The objective lens.",
        correct: "Option B",
        reference: "Grade 9 Biology, Unit 1: Tools of Biology"
    },
    {
        question: "Why do scientists use the scientific method?",
        a: "To guarantee their experiment will succeed.",
        b: "To ensure their experiments are unbiased, logical, and reproducible.",
        c: "To prove theories beyond any doubt.",
        d: "To avoid having to write down their data.",
        correct: "Option B",
        reference: "Grade 9 Biology, Unit 1: The Scientific Method"
    },
    {
        question: "Which organelle is considered the 'powerhouse' of the cell because it converts glucose into usable energy (ATP)?",
        a: "Ribosome",
        b: "Nucleus",
        c: "Mitochondria",
        d: "Vacuole",
        correct: "Option C",
        reference: "Grade 9 Biology, Unit 1: Cell Structure"
    },
    {
        question: "In a data table, where should the independent variable be placed?",
        a: "In the title of the table.",
        b: "On the right column.",
        c: "On the left column.",
        d: "In the footnotes.",
        correct: "Option C",
        reference: "Grade 9 Biology, Unit 1: Experimental Design"
    },
    {
        question: "A theory differs from a hypothesis because a theory:",
        a: "Is just a guess.",
        b: "Has been tested and supported by a large body of evidence over time.",
        c: "Is less important than a hypothesis.",
        d: "Cannot be changed or disproven.",
        correct: "Option B",
        reference: "Grade 9 Biology, Unit 1: The Scientific Method"
    }
];

// ==========================================
// FORM AUTO-FILL FUNCTION
// ==========================================
// Since you don't have a database yet, this function will automatically 
// fill your "Creator Studio" form so you can click "Save Question" manually.

let currentQuestionIndex = 0;

function loadNextBiologyQuestion() {
    // 1. Get the question data
    const q = biologyUnit1Bank[currentQuestionIndex];

    // 2. Find the HTML elements (based on the IDs in your screenshot)
    const questionText = document.getElementById("question-text");
    const optA = document.getElementById("opt-a");
    const optB = document.getElementById("opt-b");
    const optC = document.getElementById("opt-c");
    const optD = document.getElementById("opt-d");
    // Assuming you add an ID to your select dropdown in HTML (e.g., id="correct-answer")
    const correctAns = document.getElementById("correct-answer"); 
    // Assuming you add an ID to the reference input (e.g., id="book-ref")
    const bookRef = document.getElementById("book-ref"); 

    // 3. Fill the form with the data
    if (questionText) questionText.value = q.question;
    if (optA) optA.value = q.a;
    if (optB) optB.value = q.b;
    if (optC) optC.value = q.c;
    if (optD) optD.value = q.d;
    
    // Note: If your select dropdown uses different values, you might need to adjust this
    if (correctAns) correctAns.value = q.correct; 
    if (bookRef) bookRef.value = q.reference;

    // 4. Move to the next question for the next time you click the button
    currentQuestionIndex++;
    
    // Reset back to the beginning if we reach the end
    if (currentQuestionIndex >= biologyUnit1Bank.length) {
        currentQuestionIndex = 0;
        alert("You have reached the end of the Biology Unit 1 bank! Starting over.");
    }
}

// ==========================================
// CREATE A BUTTON TO TRIGGER THE FILL
// ==========================================
// This code will automatically add a button to your webpage next to the form
document.addEventListener("DOMContentLoaded", function() {
    const form = document.querySelector(".question-form");
    
    if (form) {
        const autoFillBtn = document.createElement("button");
        autoFillBtn.type = "button";
        autoFillBtn.innerText = "Auto-Fill Next Question";
        autoFillBtn.style.backgroundColor = "#3b82f6"; // Blue color
        autoFillBtn.style.color = "white";
        autoFillBtn.style.padding = "10px";
        autoFillBtn.style.marginTop = "15px";
        autoFillBtn.style.marginRight = "10px";
        autoFillBtn.style.border = "none";
        autoFillBtn.style.borderRadius = "5px";
        autoFillBtn.style.cursor = "pointer";

        autoFillBtn.addEventListener("click", loadNextBiologyQuestion);

        // Add the button right before the "Save Question" button
        const saveBtn = form.querySelector(".btn-primary"); // Adjust class if needed
        if (saveBtn) {
            saveBtn.parentNode.insertBefore(autoFillBtn, saveBtn);
        } else {
            form.appendChild(autoFillBtn);
        }
    }
});
