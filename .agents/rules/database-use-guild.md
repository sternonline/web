---
trigger: always_on
---

# Database Interaction Protocol

This rule dictates how agents must interact with the `cp117441_moonsync` MySQL database. 
**Violation of these instructions may result in system corruption or failure.**

## 1. Inspection and Read Operations (READ-ONLY)
When you need to explore the database schema, check tables, or view existing data, you **MUST** use the terminal with the `mysql.exe` client. 

**DO NOT** write temporary PHP scripts for data discovery.

### Connection Command Template
Use the following command in the terminal to connect interactively or execute queries (`-e`):
```bash
mysql -h 76240897-88-20210315072756.webstarterz.com -P 3306 -u cp117441_user -p"O*t106*Msz#e" cp117441_moonsync -e "SHOW TABLES;"
```

## 2. STRICTLY READ-ONLY POLICY (NO DATA OR SCHEMA MODIFICATION)
You are **STRICTLY PROHIBITED** from adding, editing, deleting, or changing any data in the database. 
You are **STRICTLY PROHIBITED** from modifying the database schema (e.g., no `CREATE TABLE`, `ALTER`, `DROP`).
The database environment is considered production/sacred. Do not execute any `INSERT`, `UPDATE`, `DELETE`, or `DROP` commands using `mysql.exe` or `php.exe`. All your interactions must be purely exploratory (e.g. `SELECT`, `SHOW TABLES`, `DESCRIBE`).

### Implementation Standard
- All PHP database modifications must utilize the existing PDO connection config at `config/database.php`.
- Always use **Prepared Statements** to prevent SQL injection.

## 3. Remote Configuration Reference
For reference in your `.php` scripts, the database configuration is defined as follows:

- **DB_HOST**: `76240897-88-20210315072756.webstarterz.com`
- **DB_PORT**: `3306`
- **DB_USER**: `cp117441_user`
- **DB_PASS**: `O*t106*Msz#e`
- **DB_MAIN**: `cp117441_moonsync`

---
*Note: Always verify credentials from `config/database.php` if encountering connection issues, as the user may rotate passwords.*