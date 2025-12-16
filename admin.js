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

const addQuestionForm = document.getElementById('add-question-form');

addQuestionForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const question = document.getElementById('question').value;
    const answers = Array.from(document.querySelectorAll('.answer')).map(input => input.value);
    const correct_answer = document.querySelector('input[name="correct_answer"]:checked').value;

    db.collection('questions').add({
        question,
        answers,
        correct_answer
    })
    .then(() => {
        console.log('Question added successfully!');
        addQuestionForm.reset();
    })
    .catch((error) => {
        console.error('Error adding question: ', error);
    });
});
