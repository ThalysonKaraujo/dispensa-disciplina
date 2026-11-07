# Sistema de Análise de Dispensa de Disciplinas (UFRPE)

Aplicação web construída com **Next.js**, **Drizzle ORM**, **PostgreSQL** e **Google Gemini AI** para auxiliar alunos e coordenadores dos cursos de **Administração (ADM)** e **Bacharelado em Sistemas de Informação (BSI)** da UFRPE na análise de equivalência de ementas e solicitação de dispensa de disciplinas.

---

## Como Rodar o Banco e Subir o Sistema

### 1. Configurar Variáveis de Ambiente

Copie o arquivo `.env.example` para `.env`:

```bash
cp .env.example .env
```

Preencha as variáveis no arquivo `.env`:

```env
# Chave da API do Google Gemini
GEMINI_API_KEY="sua_chave_aqui"

# URL do PostgreSQL (Local via Docker ou Remoto no Neon)
DATABASE_URL="postgres://postgres:postgres@localhost:5432/dispensa_disciplinas"
```

### 2. Subir o Banco de Dados (Local ou Neon)

- **Para rodar localmente com Docker:**
  ```bash
  docker compose up -d
  ```
- **Para rodar apontando para o Neon (Produção/Deploy):**
  Basta substituir `DATABASE_URL` no `.env` pela Connection String fornecida no painel do Neon (`postgresql://user:pass@ep-...neon.tech/neondb?sslmode=require`).

### 3. Criar as Tabelas (Schema) e Popular o Banco (Seed)

Não é necessário escrever SQL manualmente. O schema já está definido em [`src/lib/db/schema.ts`](src/lib/db/schema.ts):

```bash
# 1. Instalar dependências
npm install

# 2. Aplicar o schema no banco configurado em DATABASE_URL
npm run db:push

# 3. Popular o banco com os cursos e disciplinas de ADM e BSI
npm run db:seed
```

### 4. Iniciar o Servidor de Desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) no navegador.

---

## Modelo Relacional do Banco de Dados

O banco de dados PostgreSQL é gerenciado via **Drizzle ORM** ([`src/lib/db/schema.ts`](src/lib/db/schema.ts)) e é composto por **5 tabelas**:

```mermaid
erDiagram
    internal_course ||--o{ internal_subject : "possui (1:N)"
    internal_course ||--o{ student : "vincula (1:N)"
    student ||--o{ exemption_request : "solicita (1:N)"
    internal_subject ||--o{ exemption_request : "é alvo de (1:N)"
    exemption_request ||--|{ submitted_external_subject : "compara com (1:N)"

    internal_course {
        serial id PK
        varchar(255) name "NOT NULL"
        varchar(50) code UK "NOT NULL (ex: ADM, BSI)"
        varchar(50) ppc_version "NOT NULL"
    }

    internal_subject {
        serial id PK
        integer internal_course_id FK "NOT NULL -> internal_course.id (CASCADE)"
        varchar(50) code "NOT NULL (UK composta)"
        varchar(255) name "NOT NULL"
        integer workload_hours "NOT NULL"
        text syllabus "NOT NULL"
        integer suggested_term "NULLABLE (1 a 8 ou NULL p/ optativas)"
        boolean is_mandatory "NOT NULL DEFAULT true"
        varchar(50) subject_version "NOT NULL (UK composta)"
        boolean is_active "NOT NULL DEFAULT true"
    }

    student {
        serial id PK
        varchar(50) enrollment_number UK "NOT NULL (Matrícula/CPF)"
        varchar(255) name "NOT NULL"
        integer internal_course_id FK "NOT NULL -> internal_course.id (RESTRICT)"
        varchar(20) cpf "NULLABLE"
        varchar(30) phone "NULLABLE"
        varchar(255) email "NULLABLE"
    }

    exemption_request {
        serial id PK
        integer student_id FK "NOT NULL -> student.id (CASCADE)"
        integer internal_subject_id FK "NOT NULL -> internal_subject.id (RESTRICT)"
        varchar(50) status "NOT NULL DEFAULT ANALISADO_IA"
        numeric(5_2) compatibility_percentage "NULLABLE"
        text coordinator_feedback "NULLABLE"
        varchar(50) ai_verdict "NULLABLE (EQUIVALENTE / INSUFICIENTE)"
        text ai_reasoning "NULLABLE"
        jsonb topics_matched "NULLABLE (string[])"
        jsonb topics_missing "NULLABLE (string[])"
        timestamp request_date "NOT NULL DEFAULT now()"
        timestamp analysis_date "NULLABLE"
    }

    submitted_external_subject {
        serial id PK
        integer exemption_request_id FK "NOT NULL -> exemption_request.id (CASCADE)"
        varchar(255) source_institution "NOT NULL"
        varchar(255) source_course "NULLABLE"
        boolean is_institution_mec_recognized "NOT NULL DEFAULT true"
        varchar(255) subject_name "NOT NULL"
        integer workload_hours "NOT NULL"
        text syllabus "NOT NULL"
        varchar(20) final_grade "NOT NULL"
        varchar(50) completion_term "NOT NULL"
    }
```

