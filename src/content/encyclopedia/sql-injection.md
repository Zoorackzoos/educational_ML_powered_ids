# SQL Injection
> "In computing, SQL injection is a code injection technique used to attack data-driven applications, in which malicious SQL statements are inserted into an entry field for execution (e.g. to dump the database contents to the attacker). SQL injection must exploit a security vulnerability in an application's software, for example, when user input is either incorrectly filtered for string literal escape characters embedded in SQL statements or user input is not strongly typed and unexpectedly executed. SQL injection is mostly known as an attack vector for websites but can be used to attack any type of SQL database." [-wikipedia, sql injection attacks, November 2026 ](https://en.wikipedia.org/wiki/SQL_injection)

SQL injections are not in the ML observation deck, but they're important enough to know about to be in this project.

SQL injection attacks involve putting in SQL programming language code into a entry field of a website in order to retrieve, modify or otherwise tamper with a website's intended function for a malicious purpose.  

Imagine if you were asked to put in your name for a job application but instead of your name you put in "DELETE THE DATABASE" and it actually did the database. That's sort of how a SQL injection attack works.[1](https://www.cloudflare.com/learning/security/threats/sql-injection/)

preventing SQL injection attacks is very multifaceted, which is very uncommon when it comes to cybersecurity. 
the prevention methods include:
* using parameterized queries - this means the user's input is treated as a literal value, so a string, a number or a date and can be treated as nothing else.
* use modern ORM frameworks - a ORM framework is a library of code a developer can use which makes more conventional programming languages like python can talk to SQL more seamlessly. 
* use stored procedures safely - predefined sql scripts written in the database server are less prone to attack.