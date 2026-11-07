# Relatório de Inconsistências nos PPCs (ADM 2023 e BSI v.3)

Durante a extração e validação cruzada entre os **Quadros Curriculares** (Matrizes Obrigatórias e Quadros de Optativas) e as **Fichas de Ementário** dos Projetos Pedagógicos de Curso (PPCs) de **Administração (`PPC ADMINISTRAÇÃO 2023`)** e **Sistemas de Informação (`PPC BSI v.3`)**, foram identificadas divergências de códigos, períodos, nomes truncados e disciplinas sem ficha de ementa.

Para garantir a integridade referencial do banco de dados (especialmente a restrição de unicidade `uq_course_code_version` sobre `(internal_course_id, code, subject_version)`) e a fidelidade à grade oficial, **foram adotados como referência oficial os códigos e períodos dos Quadros Curriculares**.

---

## 1. Curso de Administração (`PPC ADMINISTRAÇÃO 2023`)

### 1.1. Divergências de Código e Período (Quadro Curricular vs. Ficha de Ementa)

| Disciplina | Tipo | Valor na Ficha de Ementa (Seção 10) | Valor no Quadro Curricular (Seção 9) | Valor Adotado no `seed.ts` | Observação |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Introdução à Administração** | Obrigatória (1º Per.) | `CÓDIGO: 4109` | `04109` (Quadro 4) | `"04109"` | Padronizado com 5 dígitos conforme o Quadro 4. |
| **Sociologia das Organizações** | Obrigatória (3º Per.) | Título da seção: `10.1.3. 4º PERÍODO` / `SEMESTRE DE APLICAÇÃO: 3` | `3º Período` (Quadro 4) | `suggestedTerm: 3` | O cabeçalho da seção 10.1.3 possui erro de digitação (`4º PERÍODO`), mas a ficha e o Quadro 4 confirmam o 3º período. |
| **Educação Física A** | Obrigatória (8º Per.) | `CÓDIGO: 04221` | `04208` (Quadro 4 e Quadro 5) | `"04208"` | Na ficha de ementa da pág. 62, o código `04221` foi repetido por engano do *Estágio Supervisionado Obrigatório (ESO)*. Adotado o código oficial `04208` do Quadro Curricular. |
| **Casos em Administração** | Optativa | `CÓDIGO: 04242` | `04243` (Quadro 8) | `"04243"` | Na ficha de ementa da pág. 66, o código `04242` colidia com *Consultoria Organizacional* (`04242`). Adotado o código oficial `04243` do Quadro 8. |

### 1.2. Disciplinas Optativas Listadas no Quadro 8 sem Ficha de Ementa na Seção 10.2

No **Quadro 8 – Componentes curriculares optativos** (pág. 41 / `Sheet 12`), constam **32 disciplinas optativas**, porém apenas **30 possuem ficha de ementa** na Seção 10.2 (`Sheet 13`). As duas disciplinas abaixo não possuem ementa no documento original e, portanto, não puderam ser incluídas no `seed.ts`:

- `06430` — **Matemática** (Depto: DM, 60h)
- `06483` — **Matemática E I** (Depto: DM, 60h)

---

## 2. Curso de Bacharelado em Sistemas de Informação (`PPC BSI v.3`)

### 2.1. Ausência de Código Numérico nas Disciplinas Obrigatórias

Tanto no **Quadro 5 – Matriz Curricular** quanto na **Seção 9.1 – Componentes Curriculares Obrigatórios**, a coluna `CÓDIGO` das disciplinas obrigatórias está em branco no PPC.
- **Solução adotada no `seed.ts`:**
  - **1º Período:** Mantido o padrão `"0-1"` a `"0-5"` já existente no projeto (compatível com o carregamento de exemplo no frontend).
  - **2º ao 8º Período:** Adotado o padrão `<período>-<ordem no Quadro 5>`, ou seja: `"2-1"` a `"2-5"`, `"3-1"` a `"3-4"`, `"4-1"` a `"4-4"`, `"5-1"` a `"5-4"`, `"6-1"` a `"6-4"`, `"7-1"` a `"7-4"` e `"8-1"` a `"8-4"`.

### 2.2. Divergências de Código em Optativas (Colisão e Transposição de Dígitos)

| Disciplina | Grupo (Quadro 6) | Valor na Ficha (Seção 9.2) | Valor no Quadro 6 (Seção 8.4.1) | Valor Adotado no `seed.ts` | Observação |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Desenvolvimento Ágil de Software** | Engenharia de Software e Projeto de Sistemas | `14327` | `14237` | `"14237"` | Transposição dos dígitos `2` e `3` na ficha de ementa. Adotado o código `14237` do Quadro 6. |
| **Arquitetura de Software** | Engenharia de Software e Projeto de Sistemas | `14034` | `14034` | `"14304"` | No PPC, o código `14034` está duplicado com a optativa **Análise e Projeto de Algoritmos de Simulação** (do grupo *Otimização e Simulação*, sequência `14032`–`14037`). No grupo *Engenharia de Software*, todas as disciplinas seguem a sequência `14300`, `14301`, `14302`, `14303`, `[14304]`, `14305`, `14306`, `14307`, evidenciando erro de digitação (`14034` em vez de `14304`). Adotado `"14304"` para respeitar a constraint única do banco. |

