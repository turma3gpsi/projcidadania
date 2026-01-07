
document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const introContainer = document.getElementById('intro-container');
    const introTextDisplay = document.getElementById('intro-text-display');
    const startQuizBtn = document.getElementById('start-quiz-btn');
    const studentNameInput = document.getElementById('student-name');
    const studentClassInput = document.getElementById('student-class');
    const startError = document.getElementById('start-error');

    const quizHeader = document.querySelector('.quiz-header');
    const quizBody = document.querySelector('.quiz-body');
    const quizFooter = document.querySelector('.quiz-footer');
    const resultsContainer = document.getElementById('results-container');

    const questionElement = document.getElementById('question');
    const answerButtonsElement = document.getElementById('answer-buttons');
    const nextButton = document.getElementById('next-btn');
    const scoreText = document.getElementById('score-text');
    const restartButton = document.getElementById('restart-btn');
    const questionCounter = document.getElementById('question-counter');
    const progressBar = document.getElementById('progress-bar');
    const googleFormStatus = document.getElementById('google-form-status');

    const classLogo = document.getElementById('class-logo');
    const configuredClassNameElement = document.getElementById('class-name');

    // Quiz State
    let db, allQuestions, shuffledQuestions, currentQuestionIndex, googleFormConfig, classInfo;
    let score = 0;
    let studentName = '';
    let studentClass = '';

    // --- INITIALIZATION ---
    fetch('firebase-config.json')
        .then(response => response.json())
        .then(config => {
            firebase.initializeApp(config);
            db = firebase.firestore();
            loadIntroAndSetupQuiz();
            loadClassInfo();
            loadGoogleFormConfig();
        })
        .catch(error => {
            console.error("Error loading Firebase config:", error);
            introTextDisplay.innerText = "Falha ao carregar o conteúdo. Verifique o console para mais detalhes.";
        });

    function loadIntroAndSetupQuiz() {
        db.collection('config').doc('introduction').get().then(doc => {
            if (doc.exists) {
                introTextDisplay.innerText = doc.data().text;
            } else {
                introTextDisplay.innerText = 'Bem-vindo ao Quiz! Prepare-se para testar seus conhecimentos.';
            }
        }).catch(error => console.error("Error fetching intro text:", error));

        db.collection('questions').get().then((querySnapshot) => {
            allQuestions = [];
            querySnapshot.forEach((doc) => {
                const q = doc.data();
                allQuestions.push({
                    question: q.question,
                    answers: q.answers.map((text, index) => ({ text, correct: index.toString() === q.correct_answer }))
                });
            });
        });

        startQuizBtn.addEventListener('click', startQuiz);
    }

    function loadClassInfo() {
        db.collection('config').doc('classInfo').get().then(doc => {
            if (doc.exists) {
                classInfo = doc.data();
                if (classInfo.name) configuredClassNameElement.innerText = classInfo.name;
                if (classInfo.logoBase64) classLogo.src = classInfo.logoBase64;
            }
        }).catch(error => console.error("Error fetching class info:", error));
    }

    function loadGoogleFormConfig() {
        db.collection('config').doc('googleForm').get().then(doc => {
            googleFormConfig = (doc.exists && doc.data().url) ? doc.data() : null;
        }).catch(error => {
            console.error("Error fetching Google Form config:", error);
            googleFormConfig = null;
        });
    }

    // --- QUIZ FLOW ---
    function startQuiz() {
        studentName = studentNameInput.value.trim();
        studentClass = studentClassInput.value.trim();

        if (studentName === '' || studentClass === '') {
            startError.textContent = 'Por favor, preencha seu nome e sua turma.';
            startError.style.display = 'block';
            return;
        }
        startError.style.display = 'none';

        if (!allQuestions || allQuestions.length === 0) {
            alert("Nenhuma pergunta foi encontrada. Adicione perguntas no painel de administração.");
            return;
        }

        score = 0;
        currentQuestionIndex = 0;
        shuffledQuestions = [...allQuestions].sort(() => Math.random() - 0.5);

        introContainer.classList.add('hide');
        resultsContainer.classList.add('hide');
        quizHeader.classList.remove('hide');
        quizBody.classList.remove('hide');
        quizFooter.classList.remove('hide');
        googleFormStatus.classList.add('hide');
        nextButton.textContent = 'Próxima Pergunta';

        setNextQuestion();
    }

    function setNextQuestion() {
        resetState();
        if (currentQuestionIndex < shuffledQuestions.length) {
            updateProgress();
            showQuestion(shuffledQuestions[currentQuestionIndex]);
        } else {
            showResults();
        }
    }

    nextButton.addEventListener('click', () => {
        currentQuestionIndex++;
        setNextQuestion();
    });

    restartButton.addEventListener('click', () => {
        resultsContainer.classList.add('hide');
        introContainer.classList.remove('hide');
        studentNameInput.value = '';
        studentClassInput.value = '';
    });

    // --- CORRIGIDO: QUESTION DISPLAY & SELECTION ---
    function showQuestion(question) {
        questionElement.innerText = question.question;
        question.answers.forEach(answer => {
            const button = document.createElement('button');
            button.classList.add('answer');
            
            // Estrutura interna para texto e ícone
            const answerText = document.createElement('span');
            answerText.classList.add('answer-text');
            answerText.innerText = answer.text;

            const feedbackIcon = document.createElement('span');
            feedbackIcon.classList.add('feedback-icon');

            button.appendChild(answerText);
            button.appendChild(feedbackIcon);

            if (answer.correct) {
                button.dataset.correct = true;
            }

            button.addEventListener('click', selectAnswer);
            answerButtonsElement.appendChild(button);
        });
    }

    function selectAnswer(e) {
        const selectedButton = e.currentTarget;
        const isCorrect = selectedButton.dataset.correct === 'true';

        if (isCorrect) {
            score++;
        }

        Array.from(answerButtonsElement.children).forEach(button => {
            button.classList.add('disabled'); // Desabilita todos os botões
            // Mostra se a resposta está certa ou errada
            if (button.dataset.correct === 'true') {
                button.classList.add('correct');
            } else {
                button.classList.add('incorrect');
            }
            // Remove o evento para não poder clicar de novo
            button.removeEventListener('click', selectAnswer);
        });

        if (shuffledQuestions.length > currentQuestionIndex + 1) {
            nextButton.classList.remove('hide');
        } else {
            nextButton.textContent = 'Ver Resultados';
            nextButton.classList.remove('hide');
        }
    }

    // --- RESULTS & SUBMISSION ---
    function showResults() {
        quizHeader.classList.add('hide');
        quizBody.classList.add('hide');
        quizFooter.classList.add('hide');
        resultsContainer.classList.remove('hide');
        scoreText.innerText = `Você acertou ${score} de ${shuffledQuestions.length} perguntas!`;

        if (googleFormConfig) {
            submitToGoogleForm();
        } else {
            googleFormStatus.textContent = 'Integração com Google Forms não configurada.';
            googleFormStatus.className = 'feedback warning';
            googleFormStatus.style.display = 'block';
        }
    }

    function submitToGoogleForm() {
        const formData = new FormData();
        formData.append(googleFormConfig.studentNameEntry, studentName);
        formData.append(googleFormConfig.classNameEntry, studentClass);
        formData.append(googleFormConfig.scoreEntry, score);
        formData.append(googleFormConfig.totalQuestionsEntry, shuffledQuestions.length);

        googleFormStatus.textContent = 'Enviando resultados...';
        googleFormStatus.className = 'feedback info';
        googleFormStatus.style.display = 'block';

        fetch(googleFormConfig.url, {
            method: 'POST',
            body: formData,
            mode: 'no-cors'
        })
        .then(() => {
            googleFormStatus.textContent = 'Resultados enviados com sucesso!';
            googleFormStatus.className = 'feedback success';
        })
        .catch(error => {
            console.error('Google Form Submission Error:', error);
            googleFormStatus.textContent = 'Erro ao enviar os resultados.';
            googleFormStatus.className = 'feedback error';
        });
    }

    // --- UTILITY FUNCTIONS ---
    function resetState() {
        nextButton.classList.add('hide');
        while (answerButtonsElement.firstChild) {
            answerButtonsElement.removeChild(answerButtonsElement.firstChild);
        }
    }

    function updateProgress() {
        const total = shuffledQuestions.length;
        const current = currentQuestionIndex + 1;
        questionCounter.innerText = `Pergunta ${current} / ${total}`;
        progressBar.style.width = `${(current / total) * 100}%`;
    }
});
