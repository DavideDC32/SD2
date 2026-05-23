# Sports Store

Projeto realizado para a unidade curricular de **Sistemas Distribuídos**.

Este projeto é uma aplicação web de uma loja online de produtos desportivos.  
Foi desenvolvido com **Spring Boot** no backend, **HTML/CSS/JavaScript** no frontend e **MySQL** como base de dados.

---

## O que a aplicação faz

A aplicação permite:

- registar e autenticar clientes;
- ver produtos organizados por categorias;
- pesquisar produtos;
- adicionar produtos ao carrinho;
- finalizar compras;
- consultar compras feitas;
- ver e imprimir faturas;
- gerir produtos na área de administrador;
- consultar estatísticas da loja.

Na área de administração é possível ver:

- faturação total;
- faturação do dia;
- faturação da semana;
- faturação do mês;
- produtos mais vendidos;
- produtos menos vendidos;
- melhores clientes;
- últimas vendas.

---

## Tecnologias usadas

- Java 17
- Spring Boot
- Spring Web
- Spring Data JPA
- MySQL
- HTML
- CSS
- JavaScript
- Maven

---

## Requisitos

Para correr o projeto é necessário ter instalado:

- Java JDK 17
- MySQL Server
- Browser web

Para confirmar se o Java está instalado:

```bash
java -version
```

---

## Base de dados

A aplicação usa uma base de dados chamada:

```txt
sportsstore
```

O utilizador configurado é:

```txt
Utilizador: sportsuser
Password: sportspass
```

Para criar a base de dados, pode ser usado o ficheiro:

```txt
database.sql
```

Também é possível executar manualmente no MySQL:

```sql
CREATE DATABASE IF NOT EXISTS sportsstore;

CREATE USER IF NOT EXISTS 'sportsuser'@'localhost' IDENTIFIED BY 'sportspass';

ALTER USER 'sportsuser'@'localhost' IDENTIFIED BY 'sportspass';

GRANT ALL PRIVILEGES ON sportsstore.* TO 'sportsuser'@'localhost';

FLUSH PRIVILEGES;
```

---

## Configuração

A configuração da base de dados está no ficheiro:

```txt
src/main/resources/application.properties
```

Configuração usada:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/sportsstore
spring.datasource.username=sportsuser
spring.datasource.password=sportspass
```

Se o MySQL tiver outro utilizador ou outra password, é necessário alterar estes valores.

---

## Como executar

Abrir o terminal na pasta principal do projeto, onde está o ficheiro `pom.xml`.

No Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

No Linux, macOS ou WSL:

```bash
chmod +x mvnw
./mvnw spring-boot:run
```

Na primeira vez pode demorar um pouco porque o Maven vai descarregar as dependências.

Quando aparecer no terminal uma mensagem semelhante a:

```txt
Started SportsstoreApplication
```

a aplicação já está a correr.

---

## Como abrir a aplicação

Depois de iniciar o projeto, abrir no browser:

```txt
http://localhost:8080
```

Páginas principais:

```txt
Página inicial:
http://localhost:8080

Loja:
http://localhost:8080/shop.html

Carrinho:
http://localhost:8080/cart.html

Compras:
http://localhost:8080/orders.html

Administração:
http://localhost:8080/admin.html
```

---

## Login de administrador

A aplicação já tem um administrador criado:

```txt
Username: admin
Password: admin
```

Com este utilizador é possível entrar na área de administração.

---

## Cliente

O cliente pode criar conta na página inicial da aplicação.

Depois de iniciar sessão, pode fazer compras, consultar o histórico e ver as faturas.

---

## Endpoints principais

Alguns endpoints usados pela aplicação:

```txt
POST /auth/register
POST /auth/login
POST /auth/logout
GET  /auth/me

GET    /products
POST   /products
PUT    /products/{id}
DELETE /products/{id}

POST /orders
GET  /orders/my
GET  /orders/{id}
GET  /orders/{id}/invoice

GET /admin/stats
```

---

## Sessões e segurança

A aplicação usa `HttpSession` para guardar a sessão do utilizador.

Foram implementadas algumas proteções:

- só clientes autenticados podem finalizar compras;
- o admin não pode finalizar compras;
- só o admin pode aceder à página de administração;
- só o admin pode criar, editar e remover produtos;
- cada cliente só consegue ver as suas próprias compras;
- o stock é verificado antes de uma compra ser guardada.

---

## Dados iniciais

Quando a base de dados está vazia, a aplicação cria alguns produtos iniciais e o utilizador administrador.

Também existe o ficheiro `database.sql`, que pode ser usado para criar a base de dados e inserir dados iniciais.

---

## Problemas comuns

### Erro do JAVA_HOME

Se aparecer:

```txt
The JAVA_HOME environment variable is not defined correctly
```

é necessário instalar/configurar o Java JDK 17.

### Erro de acesso ao MySQL

Se aparecer:

```txt
Access denied for user 'sportsuser'@'localhost'
```

é necessário confirmar se o utilizador `sportsuser` existe no MySQL e se a password está correta.

### Porta 8080 ocupada

Se a porta 8080 estiver ocupada, pode-se alterar a porta em:

```txt
src/main/resources/application.properties
```

Exemplo:

```properties
server.port=8081
```

---

## Parar o projeto

Para parar a aplicação, usar no terminal:

```txt
CTRL + C
```

---

## Autores

Trabalho realizado por:

```txt
Nome do aluno 1
Nome do aluno 2
Nome do aluno 3
```
