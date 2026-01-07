# Configurando a Integração com Google Forms (Score Final)

Siga estes passos para conectar os resultados finais do seu quiz a uma Planilha Google.

## Passo 1: Crie o Formulário Google

1.  Acesse [forms.google.com](https://forms.google.com) e crie um novo formulário em branco.
2.  Dê um título ao seu formulário, como "Resultados Finais do Quiz".
3.  Crie quatro perguntas do tipo **"Resposta curta"**:
    *   `Nome do Aluno`
    *   `Nome da Turma`
    *   `Pontuação`
    *   `Total de Perguntas`
    *   *É importante que as perguntas não sejam marcadas como obrigatórias.*

## Passo 2: Crie a Planilha de Respostas

1.  Vá para a aba **"Respostas"** no seu formulário.
2.  Clique no ícone verde do Google Sheets (planilhas).
3.  Selecione **"Criar uma nova planilha"** e clique em **"Criar"**.

## Passo 3: Obtenha a URL e os IDs dos Campos

1.  No canto superior direito do editor de formulários, clique no ícone de três pontos (menu "Mais") e selecione **"Gerar link preenchido automaticamente"**.
2.  Uma nova aba será aberta com a versão ao vivo do seu formulário.
3.  Preencha os campos com valores de exemplo (ex: "Nome Teste", "Turma Teste", "10", "20").
4.  Clique no botão **"Gerar link"** na parte inferior da página.
5.  Uma caixa aparecerá. Clique em **"Copiar link"**.
6.  Cole o link que você copiou em um editor de texto. Ele será longo e parecido com isto:
    ```
    https://docs.google.com/forms/d/e/1FAIpQLSdfasdf.../viewform?usp=pp_url&entry.12345=Nome+Teste&entry.67890=Turma+Teste...
    ```
7.  **Extraia a URL de Ação:**
    *   Pegue a primeira parte do link e substitua `/viewform` por `/formResponse`.
    *   **Exemplo de URL copiada:** `https://docs.google.com/forms/d/e/1FAIpQLScRANDOMCHARS/viewform?usp=pp_url&...`
    *   **Sua URL de Ação será:** `https://docs.google.com/forms/d/e/1FAIpQLScRANDOMCHARS/formResponse`

8.  **Extraia os IDs dos Campos:**
    *   No link que você copiou, as partes que se parecem com `entry.XXXXXXXXX` são os IDs.
    *   Procure os IDs que correspondem aos valores de exemplo que você digitou. Por exemplo, `entry.12345=Nome+Teste`. O ID para "Nome do Aluno" é `entry.12345`.
    *   Faça isso para encontrar os quatro IDs.

## Passo 4: Insira os Dados no Painel de Administração

1.  Volte ao painel de administração do seu quiz.
2.  Vá para a seção **"Integração com Google Forms"**.
3.  Cole a **URL de Ação** e os quatro **IDs de Campo** nos seus respectivos lugares.
4.  Clique em **"Salvar Integração"**.

Pronto! Agora, a pontuação final de cada aluno será enviada para sua Planilha Google.