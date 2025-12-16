
// Seleciona os elementos do DOM
const questionElement = document.getElementById('question');
const answerButtonsElement = document.getElementById('answer-buttons');
const nextButton = document.getElementById('next-btn');
const resultsContainer = document.getElementById('results-container');
const scoreText = document.getElementById('score-text');
const restartButton = document.getElementById('restart-btn');
const quizBody = document.querySelector('.quiz-body');
const quizFooter = document.querySelector('.quiz-footer');
const quizHeader = document.querySelector('.quiz-header');

// TODO: Replace with your Firebase project's configuration object
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Estado do quiz
let allQuestions, shuffledQuestions, currentQuestionIndex;
let score = 0;

// Adiciona os ouvintes de evento aos botões
nextButton.addEventListener('click', () => {
    currentQuestionIndex++;
    setNextQuestion();
});
restartButton.addEventListener('click', startQuiz);

// Busca as perguntas no Firestore e inicia o quiz
function fetchQuestionsAndStartQuiz() {
    db.collection('questions').get().then((querySnapshot) => {
        allQuestions = [];
        querySnapshot.forEach((doc) => {
            const questionData = doc.data();
            const formattedQuestion = {
                question: questionData.question,
                answers: questionData.answers.map((answer, index) => ({
                    text: answer,
                    correct: index.toString() === questionData.correct_answer
                }))
            };
            allQuestions.push(formattedQuestion);
        });
        startQuiz();
    });
}

// Inicia o quiz
function startQuiz() {
    score = 0;
    currentQuestionIndex = 0;
    quizHeader.classList.remove('hide');
    quizBody.classList.remove('hide');
    quizFooter.classList.remove('hide');
    resultsContainer.classList.add('hide');
    shuffledQuestions = allQuestions.sort(() => Math.random() - 0.5);
    setNextQuestion();
}

// Prepara a próxima pergunta ou finaliza o quiz
function setNextQuestion() {
    resetState();
    if (currentQuestionIndex < shuffledQuestions.length) {
        showQuestion(shuffledQuestions[currentQuestionIndex]);
    } else {
        showResults();
    }
}

// Mostra a pergunta e as opções de resposta
function showQuestion(question) {
    questionElement.innerText = question.question;
    question.answers.forEach(answer => {
        const button = document.createElement('button');
        button.innerText = answer.text;
        button.classList.add('btn');
        if (answer.correct) {
            button.dataset.correct = true;
        }
        button.addEventListener('click', selectAnswer, { once: true });
        answerButtonsElement.appendChild(button);
    });
}

// Limpa o estado entre as perguntas
function resetState() {
    nextButton.classList.add('hide');
    while (answerButtonsElement.firstChild) {
        answerButtonsElement.removeChild(answerButtonsElement.firstChild);
    }
}

// Chamada quando uma resposta é selecionada
function selectAnswer(e) {
    const selectedButton = e.target;
    const correct = selectedButton.dataset.correct === 'true';

    if (correct) {
        score++;
    }

    Array.from(answerButtonsElement.children).forEach(button => {
        setStatusClass(button, button.dataset.correct === 'true');
        button.disabled = true;
    });

    nextButton.classList.remove('hide');
}

// Define as classes de estilo para certo/errado
function setStatusClass(element, isCorrect) {
    element.classList.remove('correct', 'wrong');
    if (isCorrect) {
        element.classList.add('correct');
    } else {
        element.classList.add('wrong');
    }
}

// Mostra a tela de resultados finais
function showResults() {
    quizHeader.classList.add('hide');
    quizBody.classList.add('hide');
    quizFooter.classList.add('hide');
    resultsContainer.classList.remove('hide');
    scoreText.innerText = `Você acertou ${score} de ${shuffledQuestions.length} perguntas!`;
}

// Inicia o processo de busca de perguntas
fetchQuestionsAndStartQuiz();
