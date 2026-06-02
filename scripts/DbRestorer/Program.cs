using System;
using Npgsql;

class Program
{
    static void Main()
    {
        string connectionString = "Host=localhost;Port=5432;Database=postgres;Username=viniw;Password=12345678";
        
        try
        {
            using (var conn = new NpgsqlConnection(connectionString))
            {
                conn.Open();
                Console.WriteLine("Connected to postgres database.");

                // Check if database exists
                using (var checkCmd = new NpgsqlCommand("SELECT 1 FROM pg_database WHERE datname = 'dotlink_db'", conn))
                {
                    var exists = checkCmd.ExecuteScalar() != null;
                    if (exists)
                    {
                        Console.WriteLine("Database dotlink_db already exists. Skipping creation.");
                    }
                    else
                    {
                        // Create database with UTF8 encoding
                        // Using template0 to avoid encoding mismatch if template1 is WIN1252
                        string createSql = "CREATE DATABASE dotlink_db WITH ENCODING 'UTF8' TEMPLATE template0";
                        using (var createCmd = new NpgsqlCommand(createSql, conn))
                        {
                            createCmd.ExecuteNonQuery();
                            Console.WriteLine("Database dotlink_db created successfully with UTF8 encoding.");
                        }
                    }
                }
            }

            // Check tables in the new database
            string dbConnectionString = "Host=localhost;Port=5432;Database=dotlink_db;Username=viniw;Password=12345678";
            using (var dbConn = new NpgsqlConnection(dbConnectionString))
            {
                dbConn.Open();
                using (var cmd = new NpgsqlCommand("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'", dbConn))
                using (var reader = cmd.ExecuteReader())
                {
                    Console.WriteLine("Tables in dotlink_db:");
                    while (reader.Read())
                    {
                        Console.WriteLine(reader.GetString(0));
                    }
                }
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error: {ex.Message}");
            Console.WriteLine(ex.StackTrace);
        }
    }
}
