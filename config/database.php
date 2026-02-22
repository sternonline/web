<?php
/**
 * Database Connection Config
 * 
 * Uses PDO for securing SQL statements.
 * Make sure to update $db_name to your actual database name.
 */
class Database {
    // Remote MySQL connection variables
    private $host = "76240897-88-20210315072756.webstarterz.com";
    private $db_name = "cp117441_moonsync";
    private $username = "cp117441_user";
    private $password = "O*t106*Msz#e";
    private $port = 3306;
    
    public $conn;

    /**
     * Get the database connection
     * @return PDO|null the PDO connection object or null if failed
     */
    public function getConnection() {
        $this->conn = null;

        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";port=" . $this->port . ";dbname=" . $this->db_name . ";charset=utf8", 
                $this->username, 
                $this->password
            );
            
            // Set error mode to Exceptions for easier debugging
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            
            // Set default fetch mode to associative arrays
            $this->conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

        } catch(PDOException $exception) {
            // In a production environment, log this instead of echoing directly 
            // to avoid exposing database details on screen.
            echo " Connection Error: " . $exception->getMessage();
        }

        return $this->conn;
    }
}
?>
