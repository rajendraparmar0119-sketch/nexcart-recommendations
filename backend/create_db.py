import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

def create_db():
    try:
        con = psycopg2.connect(user="postgres", password="gammastack", host="localhost", port=5432)
        con.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cur = con.cursor()
        cur.execute("SELECT 1 FROM pg_database WHERE datname='ecommerce_db';")
        exists = cur.fetchone()
        if not exists:
            cur.execute("CREATE DATABASE ecommerce_db;")
            print("Database created successfully.")
        else:
            print("Database already exists.")
        cur.close()
        con.close()
    except Exception as e:
        print(f"Error creating database: {e}")

if __name__ == "__main__":
    create_db()
