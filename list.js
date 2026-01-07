
document.addEventListener('DOMContentLoaded', () => {
    const questionsListContainer = document.getElementById('questions-list-container');
    const loadingSpinner = document.getElementById('loading-spinner');
    const emptyState = document.getElementById('empty-state');
    let db;

    // 1. Fetch Firebase config and initialize
    fetch('firebase-config.json')
        .then(response => response.json())
        .then(config => {
            firebase.initializeApp(config);
            db = firebase.firestore();
            loadQuestions();
        })
        .catch(error => {
            console.error("Error loading Firebase config:", error);
            showErrorState("Não foi possível carregar a configuração do Firebase.");
        });

    // 2. Function to load questions from Firestore
    function loadQuestions() {
        loadingSpinner.style.display = 'flex';
        questionsListContainer.innerHTML = ''; // Clear existing list
        emptyState.classList.add('hide');

        db.collection('questions').get()
            .then(querySnapshot => {
                if (querySnapshot.empty) {
                    emptyState.classList.remove('hide');
                } else {
                    querySnapshot.forEach(doc => {
                        const question = doc.data();
                        const questionElement = createQuestionElement(doc.id, question);
                        questionsListContainer.appendChild(questionElement);
                    });
                }
            })
            .catch(error => {
                console.error("Error fetching questions: ", error);
                showErrorState("Erro ao carregar as perguntas.");
            })
            .finally(() => {
                loadingSpinner.style.display = 'none';
            });
    }

    // 3. Function to create HTML for a single question
    function createQuestionElement(id, question) {
        const item = document.createElement('div');
        item.classList.add('question-list-item');
        item.dataset.id = id;

        const correctIndex = parseInt(question.correct_answer, 10);

        const answersHtml = question.answers.map((answer, index) => `
            <li class="${index === correctIndex ? 'correct' : ''}">
                ${answer}
                ${index === correctIndex ? '<span class="correct-indicator"> (Correta)</span>' : ''}
            </li>
        `).join('');

        item.innerHTML = `
            <div class="question-content">
                <h4>${question.question}</h4>
                <ul>
                    ${answersHtml}
                </ul>
            </div>
            <div class="question-actions">
                <button class="btn-delete">Excluir</button>
            </div>
        `;

        // 4. Add delete functionality
        const deleteButton = item.querySelector('.btn-delete');
        deleteButton.addEventListener('click', () => deleteQuestion(id, item));

        return item;
    }

    // 5. Function to delete a question
    function deleteQuestion(id, element) {
        if (!confirm("Tem certeza de que deseja excluir esta pergunta?")) {
            return;
        }

        const button = element.querySelector('.btn-delete');
        button.disabled = true;
        button.textContent = 'Excluindo...';

        db.collection('questions').doc(id).delete()
            .then(() => {
                element.style.transition = 'opacity 0.5s ease';
                element.style.opacity = '0';
                setTimeout(() => {
                    element.remove();
                    if (questionsListContainer.childElementCount === 0) {
                        emptyState.classList.remove('hide');
                    }
                }, 500);
            })
            .catch(error => {
                console.error("Error deleting question: ", error);
                alert("Erro ao excluir a pergunta. Tente novamente.");
                button.disabled = false;
                button.textContent = 'Excluir';
            });
    }
    
    function showErrorState(message) {
        loadingSpinner.style.display = 'none';
        questionsListContainer.innerHTML = `<div class="feedback error">${message}</div>`;
    }

});