### Detalhamento das Tabelas e Restrições

| Tabela | Descrição | Chave Primária (PK) | Chaves Estrangeiras (FK) e Constraints Únicas (UK) |
| :--- | :--- | :--- | :--- |
| **`internal_course`** | Cursos internos da UFRPE (`ADM`, `BSI`). | `id` (`serial`) | **UK:** `code` (`internal_course_code_unique`). |
| **`internal_subject`** | Disciplinas obrigatórias e optativas de cada PPC, com carga horária e ementa. | `id` (`serial`) | **FK:** `internal_course_id` → `internal_course(id)` (`ON DELETE CASCADE`)<br>**UK Composta:** `uq_course_code_version` sobre `(internal_course_id, code, subject_version)`. |
| **`student`** | Cadastro de alunos solicitantes de dispensa. | `id` (`serial`) | **FK:** `internal_course_id` → `internal_course(id)` (`ON DELETE RESTRICT`)<br>**UK:** `enrollment_number` (`student_enrollment_number_unique`). |
| **`exemption_request`** | Pedido de dispensa de uma disciplina interna da UFRPE, armazenando o parecer e percentual calculados pela IA. | `id` (`serial`) | **FK:** `student_id` → `student(id)` (`ON DELETE CASCADE`)<br>**FK:** `internal_subject_id` → `internal_subject(id)` (`ON DELETE RESTRICT`). |
| **`submitted_external_subject`** | Disciplinas cursadas pelo aluno em instituição externa vinculadas a um pedido de dispensa (permite N:1 para soma de cargas horárias/ementas). | `id` (`serial`) | **FK:** `exemption_request_id` → `exemption_request(id)` (`ON DELETE CASCADE`). |

---

## Escopo do Seed de Disciplinas (`src/lib/db/seed.ts`)

O arquivo [`src/lib/db/seed.ts`](src/lib/db/seed.ts) popula automaticamente **131 disciplinas** extraídas das planilhas oficiais dos PPCs em `data/`:

- **Administração (`PPC ADMINISTRAÇÃO 2023_3`) — 64 disciplinas:**
  - **34 Obrigatórias** (1º ao 8º período, incluindo *Educação Física A*).
  - **30 Optativas** com ficha de ementa na Seção 10.2.
- **Sistemas de Informação (`PPC BSI v.3`) — 67 disciplinas:**
  - **34 Obrigatórias** (1º ao 8º período, codificadas como `"0-1"` a `"0-5"` no 1º período e `"2-1"` a `"8-4"` do 2º ao 8º período, seguindo a ordem do Quadro 5).
  - **33 Optativas** com ficha de ementa na Seção 9.2 (codificadas com os códigos numéricos de 5 dígitos do Quadro 6).

> [!IMPORTANT]
> **Disciplinas Excluídas por Escopo Atual:**
> Por decisão de escopo, **Trabalho de Conclusão de Curso (TCC)** e **Estágio Supervisionado Obrigatório (ESO)** de ambos os cursos **não foram incluídos no seed por hora**, pois não são objeto de dispensa padrão por equivalência de ementa neste fluxo.

### Inconsistências nos PPCs Originais

Durante a extração dos PPCs de ADM e BSI, foram identificadas inconsistências nos documentos originais (como códigos duplicados ou trocados entre as fichas de ementa e os Quadros Curriculares, além de optativas listadas nos quadros sem ficha de ementa). Todas as divergências e as correções aplicadas com base nos **Quadros Curriculares** estão documentadas em:
- **Tabela Completa de Disciplinas Inseridas (por curso e período):** [`docs/DISCIPLINAS_INSERIDAS.md`](docs/DISCIPLINAS_INSERIDAS.md)
- **Relatório de Inconsistências dos PPCs:** [`docs/INCONSISTENCIAS_PPC.md`](docs/INCONSISTENCIAS_PPC.md)
