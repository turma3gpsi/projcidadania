
// Initialize Firebase
fetch('firebase-config.json')
    .then(response => response.json())
    .then(config => {
        firebase.initializeApp(config);
        const db = firebase.firestore();
        initializeAdminPage(db);
    })
    .catch(error => {
        console.error("Error loading Firebase config:", error);
        showFeedback('Erro ao carregar a configuração do Firebase.', 'error', 'feedback-message');
    });

function initializeAdminPage(db) {
    const addQuestionForm = document.getElementById('add-question-form');
    const introTextForm = document.getElementById('intro-text-form');
    const introTextArea = document.getElementById('intro-text');
    const classInfoForm = document.getElementById('class-info-form');
    const googleFormConfigForm = document.getElementById('google-form-config-form');
    const schoolLogoForm = document.getElementById('school-logo-form');

    // --- School Logo Management ---
    if (schoolLogoForm) {
        const schoolLogoInput = document.getElementById('school-logo-input');
        const schoolLogoImg = document.getElementById('school-logo-img');
        const schoolLogoRef = db.collection('config').doc('schoolLogo');

        const loadSchoolLogo = () => {
            schoolLogoRef.get().then(doc => {
                if (doc.exists && doc.data().logoBase64) {
                    schoolLogoImg.src = doc.data().logoBase64;
                }
            }).catch(error => console.error("Error fetching school logo:", error));
        };

        loadSchoolLogo();

        schoolLogoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const file = schoolLogoInput.files[0];
            const saveButton = document.getElementById('save-school-logo-btn');

            if (!file) {
                showFeedback('Por favor, selecione um arquivo de imagem.', 'error', 'school-logo-feedback-message');
                return;
            }

            saveButton.disabled = true;
            saveButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Salvando...';

            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                schoolLogoRef.set({ logoBase64: reader.result })
                    .then(() => {
                        showFeedback('Logo da escola salvo com sucesso!', 'success', 'school-logo-feedback-message');
                        loadSchoolLogo(); // Recarrega a imagem
                    })
                    .catch(error => showFeedback(`Erro ao salvar: ${error.message}`, 'error', 'school-logo-feedback-message'))
                    .finally(() => {
                        saveButton.disabled = false;
                        saveButton.innerHTML = '<i class="fas fa-save"></i> Salvar Logo da Escola';
                    });
            };
            reader.onerror = (error) => {
                showFeedback(`Erro ao ler o arquivo: ${error.message}`, 'error', 'school-logo-feedback-message');
                saveButton.disabled = false;
                saveButton.innerHTML = '<i class="fas fa-save"></i> Salvar Logo da Escola';
            };
        });
    }

    // --- Class Info Management ---
    if (classInfoForm) {
        const classNameInput = document.getElementById('class-name-input');
        const classLogoInput = document.getElementById('class-logo-input');
        const currentLogoImg = document.getElementById('current-logo');
        const classInfoRef = db.collection('config').doc('classInfo');

        const loadClassInfo = () => {
            classInfoRef.get().then(doc => {
                if (doc.exists) {
                    const data = doc.data();
                    classNameInput.value = data.name || '';
                    if (data.logoBase64) {
                        currentLogoImg.src = data.logoBase64;
                    }
                }
            }).catch(error => console.error("Error fetching class info:", error));
        };

        loadClassInfo();

        classInfoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const newName = classNameInput.value;
            const file = classLogoInput.files[0];
            const saveButton = document.getElementById('save-class-info-btn');

            saveButton.disabled = true;
            saveButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Salvando...';

            const updateFirestore = (data) => {
                classInfoRef.set(data, { merge: true })
                    .then(() => {
                        showFeedback('Informações da turma salvas com sucesso!', 'success', 'class-info-feedback-message');
                        loadClassInfo();
                    })
                    .catch(error => showFeedback(`Erro ao salvar: ${error.message}`, 'error', 'class-info-feedback-message'))
                    .finally(() => {
                        saveButton.disabled = false;
                        saveButton.innerHTML = '<i class="fas fa-save"></i> Salvar Informações';
                    });
            };

            if (file) {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => {
                    updateFirestore({ name: newName, logoBase64: reader.result });
                };
                reader.onerror = (error) => {
                    showFeedback(`Erro ao ler o arquivo: ${error.message}`, 'error', 'class-info-feedback-message');
                    saveButton.disabled = false;
                    saveButton.innerHTML = '<i class="fas fa-save"></i> Salvar Informações';
                };
            } else {
                updateFirestore({ name: newName });
            }
        });
    }

    // --- Google Form Integration Management ---
    if (googleFormConfigForm) {
        const formUrlInput = document.getElementById('form-url');
        const studentNameEntryInput = document.getElementById('student-name-entry');
        const classNameEntryInput = document.getElementById('class-name-entry');
        const scoreEntryInput = document.getElementById('score-entry');
        const totalQuestionsEntryInput = document.getElementById('total-questions-entry');
        const googleFormRef = db.collection('config').doc('googleForm');

        googleFormRef.get().then(doc => {
            if (doc.exists) {
                const data = doc.data();
                formUrlInput.value = data.url || '';
                studentNameEntryInput.value = data.studentNameEntry || '';
                classNameEntryInput.value = data.classNameEntry || '';
                scoreEntryInput.value = data.scoreEntry || '';
                totalQuestionsEntryInput.value = data.totalQuestionsEntry || '';
            }
        }).catch(error => console.error("Error fetching Google Form config:", error));

        googleFormConfigForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const saveButton = document.getElementById('save-google-form-btn');
            saveButton.disabled = true;
            saveButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Salvando...';

            const config = {
                url: formUrlInput.value,
                studentNameEntry: studentNameEntryInput.value,
                classNameEntry: classNameEntryInput.value,
                scoreEntry: scoreEntryInput.value,
                totalQuestionsEntry: totalQuestionsEntryInput.value,
            };

            googleFormRef.set(config)
                .then(() => showFeedback('Configuração do Google Forms salva com sucesso!', 'success', 'google-form-feedback-message'))
                .catch(error => showFeedback(`Erro ao salvar: ${error.message}`, 'error', 'google-form-feedback-message'))
                .finally(() => {
                    saveButton.disabled = false;
                    saveButton.innerHTML = '<i class="fas fa-save"></i> Salvar Integração';
                });
        });
    }

    // --- Intro Text Management ---
    if (introTextForm) {
        db.collection('config').doc('introduction').get().then(doc => {
            if (doc.exists) {
                introTextArea.value = doc.data().text;
            }
        }).catch(error => console.error("Error fetching intro text:", error));

        introTextForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = introTextArea.value;
            const saveButton = document.getElementById('save-intro-btn');
            saveButton.disabled = true;
            saveButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Salvando...';

            db.collection('config').doc('introduction').set({ text })
                .then(() => showFeedback('Texto de introdução salvo com sucesso!', 'success', 'intro-feedback-message'))
                .catch(error => showFeedback(`Erro ao salvar: ${error.message}`, 'error', 'intro-feedback-message'))
                .finally(() => {
                    saveButton.disabled = false;
                    saveButton.innerHTML = '<i class="fas fa-save"></i> Salvar Texto';
                });
        });
    }

    // --- Add Question Management ---
    if (addQuestionForm) {
        addQuestionForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const question = document.getElementById('question').value;
            const answers = Array.from(document.querySelectorAll('.answer')).map(input => input.value);
            const correctAnswerRadio = document.querySelector('input[name="correct_answer"]:checked');

            if (!correctAnswerRadio) {
                showFeedback('Por favor, selecione a resposta correta.', 'error', 'feedback-message');
                return;
            }
            if (!question.trim() || answers.some(a => !a.trim())) {
                showFeedback('Por favor, preencha todos os campos da pergunta.', 'error', 'feedback-message');
                return;
            }

            const submitButton = addQuestionForm.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adicionando...';

            db.collection('questions').add({
                question,
                answers,
                correct_answer: correctAnswerRadio.value
            })
            .then(() => {
                showFeedback('Pergunta adicionada com sucesso!', 'success', 'feedback-message');
                addQuestionForm.reset();
            })
            .catch((error) => showFeedback(`Erro ao adicionar pergunta: ${error.message}`, 'error', 'feedback-message'))
            .finally(() => {
                submitButton.disabled = false;
                submitButton.innerHTML = '<i class="fas fa-plus-circle"></i> Adicionar Pergunta';
            });
        });
    }

    // --- General Feedback Function ---
    function showFeedback(message, type, elementId) {
        const feedbackElement = document.getElementById(elementId);
        if (feedbackElement) {
            feedbackElement.textContent = message;
            feedbackElement.className = `feedback ${type}`;
            feedbackElement.style.display = 'block';
            setTimeout(() => { feedbackElement.style.display = 'none'; }, 4000);
        }
    }
}
