
# Blueprint do Projeto: Quiz sobre o Direito à Educação

## Visão Geral

Este projeto é um quiz interativo projetado para educar os usuários sobre o direito humano fundamental à educação. O objetivo é criar uma experiência de aprendizado envolvente, com um design clean e profissional, que seja informativa e fácil de usar em qualquer dispositivo.

## Design e Estilo

A interface seguirá uma estética clean, moderna e profissional, com foco na clareza e usabilidade.

*   **Layout:** Um layout centralizado, bem espaçado e focado no conteúdo, que se adapta perfeitamente a telas de desktop e móveis.
*   **Cores:** Uma paleta de cores claras e suaves. O fundo será um cinza muito claro (`#f4f7f9`) e os contêineres principais brancos (`#ffffff`) para criar um contraste suave. O texto será em um tom de cinza escuro (`#333`) para ótima legibilidade. A cor de destaque será um azul profissional (`#007bff`), usada para botões, links e outros elementos interativos.
*   **Tipografia:** Manutenção da fonte "Poppins" do Google Fonts, garantindo uma hierarquia de texto clara e legível.
*   **Efeitos Visuais:**
    *   **Feedback de Resposta:** A seleção de respostas terá um feedback claro e imediato. As respostas corretas serão destacadas com um fundo verde, e as incorretas com um fundo vermelho. Além disso, um ícone (✓ ou ✗) será exibido ao lado do texto da resposta para reforçar o resultado.
    *   **Interatividade:** Botões e elementos interativos terão transições suaves e efeitos de `hover` sutis para melhorar a experiência do usuário sem distrações.
*   **Iconografia:** Uso de ícones (Font Awesome) de forma funcional para melhorar a navegação e a compreensão visual.
*   **Identificação Visual:** A página de administração e a página principal exibirão logos de forma limpa e profissional, sem efeitos de brilho.

## Estrutura e Funcionalidades

*   **HTML (`index.html`, `admin.html`, `list.html`):** A estrutura semântica será mantida.
*   **CSS (`style.css`, `admin-style.css`):** As folhas de estilo serão atualizadas para implementar o novo tema claro e profissional. O efeito de "fogo" será removido e os estilos de feedback de resposta (`.correct`, `.incorrect`) serão corrigidos para incluir mudança de cor de fundo e um ícone.
*   **JavaScript (`main.js`):** A lógica para exibir as perguntas será ajustada para garantir que a estrutura HTML suporte o novo design de feedback de resposta (cor de fundo + ícone).

## Plano de Implementação Atual

1.  **Refazer o Design (CSS):**
    *   Atualizar `style.css` com a nova paleta de cores claras, removendo o tema escuro e o efeito "fogo".
    *   Corrigir os seletores `.answer.correct` e `.answer.incorrect` para aplicar um fundo colorido (verde/vermelho), cor de texto branca e exibir um ícone de feedback.
    *   Atualizar `admin-style.css` para se alinhar ao novo design claro e profissional.
2.  **Ajustar a Lógica de Exibição (JavaScript):**
    *   Modificar `main.js` para que, ao criar os botões de resposta, ele inclua um elemento (`<span>`) para o texto e outro para o ícone, permitindo que o CSS os estilize corretamente.
3.  **Atualizar o Blueprint:** Manter `blueprint.md` atualizado para refletir todas as mudanças.