### 2.3. Divergência de Período nas Fichas do 2º Período (Seção 9.1.2)

Nas fichas individuais da seção **9.1.2. Segundo Período**, três disciplinas do 2º período estão com `PERÍODO A SER OFERTADO: 1o` por erro de cópia/colagem no documento original, embora o próprio título da seção (`9.1.2. Segundo Período`) e o **Quadro 5 (Matriz Curricular)** as aloquem no **2º período**:
- **Fundamentos de Sistemas de Informação** → Adotado `suggestedTerm: 2` (`"2-5"`).
- **Fundamentos Matemáticos para Sistemas de Informação II** (pré-requisito: *Fundamentos Matemáticos I*) → Adotado `suggestedTerm: 2` (`"2-2"`).
- **Projeto Interdisciplinar para Sistemas de Informação II** → Adotado `suggestedTerm: 2` (`"2-1"`).

### 2.4. Nomes Truncados nas Fichas de Ementa (Seção 9.2)

Devido à largura das células nas tabelas originais das fichas da Seção 9, alguns nomes de componentes curriculares estavam truncados no cabeçalho `COMPONENTE CURRICULAR:`. No `seed.ts`, foram utilizados os **nomes completos oficiais do Quadro 5 e Quadro 6**:

| Nome Truncado na Ficha (Seção 9) | Nome Completo Adotado (Quadro 5 / Quadro 6) |
| :--- | :--- |
| `Fundamentos Matemáticos para Sistema de Informação I` | `Fundamentos Matemáticos para Sistemas de Informação I` |
| `Projetos para Sociedade` (7º Período) | `Projetos para Sociedade I` |
| `06278: ELEMENTOS DE EPIDEMIOLO COMPUTACIONAL` | `Elementos de Epidemiologia Computacional` |
| `14028: FUNDAMENTOS DE AUTÔMATOS CELULA` | `Fundamentos de Autômatos Celulares` |
| `06280: MODELAGEM MATEMÁTICO-COMPUTACIONAL APLICADA EPIDEMIOLOGIA` | `Modelagem Matemático Computacional Aplicada à Epidemiologia` |
| `14034: ANÁLISE E PROJETO DE ALGORITMOS SIMULAÇÃO` | `Análise e Projeto de Algoritmos de Simulação` |
| `14037- TÓPICOS EM AMBIENTES COMPUTACION DE ALTO DESEMPENHO` | `Tópicos em Ambientes Computacionais de Alto Desempenho` |
| `14016: Teoria dos Grafos e Matróide` | `Teoria de Grafos e Matróides` |

### 2.5. Componentes Listados nos Quadros 5 e 6 sem Ficha de Ementa na Seção 9

No PPC de BSI, os seguintes componentes aparecem nos Quadros 5 e 6, mas **não possuem ficha de ementa na Seção 9**:
- **Obrigatória sem ficha de ementa:** `Educação Física` (9º período, 30h).
- **Optativas do Quadro 6 sem ficha de ementa (32 disciplinas):** `14103` (Biologia Computacional), `14031` (Bioinformática Aplicada), `14029` (Laboratório de Modelagem), `06426` (Equações Diferenciais Ordinárias), `06417` (Equações Diferenciais Parciais), `14035` (Modelagem Computacional), `14038` (Fundamentação Matemática para Teoria da Computabilidade), `14040` (Fundamentos de Computação Quântica), `06271` (Introdução à Computação Quântica), `14014` (Modelos não Convencionais de Computação), `14015` (Semântica de Linguagens de Programação), `14703` (Tendências Tecnológicas em TIC), `14041` (Tópicos Especiais em Fundamentos Computacionais), `14705` (Fundamentos de Criptografia), `14023` (Inteligência Artificial Aplicada), `14021` (Modelagem em Inteligência Artificial), `14051` (Processamento de Imagens), `14302` (Análise e Projetos de Sistemas), `14119` (Desenvolvimento de Aplicações Móveis), `14125` (Desenvolvimento de Aplicações para WEB), `14320` (Inovação em Projetos de Software), `14319` (Metodologias Ágeis de Desenvolvimento de Software), `14305` (Projeto de Sistemas WEB), `14329` (Projeto de Sistemas de Informação), `14002` (Projeto de Sistemas Educacionais), `14325` (Sistemas Colaborativos), `14321` (Teste de Software), `05145` (Educação das Relações Étnico Raciais), `14099` (Análise de Desempenho), `14063` (Circuitos Digitais), `14124` (Computação em Nuvem), `06220` (Informática na Educação), `14042` (Jogos Digitais), `14121` (Redes de Computadores sem Fio), `14011` (Tópicos Avançados em Redes de Computadores I), `14060` (Tópicos Avançados em Sistemas Distribuídos I), `14312` (Web Services), além das 6 disciplinas da matriz antiga (`04163`, `04202`, `04106`, `06439`, `06309`, `05345`).
