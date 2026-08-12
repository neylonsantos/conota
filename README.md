# 🧮 Conota

> **Seu bloco de notas que sabe fazer contas.**

O Conota é um bloco de notas minimalista e inteligente que mistura anotações de texto livre com cálculos automáticos em tempo real. Sabe quando você precisa anotar seus gastos e fica alternando entre um bloco de notas e uma calculadora? Com o Conota, você apenas escreve, ele entende os números e faz a matemática mágica por você.

---

## ✨ Como funciona?

Você escreve naturalmente, como se estivesse mandando uma mensagem. O sistema ignora as palavras e foca apenas nos números e operadores matemáticos.

**Exemplo:**
```text
Salário 5000
Aluguel - 1500
Mercado - 450,50
Luz - 150
Internet 100
10% de 1000
```
*(A caixinha flutuante vai mostrar o resultado em tempo real, validando até a porcentagem inteligente).*

---

## 🚀 Funcionalidades

- **Cálculo em Tempo Real:** Conforme você digita, o resultado é atualizado automaticamente.
- **Formato Livre:** Escreva como quiser. Palavras são ignoradas e números são somados por padrão (ou usando o operador que você escolher no menu).
- **Caixa Flutuante Arrastável:** O resultado fica sempre visível numa caixinha que você pode arrastar para qualquer canto da tela para não cobrir suas anotações.
- **Porcentagens Inteligentes:** 
  - Calcule taxas ou descontos rápidos: `Conta 150 + 10%`
  - Descubra fatias usando a linguagem humana: `10% de 1000` (o sistema entende e multiplica para achar a fatia automaticamente).
- **Tema Claro / Escuro:** Modo Escuro nativo, rápido e suave.
- **Persistência Local (Offline-first):** Pode fechar o navegador sem medo. Seus rascunhos são salvos automaticamente no `localStorage` e recarregam na próxima vez que você abrir, sem usar servidores de banco de dados e garantindo 100% de privacidade.

---

## 🛠️ Tecnologias Usadas

- **HTML5** Semântico.
- **CSS3 Vanilla** (Variáveis CSS, Flexbox, UI/UX minimalista e Neumorphism sutil).
- **JavaScript (ES6+)** puro.
- Nenhuma biblioteca ou framework de terceiros. Zero dependências!

---

## 💻 Como Rodar Localmente

A melhor parte: não precisa dar `npm install` nem rodar nenhum servidor.

1. Clone este repositório:
   ```bash
   git clone git@github.com-neylonsantos:neylonsantos/conota.git
   ```
2. Entre na pasta do projeto.
3. Dê um duplo-clique no arquivo `index.html` para abri-lo no seu navegador.
4. Comece a digitar!

---

## 🌎 Deploy

A arquitetura estática deste projeto o torna perfeitamente compatível com o **GitHub Pages**, **Vercel** ou **Netlify**, não precisando de absolutamente nenhuma etapa de *build*. Basta hospedar os arquivos públicos.

---

**Criado por [Neylon Santos](https://neylonsantos.com)**
